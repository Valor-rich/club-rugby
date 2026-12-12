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
if __name__=="__main__": unittest.main()
