import unittest
import rugby_rankings as e

class UnifiedTeamEloTests(unittest.TestCase):
    def match(self, mid, date, competition, h, a, **kw):
        return dict(match_id=mid,date_utc=date,season=int(date[:4]),league_id=competition,competition_id=competition,home_team_id=h,away_team_id=a,home_score=30,away_score=10,level="D1",is_neutral=True,is_grand_final=False,**kw)

    def test_cross_competition_and_year_continuity(self):
        a=self.match("1","2025-01-01","League","A","B")
        b=self.match("2","2025-02-01","Cup","A","C")
        c=self.match("3","2026-01-01","League","A","B")
        c["is_grand_final"]=True
        for professional in (False, True):
            r,h,s,_,_=e.replay_team_elos([c,b,a],{"League":0},professional)
            self.assertEqual(h["A"][1]["before_elo"],h["A"][0]["elo"])
            self.assertEqual(h["A"][2]["before_elo"],h["A"][1]["elo"])
            self.assertAlmostEqual(sum(r.values()),4500 + 60 + sum(p["offseason_delta"] for points in h.values() for p in points))
            self.assertEqual(h["A"][-1]["championship_bonus"], 60)
            self.assertEqual(h["B"][-1]["championship_bonus"], 0)
            self.assertEqual(s[2026]["C"],r["C"])
            self.assertEqual(h["A"][-1]["wcr_rating"],e.elo_to_wcr(r["A"]))
            self.assertEqual(h["A"][1]["weight"],1.0)

    def test_sporting_succession_continues_rating_not_institutional_history(self):
        old=self.match("old","2023-12-09","League","A","B")
        old["is_grand_final"]=True
        new=self.match("new","2024-09-27","League","C","B")
        categories={tid:"collegiate" for tid in ("A","B","C")}
        kwargs=dict(team_categories=categories,successions={"C":("A","2024-07-01")})
        ratings,history,snapshots,_,_=e.replay_team_elos([new,old],{"League":0},**kwargs)
        a,c=history["A"][0],history["C"][0]
        self.assertEqual(c["before_elo"],a["elo"])
        self.assertEqual(c["seed"]["initial_elo"],a["seed"]["initial_elo"])
        self.assertEqual(c["seed"]["predecessor_team_id"],"A")
        self.assertEqual(c["gap_days"],293)
        self.assertAlmostEqual(c["pre_match_elo"],1500+(a["elo"]-1500)*.7)
        self.assertEqual(ratings["A"],a["elo"])
        self.assertNotIn("A",snapshots[2024])
        self.assertNotIn("C",snapshots[2023])
        self.assertEqual(a["championship_bonus"],60)
        self.assertEqual(c["championship_bonus"],0)
        with self.assertRaises(AssertionError):
            e.replay_team_elos([old,new,{**new,"match_id":"late","home_team_id":"A"}],{"League":0},**kwargs)

    def test_strength_changes_seed_not_match_exchange(self):
        m=self.match("1","2026-01-01","League","A","B")
        r0,h0,*_=e.replay_team_elos([m],{"League":0})
        r1,h1,*_=e.replay_team_elos([m],{"League":100})
        self.assertAlmostEqual(r1["A"]-r0["A"],100)
        self.assertAlmostEqual(h1["A"][0]["delta"],h0["A"][0]["delta"])
        self.assertEqual(h1["A"][0]["weight"],1.0)
        m["level"]="D2"
        r,h,*_=e.replay_team_elos([m],{"League":100})
        self.assertEqual(h["A"][0]["before_elo"],1400)

    def test_rugbysa_rugbywa_dewar_tier3_all_divisions(self):
        from pathlib import Path
        strengths=e.load_league_strengths([],str(Path(__file__).resolve().parent))
        for cid in ("rugbysa-premier-grade", "rugbywa-premier-grade", "dewar-shield"):
            self.assertEqual(strengths[cid],0)
            for division,expected in (("D1",1500),("D2",1300),("D3",1200),("D4",1100),("DEVELOPMENTAL",1100)):
                with self.subTest(competition=cid,division=division):
                    m=self.match("1","2026-01-01",cid,"A","B")
                    m["level"]=division
                    _,h,*_=e.replay_team_elos([m],strengths)
                    for tid in ("A","B"):
                        self.assertEqual(h[tid][0]["seed"]["lsi"],0)
                        self.assertEqual(h[tid][0]["seed"]["initial_elo"],expected)

    def test_cup_first_uses_each_teams_primary_league(self):
        cup=self.match("1","2026-01-01","Cup","A","B")
        a=self.match("2","2026-01-02","Strong","A","C")
        b=self.match("3","2026-01-03","Standard","B","D")
        r,h,*_=e.replay_team_elos([b,cup,a],{"Strong":300,"Standard":0},True)
        self.assertEqual(h["A"][0]["before_elo"],1800)
        self.assertEqual(h["B"][0]["before_elo"],1500)
        self.assertEqual(h["A"][0]["seed"]["seed_competition"],"Strong")
        self.assertGreater(h["B"][0]["before_elo"],h["B"][0]["elo"])
        self.assertEqual(h["A"][1]["before_elo"],h["A"][0]["elo"])

    def test_cup_memberships_and_promotion(self):
        cup=self.match("1","2026-01-01","Cup","A","B")
        promoted=self.match("2","2027-01-01","Strong","A","C")
        members=[dict(team_id="A",season=2026,competition_id="Strong",division="D2"),
                 dict(team_id="B",season=2026,competition_id="Standard",division="D3")]
        r,h,*_=e.replay_team_elos([cup,promoted],{"Strong":100,"Standard":0},memberships=members)
        self.assertEqual(h["A"][0]["before_elo"],1400)
        self.assertEqual(h["B"][0]["before_elo"],1200)
        self.assertEqual(h["A"][1]["before_elo"],h["A"][0]["elo"])
        self.assertEqual(h["A"][0]["seed"]["seed_source"],"same-season-membership")

    def test_mixed_division_source_evidence(self):
        m=self.match("1","2026-01-01","League","A","B",home_source_division="D1",away_source_division="D2")
        m["level"]="D1/D2"
        _,h,*_=e.replay_team_elos([m],{"League":0})
        self.assertEqual(h["A"][0]["before_elo"],1500)
        self.assertEqual(h["B"][0]["before_elo"],1300)

    def test_nonconference_does_not_seed_visiting_team_at_hosts_strength(self):
        event=self.match("1","2026-01-01","Strong","A","B",match_type="NON_CONFERENCE")
        a=self.match("2","2026-01-02","Strong","A","C")
        b=self.match("3","2026-01-03","Standard","B","D")
        _,h,*_=e.replay_team_elos([event,a,b],{"Strong":100,"Standard":0})
        self.assertEqual(h["A"][0]["before_elo"],1600)
        self.assertEqual(h["B"][0]["before_elo"],1500)

    def test_configured_cups_never_seed(self):
        from pathlib import Path
        strengths=e.load_league_strengths([],str(Path(__file__).resolve().parent))
        self.assertEqual(strengths["top-14"],300)
        self.assertEqual(strengths["japan-league-one-d1"],150)
        for cid in ("major-league-rugby", "sra"):
            self.assertEqual(strengths[cid],0)
        for cid in ("super-rugby-pacific", "united-rugby-championship", "prem-rugby"):
            self.assertEqual(strengths[cid],300)
        self.assertEqual(strengths["aru-gallaher-shield"],100)
        for cid in ("champions-cup","challenge-cup","craa-d1a-national-championship",
                    "ncr-xvs-nationals-d1","usa-club-xvs-nationals","usa-varsity-cup"):
            self.assertNotIn(cid,strengths)
        m=self.match("1","2026-01-01","champions-cup","A","B")
        _,h,*_=e.replay_team_elos([m],strengths,True)
        self.assertEqual(h["A"][0]["before_elo"],1500)
        self.assertEqual(h["A"][0]["seed"]["seed_source"],"division-only-provisional")

    def test_upset_moves_more_than_expected_win(self):
        first=self.match("1","2026-01-01","League","A","B")
        next_match=self.match("2","2026-02-01","Cup","A","B")
        r,h,*_=e.replay_team_elos([first,next_match],{})
        expected_gain=h["A"][-1]["delta"]
        next_match["home_score"],next_match["away_score"]=10,30
        r,h,*_=e.replay_team_elos([first,next_match],{})
        self.assertGreater(h["B"][-1]["delta"],expected_gain)

