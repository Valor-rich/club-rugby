"""One WCR publisher; explicit eligibility gates every ranking calculation."""
from pathlib import Path
import json, re, html
import pandas as pd
import rugby_rankings as e
import nz_divisions as nz
import wcr_store as store

root = Path(__file__).resolve().parent
import wcr_season_store as season_store
season_store.build(root)
m = e._clean_team_columns(e.load_matches_any(str(root)).fillna(""))
meta = e.load_teams_meta(str(root))
assert not meta.team_id.duplicated().any(), "Duplicate team metadata"
assert not m.match_id.duplicated().any(), "Duplicate match IDs"
assert m.date_utc.map(e.parse_local_date).notna().all(), "Invalid date"
for col in ("home_score", "away_score"):
    assert pd.to_numeric(m[col], errors="coerce").notna().all(), "Invalid score"
names = e.compute_team_names(m, meta)
# Validate source membership/identity conventions, but never split team Elo by competition.
members = pd.read_csv(root/"team_competitions.csv", dtype=str).fillna("")
nz.prepare_rating_matches(m, meta, members)
strengths = e.load_league_strengths(m.competition_id.unique(), str(root))
# Each replay receives only its own fixtures and memberships. No shared balances,
# ranking positions, season snapshots or diagnostic baselines across ladders.
categories = meta.set_index("team_id")["rugby_category"]
def replay_ladder(category):
    games = m.loc[m.rugby_category.eq(category)]
    affiliations = members.loc[members.team_id.map(categories).eq(category)]
    ratings, history, snapshots, seeds, last = e.replay_team_elos(
        games.to_dict("records"), strengths, memberships=affiliations.to_dict("records"),
        team_categories=categories.to_dict(),
        successions=e.SPORTING_SUCCESSIONS if category == "collegiate" else {})
    assert sum(map(len, history.values())) == 2 * len(games), "Incomplete match Elo history"
    assert all(categories[tid] == category and points[-1]["elo"] == ratings[tid]
               for tid, points in history.items())
    mean = sum(ratings.values()) / len(ratings)
    sd = max(e.SD_FLOOR, pd.Series(list(ratings.values())).std())
    table = pd.DataFrame([{"team_id": tid, "rugby_category": category, "league_id": last[tid]["competition"],
        "league_rating": elo, "global_rating": elo, "league_mean": mean, "league_sd": sd,
        "LSI": last[tid]["lsi"], "z": (elo-mean)/sd, "division_adjustment": seeds[tid],
        "initial_elo": last[tid]["initial_elo"], "seed_competition": last[tid]["seed_competition"],
        "seed_source": last[tid]["seed_source"], "seed_division": last[tid]["seed_division"]}
        for tid, elo in ratings.items()])
    return table, history, snapshots

tables, elo_history, ladder_snapshots = [], {}, {}
for category in ("club", "collegiate"):
    table, history, ladder_snapshots[category] = replay_ladder(category)
    tables.append(table)
    elo_history.update(history)
global_table = pd.concat(tables, ignore_index=True)
assert global_table.team_id.is_unique and sum(map(len, elo_history.values())) == 2 * len(m)
stats = e.compute_latest_season_stats(m)
def enrich(frame):
    frame = e.add_team_fields(frame, names, meta).merge(stats, on="team_id", how="left")
    frame["league_id"] = frame.pop("team_league_id")
    for col in ("club_type", "governing_body", "institution"):
        frame[col] = frame.team_id.map(meta.set_index("team_id")[col]).fillna("")
    return frame
g = enrich(global_table).sort_values(["rugby_category","global_rating","team_id"], ascending=[True,False,True]).reset_index(drop=True)
g["wcr_rating"] = g.global_rating.map(e.elo_to_wcr)
league = g.drop(columns=["league_mean","league_sd","LSI","z","global_rating","division_adjustment","initial_elo","seed_competition","seed_source","seed_division"]).sort_values(["rugby_category","league_id","league_rating"], ascending=[True,True,False])
old = store.previous_club_teams(root)
# Older published profile URLs survive loss of all eligible results. Keep the
# metadata visible but never carry an obsolete position or Elo into a new ladder.
legacy_profiles = {
    "louisiana_uni": "louisiana",
    "southeastern_louisiana_uni": "southeastern-louisiana-university-lions",
    "western_kentucky_uni": "western-kentucky-university-hilltoppers",
}
# Publish BUCS directory entries before their first result, without ratings.
directory_profiles = dict(legacy_profiles)
bucs_ids = set(members.loc[members.competition_id.eq("bucs-super-rugby"), "team_id"])
for tid in bucs_ids - set(g.team_id):
    directory_profiles[tid] = old.get(tid, {}).get("slug") or tid.replace("_", "-")
for tid, slug in directory_profiles.items():
    if tid in categories:
        old.setdefault(tid, {"slug": slug})
