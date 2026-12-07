import pandas as pd
def apply_collegiate_strength(table, matches, college_mask, strengths):
    """Use the highest competition LSI played in each university's latest season, not a sum."""
    college_matches = matches.loc[college_mask, ["season", "league_id", "home_team_id", "away_team_id"]]
    appearances = pd.concat([
        college_matches.rename(columns={side: "team_id"})[["season", "league_id", "team_id"]]
        for side in ("home_team_id", "away_team_id")
    ], ignore_index=True)
    appearances["season"] = appearances.season.astype(int)
    latest = appearances[appearances.season.eq(appearances.groupby("team_id").season.transform("max"))].copy()
    latest["strength"] = latest.league_id.map(strengths).fillna(0.0)
    best = latest.groupby("team_id").strength.max()
    result = table.copy()
    mask = result.league_id.eq("USA Collegiate Rugby")
    new_lsi = result.loc[mask, "team_id"].map(best).fillna(result.loc[mask, "LSI"])
    result.loc[mask, "global_rating"] += new_lsi - result.loc[mask, "LSI"]
    result.loc[mask, "LSI"] = new_lsi
    return result.sort_values("global_rating", ascending=False).reset_index(drop=True)

def test_national_strength():
    table = pd.DataFrame({"team_id":["a","b","c","d"],"league_id":["USA Collegiate Rugby"]*3+["Other"],"LSI":[0.,0.,0.,15.],"global_rating":[1500.,1500.,1500.,1515.]})
    matches = pd.DataFrame({"season":[2025,2026,2026,2026],"league_id":["NCR XVs National Championship","CRAA D1A National Championship","NCR XVs National Championship","Regular"],"home_team_id":["c","a","a","c"],"away_team_id":["b","b","b","a"]})
    result = apply_collegiate_strength(table,matches,pd.Series([True]*4),{"NCR XVs National Championship":30,"CRAA D1A National Championship":30}).set_index("team_id")
    assert result.global_rating.to_dict() == {"a":1530.,"b":1530.,"d":1515.,"c":1500.}
    assert result.LSI.to_dict() == {"a":30.,"b":30.,"d":15.,"c":0.}
if __name__ == "__main__":
    test_national_strength()