class RecencyTests(unittest.TestCase):
    def test_gap_grace_cap_and_category_retention(self):
        for category, retain in (("professional", .95), ("club", .80), ("collegiate", .70)):
            for gap in (0, 7, 90):
                self.assertEqual(e.offseason_adjustment(1700, 1500, gap, category), 0)
            for gap in (180, 900):
                self.assertAlmostEqual(1700 + e.offseason_adjustment(1700, 1500, gap, category), 1500 + 200*retain)
                self.assertAlmostEqual(1300 + e.offseason_adjustment(1300, 1500, gap, category), 1500 - 200*retain)
            self.assertEqual(e.offseason_adjustment(1800, 1800, 180, category), 0)
            self.assertAlmostEqual(e.offseason_adjustment(1700, 1500, 135, category), -200*(1-retain**0.5))
            self.assertLess(abs(e.offseason_adjustment(1700, 1500, 135, category)), 200*(1-retain))

    def test_category_k_and_ladder_isolation(self):
        self.assertEqual(e.match_k("regular", "professional", "professional"), 20)
        self.assertEqual(e.match_k("regular", "club", "club"), 25)
        self.assertEqual(e.match_k("regular", "collegiate", "collegiate"), 30)
        for stage in ("regular", "playoff", "final"):
            with self.assertRaisesRegex(ValueError, "Cross-ladder"):
                e.match_k(stage, "club", "collegiate")

    def test_replay_gap_and_history_reconcile(self):
        def game(mid, date, competition, score):
            return dict(match_id=mid, date_utc=date, season=int(date[:4]), league_id=competition,
                        competition_id=competition, home_team_id="A", away_team_id="B",
                        home_score=score, away_score=0, level="D1", is_neutral=True, is_grand_final=False)
        games = [game("1","2025-01-01","League",30), game("2","2025-01-08","Cup",30),
                 game("3","2025-07-08","League",30)]
        with self.assertRaisesRegex(ValueError, "Cross-ladder"):
            e.replay_team_elos(games, {"League":100}, team_categories={"A":"club","B":"collegiate"})
        for category, retain, k in (("club",.80,25),("collegiate",.70,30)):
            r,h,s,*_ = e.replay_team_elos(games, {"League":100}, team_categories=dict.fromkeys("AB", category))
            tid = "A"
            points = h[tid]
            self.assertTrue(all(p["pool"] == category for p in points))
            self.assertEqual(points[1]["offseason_delta"],0)
            self.assertEqual(points[1]["effective_k"],k)
            self.assertEqual(points[2]["before_elo"],points[1]["elo"])
            self.assertAlmostEqual(points[2]["pre_match_elo"],1600+(points[1]["elo"]-1600)*retain)
            self.assertAlmostEqual(points[2]["delta"],points[2]["offseason_delta"]+points[2]["match_delta"])
            self.assertEqual(points[-1]["elo"],r[tid])
            self.assertEqual(s[2025][tid],r[tid])
            self.assertAlmostEqual(h["A"][-1]["match_delta"]+h["B"][-1]["match_delta"],0)

