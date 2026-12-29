"""NZ and Australian multi-division rating pools; historical D1 pools stay intact."""
import re
import pandas as pd

REGIONS = {
    "act-john-i-dent-cup": ("ACT John I Dent Cup", "ACT Club Rugby"),
    "qpr-hospital-cup": ("QPR Hospital Cup", "Queensland Club Rugby"),
    "sru-shute-shield": ("SRU Shute Shield", "Sydney Club Rugby"),
    "aru-gallaher-shield": ("ARU Gallaher Shield", "Auckland Club Rugby"),
    "cmrfu-mcnamara-cup": ("CMRFU McNamara Cup", "Counties Manukau Club Rugby"),
    "crfu-bascik-transport-cup": ("CRFU Bascik Transport Cup", "Canterbury Metro Club Rugby"),
    "orfu-speight-s-championship-shield": ("ORFU Speight's Championship Shield", "Otago Club Rugby"),
    "nhrfu-kennards-hire-premier-1": ("NHRFU Kennards Hire Premier 1", "North Harbour Club Rugby"),
}
COUNTRIES = {"New Zealand", "Australia"}
LOWER = {"D2", "D3"}
SOURCE_IDS = {}
for cid, labels in REGIONS.items():
    for label in labels:
        for suffix in ("", " D2", " D3"):
            SOURCE_IDS[(label + suffix).replace("’", "'")] = cid
SOURCE_IDS.update({"Queensland Hospital Cup": "qpr-hospital-cup", "Sydney Shute Shield": "sru-shute-shield"})
for label, cid in list(SOURCE_IDS.items()):
    if not label.endswith((" D2", " D3")):
        for division in LOWER:
            SOURCE_IDS[label + " " + division] = cid
LOWER_POOLS = {labels[0] + " " + d for labels in REGIONS.values() for d in LOWER}

def prepare_rating_matches(matches, meta, members):
    """Route new NZ and Australian lower-grade matches to distinct pools; never mutate source fixtures."""
    result = matches.copy()
    knockout = matches.get("match_type", pd.Series("", index=matches.index)).str.startswith("AKL_KNOCKOUT_")
    mask = matches.country.isin(COUNTRIES) & (matches.level.str.strip().str.upper().isin(LOWER) | knockout)
    if not mask.any():
        return result
    indexed = meta.set_index("team_id")
    memberships = set(zip(members.season.astype(str), members.team_id, members.competition_id, members.division.str.strip().str.upper()))
    for i, row in matches.loc[mask].iterrows():
        division = row.level.strip().upper()
        cid = SOURCE_IDS.get(row.league_id.strip().replace("’", "'"))
        # Keep the legacy Auckland rating pool names while validating the separate directory.
        membership_cid = "auckland-club-rugby" if row.get("competition_id") == "auckland-club-rugby" else cid
        if not cid:
            raise ValueError(f"Unmapped Oceania lower-grade competition: {row.league_id}")
        if row.home_team_id == row.away_team_id:
            raise ValueError(f"Self-match: {row.match_id}")
        for tid in (row.home_team_id, row.away_team_id):
            if tid not in indexed.index:
                raise ValueError(f"Missing team metadata: {tid}")
            team = indexed.loc[tid]
            role = team.get("team_role", "")
            parent = team.get("parent_team_id", "")
            if team.country != row.country or role not in {"flagship", "additional"} or parent not in indexed.index:
                raise ValueError(f"Missing Oceania team identity: {tid}")
            flagship = indexed.loc[parent]
            if flagship.get("team_role", "") != "flagship" or flagship.get("parent_team_id", "") != parent or flagship.country != row.country:
                raise ValueError(f"Invalid flagship reference: {tid}")
            if role == "flagship":
                if parent != tid:
                    raise ValueError(f"Flagship ID must be its own parent: {tid}")
            elif tid == parent or not re.fullmatch(re.escape(flagship.team_name) + r" D[0-9]+", team.team_name):
                raise ValueError(f"Additional team must have its own ID and a division-suffixed name: {tid}")
            if not knockout.at[i] and (str(row.season), tid, membership_cid, division) not in memberships:
                raise ValueError(f"Missing {row.season} {division} membership: {tid} / {cid}")
        if knockout.at[i]:
            # Early-season knockout grades can differ from regular-season grades.
            # Use a separate event pool; do not let it replace regular-season ratings.
            result.at[i, "league_id"] = REGIONS[cid][0] + " knockout " + division
        else:
            result.at[i, "league_id"] = REGIONS[cid][0] + " " + division
    return result

def select_latest_pool(table, rating_matches, parse_date):
    """For NZ and Australian teams with lower-grade appearances, don't select a stale higher-rated pool."""
    event = rating_matches.league_id.str.contains(" knockout ", regex=False)
    table = table.loc[~table.league_id.str.contains(" knockout ", regex=False)].copy() if event.any() else table
    rating_matches = rating_matches.loc[~event]
    lower = rating_matches.league_id.isin(LOWER_POOLS) & rating_matches.country.isin(COUNTRIES)
    if not lower.any():
        return table
    ids = set(rating_matches.loc[lower, "home_team_id"]) | set(rating_matches.loc[lower, "away_team_id"])
    nz = rating_matches.loc[rating_matches.country.isin(COUNTRIES), ["season", "date_utc", "league_id", "home_team_id", "away_team_id"]]
    appearances = pd.concat([nz.rename(columns={side:"team_id"})[["season","date_utc","league_id","team_id"]] for side in ("home_team_id","away_team_id")], ignore_index=True)
    appearances = appearances.loc[appearances.team_id.isin(ids)].copy()
    appearances["year"] = appearances.season.astype(int)
    appearances["date"] = appearances.date_utc.map(parse_date)
    latest = appearances.sort_values(["year","date","league_id"]).drop_duplicates("team_id", keep="last").set_index("team_id").league_id
    preferred = table.team_id.map(latest)
    has_preferred = set(table.loc[table.league_id.eq(preferred), "team_id"])
    return table.loc[~table.team_id.isin(has_preferred) | table.league_id.eq(preferred)].copy()
