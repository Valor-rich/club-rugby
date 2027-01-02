"""Run before publication: codec, source ordering and invalid-input regression."""
import sys,tempfile,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import wcr_season_store as s
def row(mid,season=1998):
    return dict(match_id=mid,competition_id="super-rugby-12",season=season,date_utc="1998-03-01",rugby_category="professional",home_team_id="a",away_team_id="b",home_score=20,away_score=10,rating_eligible=True,match_status="played",source_url="https://example.invalid",optional=None)
class Contract(unittest.TestCase):
    def test_roundtrip(self):
        rs=[row("z"),row("a","1997/98")]; rs[1].pop("optional")
        self.assertEqual(s.unpack(s.pack(rs,{})),rs)
    def test_duplicate_and_negative(self):
        with self.assertRaises(ValueError): s.validate([row("a"),row("a")])
        r=row("b"); r["home_score"]=-1
        with self.assertRaises(ValueError): s.validate([r])
    def test_migration(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d); rs=[row("z"),row("a","1997/98")]
            s.write(p/"data/matches.json",s.pack(rs,{"sample":{"nested":[None,1]}}))
            s.migrate(p); self.assertEqual(s.load_sources(p),(rs,{"sample":{"nested":[None,1]}}))
            with self.assertRaises(ValueError): s.migrate(p)
            (p/"data/matches/super-rugby-12/1998.json").write_text(s.dumps([row("z"),row("new")]))
            self.assertEqual([r["match_id"] for r in s.load_sources(p)[0]],["z","a","new"])

class USASquads(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        from usa_club_identity import Registry
        root = Path(__file__).resolve().parents[1]
        cls.registry = Registry(root)
        cls.teams = {m["team_id"]: m for m in s.csvrows(root / "teams_meta.csv")}
        cls.comps = {c["competition_id"]: c for c in s.csvrows(root / "competitions_meta.csv")}
        cls.members = s.csvrows(root / "team_competitions.csv")
        cls.empire = s.read(root / "data/matches/usa-club-empire/2027.json")

    def test_arp_archive_sides(self):
        team = "rugby_atl_academy_prem"
        self.assertEqual(self.registry.archives[team], "american-rugby-premiership")
        self.assertEqual(self.registry.resolve("93166", "Rugby HTX D1"), "usa_rx_93166_prem")
        other = dict(team_id=team, competition_id="usa-club-empire", season="2022")
        with self.assertRaisesRegex(ValueError, "Archive club outside"):
            self.registry.validate([], self.teams, self.comps, [other])
        changed = dict(self.teams)
        changed[team] = dict(changed[team], status="")
        with self.assertRaisesRegex(ValueError, "Invalid historical ARP"):
            self.registry.validate([], changed, self.comps, self.members)

    def test_permanent_identity(self):
        resolve = self.registry.resolve
        self.assertEqual(resolve("91311", "  Old Blue   md2 ", "2027/2028"), "old_blue_xv2")
        self.assertEqual(resolve("91311", "New York Old Blue MD1"), "old_blue_prem")
        self.assertEqual(resolve("91292", "Buffalo MD2"), "usa_rx_91292_prem")
        # In 2022/23 one registration represented *both* Buffalo XVs.
        for name, suffix in [("D2","prem"), ("D3 Upstate West","xv2")]:
            self.assertEqual(resolve("91292","Buffalo M","2022/2023","Empire Men's "+name),
                             "usa_rx_91292_"+suffix)
        for club, name in [("91292","Buffalo M"), ("91311","Unreviewed MD2"), ("91310","Old Blue MD2")]:
            with self.assertRaises(ValueError):
                resolve(club, name)

    def test_played_and_forfeited(self):
        rows = [r for r in self.empire if "Old Blue MD2" in (r.get("home_team_source"),r.get("away_team_source"))]
        self.assertGreaterEqual(len(rows), 7)
        for r in rows:
            side = "home" if r.get("home_team_source") == "Old Blue MD2" else "away"
            self.assertEqual(r[side+"_team_id"], "old_blue_xv2")
            if r["match_status"] == "scored-forfeit":
                self.assertFalse(r["rating_eligible"])
        self.assertEqual(sum(r["rating_eligible"] for r in rows if r['date_utc'] <= '2026-11-14'), 5)
        sample = dict(next(r for r in rows if r["source_match_id"] == "b9ca4031f682d22f3"))
        sample["home_team_source_id"] = "rotated-team-key"
        check = lambda rr, teams=self.teams, members=self.members: self.registry.validate(rr, teams, self.comps, members)
        check([sample])
        with self.assertRaisesRegex(ValueError, "belongs to old_blue_xv2"):
            check([dict(sample, home_team_id="old_blue_prem")])
        with self.assertRaisesRegex(ValueError, "missing USA season membership"):
            check([sample], members=[])
        with self.assertRaisesRegex(ValueError, "home union"):
            check([sample], dict(self.teams, old_blue_xv2=dict(self.teams["old_blue_xv2"],geographic_union="")))
        with self.assertRaisesRegex(ValueError, "Duplicate rated"):
            check([sample,dict(sample, match_id="other", source_match_id="different")])

    def test_unrated_cross_category_friendly(self):
        root = Path(__file__).resolve().parents[1]
        rows = s.read(root / "data/matches/usa-club-empire/2023.json")
        friendly = next(r for r in rows if r["match_id"] == "USA-OB-20230325-OB")
        self.assertFalse(friendly["rating_eligible"])
        self.assertNotIn("army_uni", self.registry.owners)
        self.registry.validate([friendly], self.teams, self.comps, self.members)
        for overrides in ({"rating_eligible": True}, {"match_type": "CONFERENCE"},
                          {"stage": "regular"}, {"home_team_id": "unknown"},
                          {"source_match_id": "rx-fixture"}):
            with self.subTest(overrides=overrides):
                with self.assertRaisesRegex(ValueError, "unregistered USA squad"):
                    self.registry.validate([dict(friendly, **overrides)], self.teams, self.comps, self.members)

    def test_arp_provenance(self):
        root = Path(__file__).resolve().parents[1]
        arp = s.read(root / 'data/matches/american-rugby-premiership/2025.json')
        tridents = [r for r in arp if "miami_tridents_prem" in (r["home_team_id"], r["away_team_id"])]
        self.assertTrue(all('miami_tridents_xv2' not in (r["home_team_id"],r["away_team_id"]) for r in arp))
        self.assertEqual(len({r.get("source_match_id") for r in tridents if r.get("source_match_id")}), 4)

if __name__=="__main__": unittest.main()