class ChampionshipBonusTests(unittest.TestCase):
    def test_winner_only(self):
        for hs, away in [(36,22),(22,36),(20,20)]:
            h,a=e.update_match(1500,1500,hs,away,"final",True)
            self.assertAlmostEqual(h+a,3000+(60 if hs!=away else 0))
            if hs!=away:
                self.assertAlmostEqual(abs(h-a),35*e.margin_multiplier(hs-away)+60)
    def test_division_bonuses(self):
        for division, bonus in [("D1",60),("D1A",60),("D1AA",45),("D1-AA",45),("D2",30),("D2/D3",15),("D3",15),("Developmental",0),("D4",0),("unknown",0)]:
            for hs, away in [(36,22),(22,36),(20,20)]:
                h,a=e.update_match(1500,1500,hs,away,"final",True,division)
                self.assertAlmostEqual(h+a,3000+(bonus if hs!=away else 0))
                base_h,base_a=e.update_match(1500,1500,hs,away,"final",True,"Developmental")
                self.assertAlmostEqual(h-base_h,bonus if hs>away else 0)
                self.assertAlmostEqual(a-base_a,bonus if away>hs else 0)
    def test_other_matches(self):
        for stage in ("regular","playoff"):
            h,a=e.update_match(1500,1500,36,22,stage,True)
            self.assertAlmostEqual(h+a,3000)
    def test_replay_finals_bonus_and_match_exchange(self):
        # Production replay: both orientations, draws, every grade, all categories.
        for category in ("professional", "club", "collegiate"):
            for division, bonus in (("D1",60),("D1A",60),("D1AA",45),("D2",30),("D2/D3",15),("D3",15),("D4",0),("Developmental",0),("unknown",0)):
                for hs, aw in ((36,22),(22,36),(20,20)):
                    for final in (True,False):
                        m = dict(match_id="final", date_utc="2026-07-04", season=2026,
                                 league_id="League", competition_id="League",
                                 home_team_id="A", away_team_id="B", home_score=hs,
                                 away_score=aw, level=division, is_neutral=True, is_grand_final=final)
                        pro = category=="professional"
                        ratings, history, *_ = e.replay_team_elos([m], {"League":0}, professional=pro,
                            team_categories={"A":category,"B":category})
                        reward = (60 if pro else bonus) if final and hs!=aw else 0
                        home, away = history["A"][0], history["B"][0]
                        self.assertEqual(home["championship_bonus"], reward if hs>aw else 0)
                        self.assertEqual(away["championship_bonus"], reward if aw>hs else 0)
                        self.assertAlmostEqual(home["match_delta"] + away["match_delta"], reward)
                        self.assertEqual(home["offseason_delta"], 0)
                        self.assertEqual(away["offseason_delta"], 0)
                        self.assertEqual(ratings["A"], home["elo"])
                        self.assertEqual(ratings["B"], away["elo"])

    def test_prestige_replay(self):
        expected = {
            "champions-cup": 2, "challenge-cup": 1.5,
            "bucs-super-rugby": 1.5, "usa-club-xvs-nationals": 1.5, "australian-club-championship": 1.5,
            "craa-d1a-national-championship": 1.5, "craa-d1aa-national-championship": 1.5,
            "ncr-xvs-nationals-d1": 1.5, "ncr-xvs-nationals-d1aa": 1.5,
            "ncr-xvs-nationals-d2": 1.5, "ncr-xvs-nationals-d3": 1.5,
            "usa-varsity-cup": 1.5,
            "usa-club-pacific-super-regional": 1.25, "usa-club-atlantic-super-regional": 1.25,
            "usa-club-gulf-coast-super-regional": 1.25, "usa-club-northern-super-regional": 1.25,
            "craa-d1a-challenger-cup": 1, "ncr-scholars-cup-d1": 1,
            "prem-rugby": 1, "french-first-division": 1, "top-16": 1,
            "super-rugby-12": 1, "super-rugby-trans-tasman": 1, "League": 1,
        }
        self.assertEqual(e.CHAMPIONSHIP_PRESTIGE, {k:v for k,v in expected.items() if v != 1})
        for cid, factor in expected.items():
            professional = cid in {"champions-cup", "challenge-cup", "prem-rugby", "french-first-division", "top-16", "super-rugby-12", "super-rugby-trans-tasman"}
            for division, base in (("D1",60),("D1AA",45),("D2",30),("D3",15),("D4",0)):
                for final in (True, False):
                    for hs, aw in ((30,10),(10,30),(20,20)):
                        row = dict(match_id="1", date_utc="2026-07-04", season=2026,
                                   competition_id=cid, league_id="Legacy label", level=division,
                                   home_team_id="A", away_team_id="B", home_score=hs, away_score=aw,
                                   is_neutral=True, is_grand_final=final)
                        _,h,*_ = e.replay_team_elos([row], {}, professional=professional)
                        reward = (60 if professional else base)*factor if final and hs!=aw else 0
                        a,b = h["A"][0],h["B"][0]
                        self.assertEqual(a["championship_bonus"],reward if hs>aw else 0)
                        self.assertEqual(b["championship_bonus"],reward if aw>hs else 0)
                        self.assertEqual(a["championship_prestige"],factor)
                        self.assertAlmostEqual(a["match_delta"]+b["match_delta"],reward)
                        self.assertEqual(a["effective_k"],(35 if final else 20)*(1 if professional else 1.25))

    def test_final_flag(self):
        self.assertEqual(e.stage_from_row({"is_grand_final":True}),"final")
        self.assertEqual(e.stage_from_row({"is_grand_final":False}),"regular")