comps = pd.read_csv(root/"competitions_meta.csv", dtype=str).fillna("")
comps = comps.loc[comps.rugby_category.ne("professional")].copy()
assert not comps.competition_id.duplicated().any()
# Pending is a placeholder, never a second affiliation for the same season.
confirmed_keys = set(zip(members.loc[members.competition_id.ne("usa-collegiate-pending"), "season"], members.loc[members.competition_id.ne("usa-collegiate-pending"), "team_id"]))
stale_pending = members.competition_id.eq("usa-collegiate-pending") & pd.Series([(s, t) in confirmed_keys for s, t in zip(members.season, members.team_id)], index=members.index)
if stale_pending.any():
    members = members.loc[~stale_pending].copy()
    members.to_csv(root/"team_competitions.csv", index=False)
assert not members.duplicated(["season","team_id","competition_id"]).any()
assert set(members.competition_id) <= set(comps.competition_id)
assert set(g.team_id) <= set(meta.team_id), "Rated team missing metadata"
# Preserve public division eligibility; teams with incomplete membership still receive Elo,
# but are not assigned a public rank until confirmed. Never invent affiliations.
rankable_divisions = set(e.DIVISION_SEED) - {"D4"}
def ranked_ids(frame):
    latest = frame.loc[frame.season.eq(frame.groupby("team_id").season.transform("max"))]
    return set(latest.loc[latest.division.str.strip().str.upper().isin(rankable_divisions), "team_id"])
eligible = ranked_ids(members) - set(meta.loc[meta.status.eq("historical"), "team_id"])
missing_members = sorted(set(g.team_id) - set(members.team_id))
if missing_members:
    print("Rated but unranked; missing season memberships:", ", ".join(missing_members))
ranked = g[g.team_id.isin(eligible)].copy().reset_index(drop=True)
ranked["rank"] = ranked.groupby("rugby_category").cumcount() + 1
rank_map = dict(zip(ranked.team_id, ranked["rank"]))
# Calendar-year snapshots from the same chronological replay (no re-fitting or z-scores).
rank_history = {}
member_groups = {tid: frame for tid, frame in members.groupby("team_id")}
for snapshots in ladder_snapshots.values():
    for year, balances in sorted(snapshots.items()):
        # Autumn competitions may use the following calendar year as their season ID.
        asof = set()
        for tid in balances:
            frame = member_groups.get(tid)
            if frame is None:
                continue
            seasons = [int(p["season"]) for p in elo_history[tid] if int(p["date"][:4]) <= year]
            if seasons and tid in ranked_ids(frame.loc[frame.season.astype(int).le(max(seasons))]):
                asof.add(tid)
        for position, tid in enumerate(sorted(asof, key=lambda t: (-balances[t], t)), 1):
            rank_history.setdefault(tid, []).append({"year": year, "rank": position})
m["date_utc"] = m.date_utc.map(lambda x:e.parse_local_date(x).isoformat())
for col in ("season","home_score","away_score"):
    m[col] = pd.to_numeric(m[col]).astype(int)
for col in ("is_neutral","is_grand_final"):
    m[col] = m[col].map(e.to_bool)
