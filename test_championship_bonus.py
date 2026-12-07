import unittest
import rugby_rankings as e

class ChampionshipBonusTests(unittest.TestCase):
    def test_winner_only(self):
        for hs, away in [(36,22),(22,36),(20,20)]:
            h,a=e.update_match(1500,1500,hs,away,"final",True)
            self.assertAlmostEqual(h+a,3000+(20 if hs!=away else 0))
            if hs!=away:
                self.assertAlmostEqual(abs(h-a),35*e.margin_multiplier(hs-away)+20)
    def test_division_bonuses(self):
        for division, bonus in [("D1",20),("D1A",20),("D1AA",15),("D1-AA",15),("D2",10),("D2/D3",5),("D3",5),("Developmental",0)]:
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
    def test_final_flag(self):
        self.assertEqual(e.stage_from_row({"is_grand_final":True}),"final")
        self.assertEqual(e.stage_from_row({"is_grand_final":False}),"regular")
if __name__=="__main__":
    unittest.main()
