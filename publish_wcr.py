"""Publish WCR data without running the legacy HTML generator."""
from pathlib import Path
import json, re, html
import pandas as pd
import rugby_rankings as e

root = Path(__file__).resolve().parent
m = e._clean_team_columns(e.load_matches_any(str(root)).fillna(""))
meta = e.load_teams_meta(str(root))
assert not meta.team_id.duplicated().any(), "Duplicate team metadata"
assert not m.match_id.duplicated().any(), "Duplicate match IDs"
assert m.date_utc.map(e.parse_local_date).notna().all(), "Invalid date"
for col in ("home_score", "away_score"):
    assert pd.to_numeric(m[col], errors="coerce").notna().all(), "Invalid score"
names = e.compute_team_names(m, meta)
# One shared collegiate rating pool; match league remains the source conference.
rating_matches = m.copy()
university_ids = set(meta.loc[meta.club_type.eq("University"), "team_id"])
college = rating_matches.home_team_id.isin(university_ids) & rating_matches.away_team_id.isin(university_ids)
rating_matches.loc[college, "league_id"] = "USA Collegiate Rugby"
league = e.compute_league_elos_by_season(rating_matches)
global_table = e.build_global_table(league, str(root))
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

global_table = apply_collegiate_strength(global_table, m, college, e.load_league_strengths(m.league_id.unique(), str(root)))
# Life has one public identity, with ARP as an additional competition. Keep the
# established ARP and collegiate Elo pools intact for their respective opponents.
# Select the collegiate pool for Life's public rank, not the stronger of two pools.
def select_primary_rating_pool(table):
    primary_pools = {"life_uni": "USA Collegiate Rugby"}
    keep = pd.Series(True, index=table.index)
    for tid, pool in primary_pools.items():
        team = table.team_id.eq(tid)
        if (team & table.league_id.eq(pool)).any():
            keep &= ~team | table.league_id.eq(pool)
    return table.loc[keep].copy()

league = select_primary_rating_pool(league)
global_table = select_primary_rating_pool(global_table)
stats = e.compute_latest_season_stats(m)
def enrich(frame):
    frame = e.add_team_fields(frame, names, meta).merge(stats, on="team_id", how="left")
    frame["league_id"] = frame.pop("team_league_id")
    for col in ("club_type", "governing_body", "institution"):
        frame[col] = frame.team_id.map(meta.set_index("team_id")[col]).fillna("")
    return frame
league = enrich(league).sort_values(["league_id","league_rating"], ascending=[True,False]).drop_duplicates(["league_id","team_id"])
g = enrich(global_table).sort_values("global_rating", ascending=False).drop_duplicates("team_id").reset_index(drop=True)
g["rank"] = g.index + 1
for frame, col in ((league,"league_rating"),(g,"global_rating")):
    frame["wcr_rating"] = frame[col].map(e.elo_to_wcr)
old = {t["team_id"]:t for t in json.loads((root/"data/teams.json").read_text())}
members = pd.read_csv(root/"team_competitions.csv", dtype=str).fillna("")
comps = pd.read_csv(root/"competitions_meta.csv", dtype=str).fillna("")
assert not comps.competition_id.duplicated().any()
# Pending is a placeholder, never a second affiliation for the same season.
confirmed_keys = set(zip(members.loc[members.competition_id.ne("usa-collegiate-pending"), "season"], members.loc[members.competition_id.ne("usa-collegiate-pending"), "team_id"]))
stale_pending = members.competition_id.eq("usa-collegiate-pending") & pd.Series([(s, t) in confirmed_keys for s, t in zip(members.season, members.team_id)], index=members.index)
if stale_pending.any():
    members = members.loc[~stale_pending].copy()
    members.to_csv(root/"team_competitions.csv", index=False)