m = m.sort_values(["date_utc","match_id"],ascending=[False,True])
teams = []
reserved_slugs = {t["slug"]: tid for tid, t in old.items() if t.get("slug")}
used_slugs = set(reserved_slugs)
for r in g.to_dict("records"):
    tid = r["team_id"]
    t = dict(old.get(tid, {}))
    slug = t.get("slug") or e.slugify({"walsh_uni":"Walsh","st_bonaventure_uni":"St. Bonaventure","queens_charlotte_uni":"Queens","kutztown_uni":"Kutztown","belmont_abbey_uni":"Belmont Abbey","wheeling_uni":"Wheeling","rio_grande_uni":"Rio Grande","army_uni":"Army","clemson_uni":"Clemson","fairfield_uni":"Fairfield","navy_uni":"Navy","southern_virginia_uni":"Southern Virginia","mary_washington_uni":"Mary Washington","thomas_more_uni":"Thomas More","siena_uni":"Siena","southern_nazarene_uni":"Southern Nazarene","marian_uni":"Marian","indiana_uni":"Indiana","wingate_uni":"Wingate","st_thomas_fl_uni":"St. Thomas (FL)","brown_uni":"Brown","dartmouth_uni":"Dartmouth","fordham_uni":"Fordham","american_international_uni":"American International","syracuse_uni":"Syracuse","ohio_state_uni":"Ohio State","notre_dame_uni":"Notre Dame","michigan_uni":"Michigan","michigan_state_uni":"Michigan State","wisconsin_uni":"Wisconsin","purdue_uni":"Purdue","illinois_uni":"Illinois","indiana_tech_uni":"Indiana Tech","western_michigan_uni":"Western Michigan","aquinas_uni":"Aquinas","penn_state_uni":"Penn State","grand_valley_state_uni":"Grand Valley State","bowling_green_uni":"Bowling Green","ucla_uni":"UCLA","trine_uni":"Trine","kentucky_uni":"Kentucky","arkansas_state_uni":"Arkansas State","iowa_uni":"Iowa","louisville_uni":"Louisville","mckendree_uni":"McKendree","iowa_central_uni":"Iowa Central","drury_uni":"Drury","adrian_uni":"Adrian","iowa_state_uni":"Iowa State","arkansas_uni":"Arkansas","lindenwood_uni":"Lindenwood","davenport_uni":"Davenport","texas_am_uni":"Texas A&M","oklahoma_uni":"Oklahoma","air_force_uni":"Air Force","byu_uni":"BYU","colorado_state_uni":"Colorado State","colorado_uni":"Colorado","utah_uni":"Utah","wyoming_uni":"Wyoming","utah_state_uni":"Utah State","utah_valley_uni":"Utah Valley","life_uni":"Life","life_university_prem":"life-university-running-eagles-men-s-club","mount_st_marys_uni":"Mount St. Mary's","cal_poly_uni":"Cal Poly","cal_state_long_beach_uni":"Cal State Long Beach","sacramento_state_uni":"Sacramento State","saint_marys_uni":"Saint Mary's","san_diego_state_uni":"San Diego State","santa_clara_uni":"Santa Clara","uc_davis_uni":"UC Davis","uc_santa_barbara_uni":"UC Santa Barbara","uc_santa_cruz_uni":"UC Santa Cruz","san_diego_uni":"San Diego","grand_canyon_uni":"Grand Canyon","arizona_uni":"Arizona","california_uni":"California","western_washington_uni":"Western Washington","missouri_uni":"Missouri","kansas_state_uni":"Kansas State","kansas_uni":"Kansas","oklahoma_state_uni":"Oklahoma State","nebraska_uni":"Nebraska","northern_iowa_uni":"Northern Iowa","south_carolina_uni":"South Carolina","tennessee_uni":"Tennessee","louisiana_uni":"Louisiana","alabama_uni":"Alabama","auburn_uni":"Auburn","georgia_uni":"Georgia","kennesaw_uni":"Kennesaw","lander_uni":"Lander","memphis_uni":"Memphis","tennessee_tech_uni":"Tennessee Tech","florida_uni":"Florida","virginia_tech_uni":"Virginia Tech","coastal_carolina_uni":"Coastal Carolina","cincinnati_uni":"Cincinnati","american_river_uni":"American River","san_jose_state_uni":"San Jose State","chico_state_uni":"Chico State","san_francisco_state_uni":"San Francisco State","cal_maritime_uni":"Cal Maritime","arizona_state_uni":"Arizona State","claremont_uni":"Claremont","nevada_reno_uni":"Nevada Reno","stanford_uni":"Stanford","fresno_state_uni":"Fresno State","east_carolina_uni":"East Carolina","charlotte_uni":"Charlotte","vmi_uni":"VMI","north_carolina_uni":"North Carolina","unc_wilmington_uni":"UNC Wilmington"}.get(tid, r["team_name"]))
    if not t.get("slug"):
        candidate = slug
        if candidate in used_slugs:
            candidate = f"{slug}-{e.slugify(tid)}"
        suffix = 2
        while candidate in used_slugs:
            candidate = f"{slug}-{e.slugify(tid)}-{suffix}"
            suffix += 1
        slug = candidate
        used_slugs.add(slug)
    t.update(team_id=tid,name=r["team_name"],slug=slug,rank=int(rank_map[tid]) if tid in rank_map else None,league=r["league_id"],city=r["city"],country=r["country"],global_rating=float(r["global_rating"]),league_rating=float(r["league_rating"]),wcr_rating=float(r["wcr_rating"]),played=int(r["P"]),won=int(r["W"]),drawn=int(r["D"]),lost=int(r["L"]),form=r["form"],logo=r["logo"])
    t["status"] = meta.loc[meta.team_id.eq(tid), "status"].iloc[0]
    if tid in e.SPORTING_SUCCESSIONS:
        t["predecessor_team_id"], t["succession_date"] = e.SPORTING_SUCCESSIONS[tid]
    for successor, (predecessor, cutoff) in e.SPORTING_SUCCESSIONS.items():
        if tid == predecessor:
            t["successor_team_id"], t["succession_date"] = successor, cutoff
    t["rank_history"] = rank_history.get(tid, [])
    t["history"] = sorted(elo_history.get(tid, []), key=lambda point: point["date"])
    assert t["history"], f"Missing Elo history: {tid}"
    teams.append(t)
for tid in sorted(set(directory_profiles).intersection(categories.index) - set(g.team_id)):
    info = meta.loc[meta.team_id.eq(tid)].iloc[0]
    teams.append(dict(team_id=tid, name=info.team_name, slug=old[tid]["slug"], rank=None,
                      league=info.league_id, city=info.city, country=info.country, logo=info.logo,
                      global_rating=None, league_rating=None, wcr_rating=None,
                      history=[], rank_history=[]))
assert len({t["slug"] for t in teams}) == len(teams), "Duplicate profile slug"
assert len(teams)>=len(old), "Unexpected reduction in ranked clubs"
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
store.publish(root, teams)
season_store.publish_rankings(root)
season_store.publish_browser_views(root)
print("Public ladder sizes:", ranked.groupby("rugby_category").size().to_dict())