class NZDivisionTests(unittest.TestCase):
    def setUp(self):
        import pandas as pd
        self.pd = pd
        self.meta = pd.DataFrame([
            ["ponsonby_prem","Ponsonby","New Zealand","ponsonby_prem","flagship"],
            ["ponsonby_d2","Ponsonby D2","New Zealand","ponsonby_prem","additional"],
            ["waitakere_city_prem","Waitakere City","New Zealand","waitakere_city_prem","flagship"],
            ["ponsonby_d3","Ponsonby D3","New Zealand","ponsonby_prem","additional"],
            ["waitakere_d3","Waitakere City D3","New Zealand","waitakere_city_prem","additional"],
        ], columns=["team_id","team_name","country","parent_team_id","team_role"])
        self.members = pd.DataFrame([
            ["2026",tid,"aru-gallaher-shield",div] for tid,div in [
                ("ponsonby_d2","D2"),("waitakere_city_prem","D2"),("ponsonby_d3","D3"),("waitakere_d3","D3")
            ]
        ], columns=["season","team_id","competition_id","division"])
        self.matches = pd.DataFrame([
            ["old","2025","2025-06-01","ARU Gallaher Shield","D1","New Zealand","ponsonby_prem","waitakere_city_prem"],
            ["new","2026","2026-06-01","Auckland Club Rugby","D2","New Zealand","ponsonby_d2","waitakere_city_prem"],
            ["third","2026","2026-06-01","ARU Gallaher Shield D3","D3","New Zealand","ponsonby_d3","waitakere_d3"],
            ["us","2026","2026-06-01","Other","D2","USA","u1","u2"],
        ], columns=["match_id","season","date_utc","league_id","level","country","home_team_id","away_team_id"])

    def test_separate_pools_and_source_unchanged(self):
        import nz_divisions as nz
        out = nz.prepare_rating_matches(self.matches,self.meta,self.members)
        self.assertEqual(list(out.league_id), ["ARU Gallaher Shield","ARU Gallaher Shield D2","ARU Gallaher Shield D3","Other"])
        self.assertEqual(self.matches.loc[1,"league_id"],"Auckland Club Rugby")
        old = self.matches.iloc[[0,3]]
        self.pd.testing.assert_frame_equal(nz.prepare_rating_matches(old,self.meta,self.members),old)

    def test_bad_identity_or_membership_rejected(self):
        import nz_divisions as nz
        with self.assertRaises(ValueError):
            nz.prepare_rating_matches(self.matches,self.meta,self.members.iloc[1:])
        with self.assertRaises(ValueError):
            nz.prepare_rating_matches(self.matches,self.meta.assign(team_role="additional"),self.members)
        with self.assertRaises(ValueError):
            nz.prepare_rating_matches(self.matches,self.meta.assign(team_name="invalid"),self.members)

    def test_flagship_move_uses_latest_pool(self):
        import nz_divisions as nz
        out = nz.prepare_rating_matches(self.matches,self.meta,self.members)
        table = self.pd.DataFrame([
            ["waitakere_city_prem","ARU Gallaher Shield",1700],
            ["waitakere_city_prem","ARU Gallaher Shield D2",1400],
            ["ponsonby_d2","ARU Gallaher Shield D2",1600],
            ["ponsonby_prem","ARU Gallaher Shield",1700],
        ], columns=["team_id","league_id","global_rating"])
        selected = nz.select_latest_pool(table,out,self.pd.Timestamp)
        self.assertEqual(len(selected),3)
        self.assertEqual(selected.loc[selected.team_id.eq("waitakere_city_prem"),"league_id"].iat[0],"ARU Gallaher Shield D2")
        self.pd.testing.assert_frame_equal(nz.select_latest_pool(table,self.matches.iloc[[0,3]],self.pd.Timestamp),table)