assert not members.duplicated(["season","team_id","competition_id"]).any()
assert set(members.competition_id) <= set(comps.competition_id)
assert set(g.team_id) <= set(meta.team_id), "Ranked team missing metadata"
current = members.assign(_year=members.season.astype(int)).sort_values("_year").drop_duplicates("team_id", keep="last")
assert set(g.team_id) <= set(current.team_id), "Ranked team missing current membership"
latest_members = members[members.season.eq(members.groupby("team_id").season.transform("max"))]
DIVISION_ADJUSTMENT = {"D1": 0, "D1A": 0, "D1AA": -100, "D1-AA": -100, "D2": -200, "D2/D3": -250, "D3": -300, "DEVELOPMENTAL": -400}
division_adjustments = latest_members.assign(adjustment=latest_members.division.str.upper().map(DIVISION_ADJUSTMENT)).groupby("team_id").adjustment.max()
eligible = set(division_adjustments.dropna().index)
g["division_adjustment"] = g.team_id.map(division_adjustments).fillna(0)
g["global_rating"] += g["division_adjustment"]
g["wcr_rating"] = g.global_rating.map(e.elo_to_wcr)
g = g.sort_values("global_rating", ascending=False).reset_index(drop=True)
ranked = g[g.team_id.isin(eligible)].copy().reset_index(drop=True)
ranked["rank"] = ranked.index + 1
rank_map = dict(zip(ranked.team_id, ranked["rank"]))
# Reconstruct season-end global ranks using only results and memberships available by that season.
rank_history = {}
for year in sorted(m.season.astype(int).unique()):
    past = m.season.astype(int).le(year)
    historical = e.build_global_table(e.compute_league_elos_by_season(rating_matches.loc[past]), str(root))
    historical = apply_collegiate_strength(historical, m.loc[past], college.loc[past], e.load_league_strengths(m.league_id.unique(), str(root)))
    historical = select_primary_rating_pool(historical)
    hm = members.loc[members.season.astype(int).le(year)].copy()
    hm = hm.loc[hm.season.eq(hm.groupby("team_id").season.transform("max"))]
    adjustments = hm.assign(adjustment=hm.division.str.upper().map(DIVISION_ADJUSTMENT)).groupby("team_id").adjustment.max().dropna()
    historical = historical.loc[historical.team_id.isin(adjustments.index)].copy()
    historical["global_rating"] += historical.team_id.map(adjustments)
    historical = historical.sort_values("global_rating", ascending=False).drop_duplicates("team_id")
    for position, tid in enumerate(historical.team_id, 1):
        rank_history.setdefault(tid, []).append({"year": int(year), "rank": position})
m["date_utc"] = m.date_utc.map(lambda x:e.parse_local_date(x).isoformat())
for col in ("season","home_score","away_score"):
    m[col] = pd.to_numeric(m[col]).astype(int)
for col in ("is_neutral","is_grand_final"):
    m[col] = m[col].map(e.to_bool)
