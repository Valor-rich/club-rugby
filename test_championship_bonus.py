import unittest
import rugby_rankings as e

class ChampionshipBonusTests(unittest.TestCase):
    def test_winner_only(self):
        for hs, away in [(36,22),(22,36),(20,20)]:
            h,a=e.update_match(1500,1500,hs,away,"final",True)
            self.assertAlmostEqual(h+a,3000+(20 if hs!=away else 0))
            if hs!=away:
                self.assertAlmostEqual(abs(h-a),35*e.margin_multiplier(hs-away)+20)
    def test_other_matches(self):
        for stage in ("regular","playoff"):
            h,a=e.update_match(1500,1500,36,22,stage,True)
            self.assertAlmostEqual(h+a,3000)
    def test_final_flag(self):
        self.assertEqual(e.stage_from_row({"is_grand_final":True}),"final")
        self.assertEqual(e.stage_from_row({"is_grand_final":False}),"regular")
if __name__=="__main__":
    unittest.main()