class AustralianDivisionTests(NZDivisionTests):
    def setUp(self):
        super().setUp()
        self.meta["country"] = "Australia"
        self.members["competition_id"] = "sru-shute-shield"
        mask = self.matches.country.eq("New Zealand")
        self.matches.loc[mask, "country"] = "Australia"
        self.matches.loc[mask, "league_id"] = ["SRU Shute Shield", "Sydney Club Rugby", "SRU Shute Shield D3"]

    def test_separate_pools_and_source_unchanged(self):
        import nz_divisions as nz
        out = nz.prepare_rating_matches(self.matches,self.meta,self.members)
        self.assertEqual(list(out.league_id), ["SRU Shute Shield","SRU Shute Shield D2","SRU Shute Shield D3","Other"])
        self.assertEqual(self.matches.loc[1,"league_id"],"Sydney Club Rugby")
        old = self.matches.iloc[[0,3]]
        self.pd.testing.assert_frame_equal(nz.prepare_rating_matches(old,self.meta,self.members),old)

    def test_flagship_move_uses_latest_pool(self):
        import nz_divisions as nz
        out = nz.prepare_rating_matches(self.matches,self.meta,self.members)
        table = self.pd.DataFrame([
            ["waitakere_city_prem","SRU Shute Shield",1700],
            ["waitakere_city_prem","SRU Shute Shield D2",1400],
            ["ponsonby_d2","SRU Shute Shield D2",1600],
            ["ponsonby_prem","SRU Shute Shield",1700],
        ], columns=["team_id","league_id","global_rating"])
        selected = nz.select_latest_pool(table,out,self.pd.Timestamp)
        self.assertEqual(len(selected),3)
        self.assertEqual(selected.loc[selected.team_id.eq("waitakere_city_prem"),"league_id"].iat[0],"SRU Shute Shield D2")
        self.pd.testing.assert_frame_equal(nz.select_latest_pool(table,self.matches.iloc[[0,3]],self.pd.Timestamp),table)