m = m.sort_values(["date_utc","match_id"],ascending=[False,True])
teams = []
for r in g.to_dict("records"):
    tid = r["team_id"]
    t = dict(old.get(tid, {}))
    slug = t.get("slug") or e.slugify({"walsh_uni":"Walsh","st_bonaventure_uni":"St. Bonaventure","queens_charlotte_uni":"Queens","kutztown_uni":"Kutztown","belmont_abbey_uni":"Belmont Abbey","wheeling_uni":"Wheeling","rio_grande_uni":"Rio Grande","army_uni":"Army","clemson_uni":"Clemson","fairfield_uni":"Fairfield","navy_uni":"Navy","southern_virginia_uni":"Southern Virginia","mary_washington_uni":"Mary Washington","thomas_more_uni":"Thomas More","siena_uni":"Siena","southern_nazarene_uni":"Southern Nazarene","marian_uni":"Marian","indiana_uni":"Indiana","wingate_uni":"Wingate","st_thomas_fl_uni":"St. Thomas (FL)","brown_uni":"Brown","dartmouth_uni":"Dartmouth","fordham_uni":"Fordham","american_international_uni":"American International","syracuse_uni":"Syracuse","ohio_state_uni":"Ohio State","notre_dame_uni":"Notre Dame","michigan_uni":"Michigan","michigan_state_uni":"Michigan State","wisconsin_uni":"Wisconsin","purdue_uni":"Purdue","illinois_uni":"Illinois","indiana_tech_uni":"Indiana Tech","western_michigan_uni":"Western Michigan","aquinas_uni":"Aquinas","penn_state_uni":"Penn State","grand_valley_state_dev_uni":"Grand Valley State (Dev)","bowling_green_uni":"Bowling Green","ucla_uni":"UCLA","trine_uni":"Trine","kentucky_uni":"Kentucky","arkansas_state_uni":"Arkansas State","iowa_uni":"Iowa","louisville_uni":"Louisville","mckendree_uni":"McKendree","iowa_central_uni":"Iowa Central","drury_uni":"Drury","adrian_uni":"Adrian","iowa_state_uni":"Iowa State","arkansas_uni":"Arkansas","lindenwood_uni":"Lindenwood","davenport_uni":"Davenport","texas_am_uni":"Texas A&M","oklahoma_uni":"Oklahoma","air_force_uni":"Air Force","byu_uni":"BYU","colorado_state_uni":"Colorado State","colorado_uni":"Colorado","utah_uni":"Utah","wyoming_uni":"Wyoming","utah_state_uni":"Utah State","utah_valley_uni":"Utah Valley","life_uni":"Life","mount_st_marys_uni":"Mount St. Mary's","cal_poly_uni":"Cal Poly","cal_state_long_beach_uni":"Cal State Long Beach","sacramento_state_uni":"Sacramento State","saint_marys_uni":"Saint Mary's","san_diego_state_uni":"San Diego State","santa_clara_uni":"Santa Clara","uc_davis_uni":"UC Davis","uc_santa_barbara_uni":"UC Santa Barbara","uc_santa_cruz_uni":"UC Santa Cruz","san_diego_uni":"San Diego","grand_canyon_uni":"Grand Canyon","arizona_uni":"Arizona","california_uni":"California","western_washington_uni":"Western Washington","missouri_uni":"Missouri","kansas_state_uni":"Kansas State","kansas_uni":"Kansas","oklahoma_state_uni":"Oklahoma State","nebraska_uni":"Nebraska","northern_iowa_uni":"Northern Iowa","south_carolina_uni":"South Carolina","tennessee_uni":"Tennessee","louisiana_uni":"Louisiana","alabama_uni":"Alabama","auburn_uni":"Auburn","georgia_uni":"Georgia","kennesaw_uni":"Kennesaw","lander_uni":"Lander","memphis_uni":"Memphis","tennessee_tech_uni":"Tennessee Tech","florida_uni":"Florida","virginia_tech_uni":"Virginia Tech","coastal_carolina_uni":"Coastal Carolina","cincinnati_uni":"Cincinnati","american_river_uni":"American River","san_jose_state_uni":"San Jose State","chico_state_uni":"Chico State","san_francisco_state_uni":"San Francisco State","cal_maritime_uni":"Cal Maritime","arizona_state_uni":"Arizona State","claremont_uni":"Claremont","nevada_reno_uni":"Nevada Reno","stanford_uni":"Stanford","fresno_state_uni":"Fresno State","east_carolina_uni":"East Carolina","charlotte_uni":"Charlotte","vmi_uni":"VMI","north_carolina_uni":"North Carolina","unc_wilmington_uni":"UNC Wilmington"}.get(tid, r["team_name"]))
    fixtures = m[(m.home_team_id==tid)|(m.away_team_id==tid)].sort_values(["date_utc","match_id"])
    recent = []
    for f in fixtures[fixtures.season==fixtures.season.max()].to_dict("records"):
        home = f["home_team_id"]==tid
        a,b = (f["home_score"],f["away_score"]) if home else (f["away_score"],f["home_score"])
        opp = f["away_team_id"] if home else f["home_team_id"]
        recent.append(dict(date=f["date_utc"],opponent=names.get(opp,opp),score=f"{a}–{b}",result="W" if a>b else "L" if a<b else "D"))
    t.update(team_id=tid,name=r["team_name"],slug=slug,rank=int(rank_map[tid]) if tid in rank_map else None,league=r["league_id"],city=r["city"],country=r["country"],global_rating=float(r["global_rating"]),league_rating=float(r["league_rating"]),wcr_rating=float(r["wcr_rating"]),played=int(r["P"]),won=int(r["W"]),drawn=int(r["D"]),lost=int(r["L"]),form=r["form"],logo=r["logo"],recent_matches=recent)
    t["rank_history"] = rank_history.get(tid, [])
    t.setdefault("history", [])
    teams.append(t)
assert len({t["slug"] for t in teams}) == len(teams), "Duplicate profile slug"
# Explicitly approved identity consolidation; reject any unrelated disappearance.
published_ids = {t["team_id"] for t in teams}
approved_merges = {"life_university_prem": "life_uni"}
removed_ids = set(old) - published_ids
assert removed_ids <= {tid for tid, target in approved_merges.items() if target in published_ids}, "Unexpected reduction in ranked clubs"
assert not (published_ids & set(approved_merges)), "Retired duplicate identity published"
club_template=(root/"clubs/brothers.html").read_text()
league_template=(root/"leagues/aru-gallaher-shield.html").read_text()
for t in teams:
    p=root/"clubs"/(t["slug"]+".html")
    if not p.exists(): p.write_text(club_template.replace('data-slug="brothers"', 'data-slug="'+html.escape(t["slug"],quote=True)+'"'))
for c in comps.to_dict("records"):
    cid=c["competition_id"]
    assert re.fullmatch(r"[a-z0-9-]+",cid)
    p=root/"leagues"/(cid+".html")
    if not p.exists(): p.write_text(league_template.replace("aru-gallaher-shield",cid).replace("ARU Gallaher Shield",html.escape(c["competition_name"])))
ranked.to_csv(root/"global_rankings.csv",index=False)
league.to_csv(root/"league_team_ratings.csv",index=False)
(root/"data/teams.json").write_text(json.dumps(teams,ensure_ascii=False,indent=2,allow_nan=False)+"\n")
(root/"data/matches.json").write_text(m.to_json(orient="records",force_ascii=False,indent=2)+"\n")
print(f"Published {len(teams)} clubs and {len(m)} matches")