class ProfessionalCompetitionFamilyTests(unittest.TestCase):
    def test_french_lineage_and_existing_families(self):
        from wcr_store import family
        for cid in ("french-first-division", "top-16", "top-14"):
            self.assertEqual(family(cid), "top-14")
        for cid in ("super-rugby-12", "super-rugby-14", "super-rugby-pacific"):
            self.assertEqual(family(cid), "super-rugby-pacific")
        self.assertEqual(family("prem-rugby"), "prem-rugby")
        self.assertEqual(family("champions-cup"), "champions-cup")

    def test_french_history_continuity(self):
        from wcr_store import professional_rankings
        from pathlib import Path
        from tempfile import TemporaryDirectory
        from unittest.mock import patch
        ids = ["french-first-division", "top-16", "top-14"]
        comps = [dict(competition_id=cid, name=cid, region="France") for cid in ids]
        teams = [dict(team_id=tid, team_name=tid, competition_id="top-14",
                      rugby_category="professional", status="active") for tid in ("a", "b")]
        rows = [dict(match_id=str(i), date_utc=date, season=season, competition_id=cid,
                     rugby_category="professional", rating_eligible=True,
                     home_team_id="a", away_team_id="b", home_score=30, away_score=10,
                     source_url="https://example.invalid")
                for i, (cid, date, season) in enumerate(zip(ids,
                    ["2001-06-01", "2005-06-01", "2006-06-01"],
                    ["2000/01", "2004/05", "2005/06"]))]
        with TemporaryDirectory() as tmp, patch.object(e, "load_league_strengths", return_value={"top-14":300}):
            pro, out = professional_rankings(rows, {"professional_catalog":{"teams":teams,"competitions":comps}},
                {"teams":teams,"competitions":[]}, Path(tmp))
        self.assertEqual(set(out["coverage"]), {"top-14"})
        self.assertEqual(out["coverage"]["top-14"]["matches"], 3)
        self.assertEqual(set(out["coverage"]["top-14"]["seasons"]), {"2000/01","2004/05","2005/06"})
        self.assertEqual(out["membership"]["a"], ["top-14"])
        for team in pro:
            self.assertEqual(len(team["history"]), 3)
            # Public coverage consolidates the French lineage; individual Elo points
            # preserve source competitions and share one continuous team balance.
            points = team["history"]
            self.assertEqual([h["competition_id"] for h in points], ids)
            self.assertTrue(all(h["pool"] == "professional" for h in points))
            self.assertTrue(all(h["weight"] == 1.0 for h in points))
            self.assertEqual(points[0]["before_elo"], 1800)
            for earlier, later in zip(points, points[1:]):
                self.assertEqual(earlier["elo"], later["before_elo"])
            self.assertEqual(points[-1]["elo"], team["global_rating"])
            self.assertEqual(points[-1]["wcr_rating"], team["wcr_rating"])
        self.assertEqual([m["competition_id"] for m in rows], ids)

if __name__=="__main__":
    unittest.main()
