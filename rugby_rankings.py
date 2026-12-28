#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Club Rugby Rankings — Elo + clean & dedupe + NRL-style homepage ladder (Top 20) + index & per-league pages + Top 20 + Top 25 Grid
- Uses league_id verbatim as display
- Cleans historical team names/ids; dedupes teams
- Adds P/W/D/L and last-5 Form to tables
- Outputs:
    - global_rankings.csv
    - league_team_ratings.csv
    - rankings.html (global with P/W/D/L/Form)
    - index.html (HOMEPAGE = NRL-style Top 20 ladder + links + league links)
    - top25.html (Top 20 two-column list; row logos on right)
    - top25_grid.html (5x5 social grid with title banner; logos shown)
    - leagues/<slug>.html (per-league pages with P/W/D/L/Form)
"""

import os, math, re, webbrowser
from datetime import datetime
from typing import Dict, List
import numpy as np
import pandas as pd

# ----------------------- CONFIG -----------------------
ELO_CENTER = 1500.0
HGA = 50.0
K_REGULAR = 20.0
K_PLAYOFF = 30.0
K_FINAL = 35.0
CHAMPIONSHIP_WIN_BONUS = 60.0
CHAMPIONSHIP_BONUS_BY_DIVISION = {"D2C": 15.0, "D1": CHAMPIONSHIP_WIN_BONUS, "D1A": CHAMPIONSHIP_WIN_BONUS, "D1AA": 45.0, "D1-AA": 45.0, "D2": 30.0, "D2/D3": 15.0, "D3": 15.0, "DEVELOPMENTAL": 0.0}
# Provisional recency parameters; preserve calibrated seed and continuous identity.
OFFSEASON_RETENTION = {"professional": .95, "club": .80, "collegiate": .70}
CATEGORY_K_FACTOR = {"professional": 1.0, "club": 1.25, "collegiate": 1.5}
RECENCY_METHOD = "category-gap-retention-v2"

def offseason_adjustment(elo, anchor, gap_days, category):
    """No change through 90 days; smoothly reach full regression at 180 days.
    Cap at one offseason per gap because archival gaps may reflect missing data.
    """
    exponent = min(1.0, max(0.0, (gap_days - 90) / 90.0))
    return (anchor - elo) * (1.0 - OFFSEASON_RETENTION[category] ** exponent)

def match_k(stage, home_category, away_category):
    """An eligible match can only exchange points within a single ladder."""
    if home_category != away_category:
        raise ValueError("Cross-ladder fixtures must be marked rating-ineligible")
    return k_by_stage(stage) * CATEGORY_K_FACTOR[home_category]

# Explicit canonical competition IDs; public aliases never alter the source competition.
CHAMPIONSHIP_PRESTIGE = {
    "champions-cup": 2.0,
    "challenge-cup": 1.5,
    "bucs-super-rugby": 1.5, "usa-club-xvs-nationals": 1.5, "australian-club-championship": 1.5,
    "craa-d1a-national-championship": 1.5,
    "craa-d1aa-national-championship": 1.5,
    "ncr-xvs-nationals-d1": 1.5,
    "ncr-xvs-nationals-d1aa": 1.5,
    "ncr-xvs-nationals-d2": 1.5,
    "ncr-xvs-nationals-d3": 1.5,
    "usa-varsity-cup": 1.5,
    "usa-club-pacific-super-regional": 1.25,
    "usa-club-atlantic-super-regional": 1.25,
    "usa-club-gulf-coast-super-regional": 1.25,
    "usa-club-northern-super-regional": 1.25,
}
CHAMPIONSHIP_METHOD = "competition-prestige-v1"

def championship_prestige(competition_id):
    return CHAMPIONSHIP_PRESTIGE.get(competition_id, 1.0)

def championship_bonus(division, competition_id=""):
    return CHAMPIONSHIP_BONUS_BY_DIVISION.get(str(division).strip().upper(), 0.0) * championship_prestige(competition_id)
MARGIN_CAP = 1.8
SD_FLOOR = 60.0
SIGMA_GLOBAL = 150.0

PRESEASON_BLEND = True
BLEND_WEIGHT = 0.70

LEAGUE_STRENGTHS_CSV = "league_strengths.csv"
TEAMS_META_CSV       = "teams_meta.csv"

OUT_LEAGUE = "league_team_ratings.csv"
OUT_GLOBAL = "global_rankings.csv"
OUT_HTML   = "rankings.html"
OUT_INDEX  = "index.html"
OUT_TOP25  = "top25.html"          # keep filename; this is your Top 20 page
OUT_TOP25_GRID = "top25_grid.html"
OUT_LEAGUE_DIR = "leagues"

# ----------------------- UTILS -----------------------
def now_stamp() -> str:
    return datetime.now().strftime("%A, %d %B %Y %I:%M %p")

def parse_local_date(x):
    if isinstance(x, (pd.Timestamp, datetime)):
        return x.date()
    s = str(x).strip()
    if not s:
        return None
    for fmt in ("%d/%m/%Y", "%Y-%m-%d", "%d-%m-%Y", "%m/%d/%Y", "%Y/%m/%d", "%Y-%m-%d %H:%M:%S"):
        try:
            return datetime.strptime(s, fmt).date()
        except Exception:
            continue
    try:
        return pd.to_datetime(s, dayfirst=True).date()
    except Exception:
        return None

def expected_score(a, b): return 1.0 / (1.0 + 10 ** (-(a - b) / 400.0))

def elo_to_wcr(elo: float) -> float:
    """Map underlying Elo monotonically to the WCR 0–100 public scale."""
    return 100.0 / (1.0 + 10.0 ** ((ELO_CENTER - float(elo)) / 400.0))
def margin_multiplier(p, cap=MARGIN_CAP): return min(math.log(abs(p)+1.0), cap)
def k_by_stage(s): return K_FINAL if s=="final" else (K_PLAYOFF if s=="playoff" else K_REGULAR)
def to_bool(x): return str(x).strip().upper() == "TRUE"
def html_escape(s): import html; return html.escape("" if s is None else str(s))
def slugify(v): return re.sub(r"[^A-Za-z0-9]+", "-", str(v).strip()).strip("-").lower() or "league"
def safe_logo_src(s): return s.strip() if isinstance(s,str) else ""

def _norm_name(s: str) -> str:
    if not isinstance(s, str): return ""
    return " ".join(s.replace("\u00A0", " ").split()).strip()

def _norm_id_from_name(s: str) -> str:
    s = _norm_name(s).lower()
    s = re.sub(r"[^a-z0-9]+", "_", s)
    s = re.sub(r"_+", "_", s).strip("_")
    return s

def _hex_to_rgb(hx: str):
    try:
        s = str(hx).strip().lstrip("#")
        if len(s) == 3: s = "".join(ch*2 for ch in s)
        if len(s) != 6: return None
        r = int(s[0:2], 16); g = int(s[2:4], 16); b = int(s[4:6], 16)
        return (r, g, b)
    except Exception:
        return None

def _auto_text_color(primary_hex: str) -> str:
    rgb = _hex_to_rgb(primary_hex)
    if not rgb: return "#111111"
    r,g,b = rgb
    L = 0.2126*(r/255)**2.2 + 0.7152*(g/255)**2.2 + 0.0722*(b/255)**2.2
    return "#000000" if L > 0.5 else "#FFFFFF"

# ----------------------- LOADERS -----------------------
def _clean_team_columns(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    if "home_team_name" in df.columns:
        df["home_team_name"] = df["home_team_name"].astype(str).map(_norm_name)
    if "away_team_name" in df.columns:
        df["away_team_name"] = df["away_team_name"].astype(str).map(_norm_name)

    for side in ("home", "away"):
        id_col = f"{side}_team_id"
        nm_col = f"{side}_team_name"
        if id_col in df.columns:
            df[id_col] = df[id_col].astype(str).map(lambda x: x.strip())
            if nm_col in df.columns:
                df[id_col] = df.apply(
                    lambda r: _norm_id_from_name(r[nm_col]) if not str(r[id_col]).strip() else r[id_col],
                    axis=1
                )
        else:
            if nm_col in df.columns:
                df[id_col] = df[nm_col].map(_norm_id_from_name)
            else:
                raise ValueError(f"Missing both {id_col} and {nm_col}")
    # Normalize known legacy workbook spellings to the canonical team_id values in teams_meta.csv.
    id_aliases = {
        "two blues_prem": "two_blues_prem",
        "ardmoremarist_prem": "ardmore_marist_prem",
        "queanbeyan_prem": "queanbeyan_prem",
    }
    for side in ("home", "away"):
        id_col = f"{side}_team_id"
        if id_col in df.columns:
            df[id_col] = df[id_col].map(lambda value: id_aliases.get(str(value).strip().lower(), str(value).strip()))
    return df

def load_matches_any(base_dir):
    """Read the single authoritative WCR match database."""
    from wcr_store import club_rating_frame
    return club_rating_frame(base_dir)

def _club_metadata(frame):
    return frame.loc[frame["rugby_category"].ne("professional")].copy() if "rugby_category" in frame else frame

def load_teams_meta(base_dir):
    p = os.path.join(base_dir, TEAMS_META_CSV)
    if not os.path.exists(p):
        return pd.DataFrame(columns=["team_id","team_name","league_id","logo","primary_color","text_color"])
    try:
        return _club_metadata(pd.read_csv(p, dtype=str).fillna(""))
    except UnicodeDecodeError:
        for enc in ("utf-8-sig", "cp1252", "latin-1"):
            try:
                return _club_metadata(pd.read_csv(p, dtype=str, encoding=enc).fillna(""))
            except Exception:
                continue
        print(f"⚠️ Could not decode {p}; continuing with empty teams meta.")
        return pd.DataFrame(columns=["team_id","team_name","league_id","logo","primary_color","text_color"])

def load_league_strengths(leagues, base_dir):
    """Return primary-league initial Elo offsets, keyed by canonical competition ID.

    A zero-offset primary league is distinct from a qualifying cup (no entry).
    The legacy leagues argument is retained for compatibility.
    """
    p = os.path.join(base_dir, LEAGUE_STRENGTHS_CSV)
    if not os.path.exists(p):
        return {}
    df = pd.read_csv(p, dtype=str).fillna("")
    if not {"league_id", "LSI", "competition_type"} <= set(df.columns) or df.league_id.duplicated().any():
        raise ValueError("Invalid league strength configuration")
    offsets = {}
    for row in df.to_dict("records"):
        cid = row["league_id"]
        if row["competition_type"] == "primary":
            offset = float(row["LSI"])
            if not math.isfinite(offset):
                raise ValueError("Invalid league strength: " + cid)
            offsets[cid] = offset
        elif row["competition_type"] not in {"cup", "archive"} or row["LSI"]:
            raise ValueError("Non-primary competition must have no league strength: " + cid)
    return offsets

# ----------------------- ELO -----------------------
def update_match(rh, ra, hs, as_, stage, neutral, division="D1", competition_id=""):
    H = 0 if neutral else HGA
    eh = expected_score(rh+H, ra)
    ea = 1-eh
    sh, sa = (1,0) if hs>as_ else ((0,1) if hs<as_ else (0.5,0.5))
    M = margin_multiplier(hs-as_)
    K = k_by_stage(stage)
    bonus_h = championship_bonus(division, competition_id) if stage == "final" and hs > as_ else 0.0
    bonus_a = championship_bonus(division, competition_id) if stage == "final" and as_ > hs else 0.0
    return rh + K*M*(sh-eh) + bonus_h, ra + K*M*(sa-ea) + bonus_a

def stage_from_row(row):
    return "final" if str(row.get("is_grand_final","")).strip().upper()=="TRUE" else "regular"

DIVISION_SEED = {"D1": 0, "D1A": 0, "D1AA": -100, "D1-AA": -100, "D2": -200, "D2/D3": -250, "D3": -300, "DEVELOPMENTAL": -400, "D4": -400}
# Lower AIL grades share collegiate starting values but retain their own grade
# labels, Club eligibility, K factors and championship rules.
AIL_SEED_GRADES = {"D1B": "D2", "D2A": "D3", "D2B": "D4",
                   "D2C": "DEVELOPMENTAL", "PROVINCIAL": "DEVELOPMENTAL"}
DIVISION_SEED.update({grade: DIVISION_SEED[base] for grade, base in AIL_SEED_GRADES.items()})


# Mixed-grade labels are not public eligibility divisions. Prefer per-side or membership evidence.
MIXED_SEED = {"D1/D2": -100, "D1/D3": -150, "D2/D4": -300, "D3/D4": -350}

def initial_team_seeds(ordered, strengths, professional=False, memberships=(), primary_metadata=None):
    """Resolve one initial seed per identity using league evidence, never cup prestige."""
    from collections import defaultdict
    membership = defaultdict(set)
    for row in memberships:
        cid = row.get("competition_id", "")
        division = str(row.get("division", "")).strip().upper()
        if cid in strengths and division in DIVISION_SEED:
            membership[(row["team_id"], str(row["season"]))].add((cid, division))
    first, primary, by_season = {}, {}, {}
    def division_for(m, side, tid, cid):
        if professional:
            return "D1"
        actual = str(m.get(side + "_source_division", "")).strip().upper()
        if actual in DIVISION_SEED:
            return actual
        known = {d for c, d in membership[(tid, str(m["season"]))] if c == cid}
        if len(known) == 1:
            return next(iter(known))
        return str(m.get("level", "")).strip().upper()
    for m in ordered:
        cid = m.get("competition_id") or m.get("league_id", "")
        # Regional preseason/knockout and non-conference fixtures also cannot set league strength.
        typ = str(m.get("match_type", "")).upper()
        is_primary = cid in strengths and not (typ.startswith(("AKL_KNOCKOUT_", "AR_CUP_", "CROSS_CATEGORY", "NATIONAL_")) or typ in {"NON_CONFERENCE", "SUPER_REGIONAL"})
        for side in ("home", "away"):
            tid = m[side + "_team_id"]
            division = division_for(m, side, tid, cid)
            season = str(m["season"])
            first.setdefault(tid, (cid, division, season, is_primary))
            if is_primary:
                primary.setdefault(tid, (cid, division))
                by_season.setdefault((tid, season), (cid, division))
    seeds = {}
    for tid, (cid, division, season, is_primary) in first.items():
        known = membership[(tid, season)]
        if is_primary:
            source = "first-primary-match"
        elif len(known) == 1:
            cid, division = next(iter(known))
            source = "same-season-membership"
        elif (tid, season) in by_season:
            cid, division = by_season[(tid, season)]
            source = "same-season-primary-match"
        elif tid in primary:
            cid, division = primary[tid]
            source = "earliest-primary-match-provisional"
        elif professional and (primary_metadata or {}).get(tid) in strengths:
            cid, division = primary_metadata[tid], "D1"
            source = "metadata-primary-provisional"
        else:
            cid = ""
            source = "division-only-provisional"
        adjustment = 0 if professional else DIVISION_SEED.get(division, MIXED_SEED.get(division, 0))
        offset = float(strengths.get(cid, 0))
        if cid == "all-ireland-league-d1a" and division in AIL_SEED_GRADES:
            offset = 0.0  # Only D1A receives the Tier 1 league adjustment.
        seeds[tid] = {"seed_competition": cid, "seed_source": source, "seed_division": division,
                      "division_adjustment": adjustment, "lsi": offset, "initial_elo": ELO_CENTER + adjustment + offset}
    return seeds

# Confirmed sporting lineages are not ID aliases: retain each institution's own match history.
# The date is a WCR administrative off-season boundary, not a claimed legal transfer date.
SPORTING_SUCCESSIONS = {
    "walsh_uni": ("notre_dame_college_uni", "2024-07-01"),
}

def replay_team_elos(matches, strengths, professional=False, memberships=(), primary_metadata=None, team_categories=None, successions=None):
    """One persistent rating, calibrated at entry and adjusted for inactivity at return."""
    from collections import defaultdict
    ratings, seeds, last = {}, {}, {}
    last_dates = {}
    categories = team_categories or {}
    def category_for(tid):
        return "professional" if professional else categories.get(tid, "club")
    history, snapshots = defaultdict(list), {}
    ordered = sorted(matches, key=lambda m: (parse_local_date(m["date_utc"]), m["match_id"]))
    seed_details = initial_team_seeds(ordered, strengths, professional, memberships, primary_metadata)
    successions = successions or {}
    retired = {predecessor: (successor, cutoff) for successor, (predecessor, cutoff) in successions.items()}
    assert len(retired) == len(successions) and not set(retired).intersection(successions), "Invalid succession graph"
    for successor, (predecessor, cutoff) in successions.items():
        assert successor in seed_details and predecessor in seed_details and category_for(successor) == category_for(predecessor), "Invalid succession identities"
    for m in ordered:
        match_date = parse_local_date(m["date_utc"])
        date = match_date.isoformat()
        year = match_date.year
        h, a = m["home_team_id"], m["away_team_id"]
        competition = m["competition_id"] if professional else m["league_id"]
        competition_id = m.get("competition_id", competition)
        division = "D1" if professional else str(m.get("level", "")).strip().upper()
        weight = 1.0  # compatibility history field; no league-tier multiplier
        for tid in (h, a):
            if tid in retired:
                assert date < retired[tid][1], f"Predecessor match after succession: {tid}"
            if tid in successions:
                predecessor, cutoff = successions[tid]
                assert date >= cutoff and predecessor in ratings, f"Successor match before handover: {tid}"
            if tid not in ratings:
                if tid in successions:
                    predecessor, cutoff = successions[tid]
                    # Carry the actual balance, original calibration anchor and last
                    # match date. Apply the ordinary inactivity policy exactly once.
                    seed_details[tid] = {**seed_details[predecessor], "seed_source": "sporting-succession",
                                         "predecessor_team_id": predecessor, "succession_date": cutoff,
                                         "inherited_elo": ratings[predecessor]}
                    ratings[tid] = ratings[predecessor]
                    last_dates[tid] = last_dates[predecessor]
                else:
                    ratings[tid] = seed_details[tid]["initial_elo"]
                seeds[tid] = seed_details[tid]["division_adjustment"]
        hs, aw = int(m["home_score"]), int(m["away_score"])
        neutral = to_bool(m.get("is_neutral", m.get("neutral_venue", False)))
        stage = "final" if to_bool(m.get("is_grand_final", False)) else "playoff" if professional and m.get("stage") == "playoff" else "regular"
        before_h, before_a = ratings[h], ratings[a]
        gaps = {tid: (match_date-last_dates[tid]).days if tid in last_dates else 0 for tid in (h, a)}
        adjustment = {tid: offseason_adjustment(ratings[tid], seed_details[tid]["initial_elo"], gaps[tid], category_for(tid)) for tid in (h, a)}
        pre_h, pre_a = before_h + adjustment[h], before_a + adjustment[a]
        expected = expected_score(pre_h + (0 if neutral else HGA), pre_a)
        outcome = 1 if hs > aw else 0 if hs < aw else 0.5
        effective_k = match_k(stage, category_for(h), category_for(a))
        exchange = effective_k * margin_multiplier(hs-aw) * (outcome-expected)
        bonus = championship_bonus(division, competition_id) if stage == "final" and hs != aw else 0.0
        bonus_h, bonus_a = (bonus if hs > aw else 0.0), (bonus if aw > hs else 0.0)
        ratings[h] = pre_h + exchange + bonus_h
        ratings[a] = pre_a - exchange + bonus_a
        for tid, before, pre, win_bonus in ((h, before_h, pre_h, bonus_h), (a, before_a, pre_a, bonus_a)):
            last_dates[tid] = match_date
            last[tid] = {"competition": competition, "season": m["season"], **seed_details[tid]}
            point = {"date": date, "elo": ratings[tid], "wcr_rating": elo_to_wcr(ratings[tid]), "before_elo": before, "delta": ratings[tid]-before, "match_id": m["match_id"], "competition_id": m.get("competition_id", competition), "competition": competition, "pool": category_for(tid), "weight": weight, "season": m["season"]}
            # before_elo remains the prior published balance for continuous history.
            point.update(pre_match_elo=pre, offseason_delta=adjustment[tid],
                         match_delta=ratings[tid]-pre, championship_bonus=win_bonus,
                         championship_prestige=championship_prestige(competition_id),
                         gap_days=gaps[tid], category=category_for(tid), effective_k=effective_k)
            if not history[tid]:
                point["seed"] = dict(seed_details[tid])
            history[tid].append(point)
        if year not in snapshots:
            snapshots[year] = {}
        snapshots[year][h] = ratings[h]
        snapshots[year][a] = ratings[a]
    # Carry inactive teams forward between calendar-year snapshots without a reset.
    cumulative = {}
    for year, changes in sorted(snapshots.items()):
        cumulative.update(changes)
        snapshots[year] = {tid: balance for tid, balance in cumulative.items()
                           if tid not in retired or str(year) + "-12-31" < retired[tid][1]}
    return ratings, history, snapshots, seeds, last

def compute_team_names(matches, teams_meta=None):
    """Display names come from teams_meta.csv, joined only by stable team_id.
    Match workbook name columns are intentionally not authoritative.
    """
    names = {}
    if teams_meta is not None and not teams_meta.empty and {"team_id", "team_name"}.issubset(teams_meta.columns):
        for _, row in teams_meta.iterrows():
            tid = str(row.get("team_id", "")).strip()
            name = _norm_name(str(row.get("team_name", "")))
            if tid and name:
                names[tid] = name
    # Fallback only for IDs not yet present in metadata; never overwrite metadata names.
    for col_id, col_name in (("home_team_id", "home_team_name"), ("away_team_id", "away_team_name")):
        if col_id in matches.columns:
            for _, row in matches[[col_id] + ([col_name] if col_name in matches.columns else [])].drop_duplicates().iterrows():
                tid = str(row[col_id]).strip()
                if tid and tid not in names:
                    names[tid] = _norm_name(str(row.get(col_name, tid))) if col_name in row else tid
    return names

def seasons_sorted(vals):
    try: return [str(i) for i in sorted(set(int(v) for v in vals if str(v).strip()!=""))]
    except: return sorted(set(str(v) for v in vals if str(v).strip()!=""))

def compute_league_elos_by_season(matches, history=None):
    """Optionally capture post-match Elo from the exact same rating calculation."""
    for c in ["date_utc","league_id","home_team_id","away_team_id","home_score","away_score","season"]:
        if c not in matches.columns: raise ValueError(f"Missing {c}")
    matches = matches.copy()
    matches["parsed_date"] = matches["date_utc"].apply(parse_local_date)
    matches["is_neutral"] = matches.get("is_neutral", False).apply(to_bool)
    matches["is_grand_final"] = matches.get("is_grand_final", False).apply(to_bool)
    for c in ["home_score","away_score"]:
        matches[c] = pd.to_numeric(matches[c], errors="coerce").fillna(0).astype(int)

    out = []
    for league, dfL in matches.groupby("league_id"):
        season_order = seasons_sorted(dfL["season"].unique())
        last_ratings, last_mean = None, ELO_CENTER
        for s in season_order:
            dfs = dfL[dfL["season"].astype(str)==s].sort_values("parsed_date")
            teams = pd.unique(dfs[["home_team_id","away_team_id"]].values.ravel())
            ratings = {t:(last_mean if last_ratings else ELO_CENTER) for t in teams}
            if PRESEASON_BLEND and last_ratings:
                for t in teams:
                    ratings[t] = BLEND_WEIGHT*last_ratings.get(t,last_mean)+(1-BLEND_WEIGHT)*last_mean
            for _, r in dfs.iterrows():
                h,a = r["home_team_id"], r["away_team_id"]
                hs,as_ = int(r["home_score"]), int(r["away_score"])
                stage = stage_from_row(r); neutral = bool(r["is_neutral"])
                newH, newA = update_match(ratings.get(h,ELO_CENTER), ratings.get(a,ELO_CENTER), hs, as_, stage, neutral, r.get("level", "D1"), r.get("competition_id", ""))
                ratings[h], ratings[a] = newH, newA
                if history is not None:
                    for tid, value in ((h, newH), (a, newA)):
                        history.setdefault(tid, []).append({"date": r["parsed_date"].isoformat(), "elo": float(value), "pool": league, "match_id": r["match_id"]})

            last_ratings = ratings.copy()
            last_mean = float(np.mean(list(ratings.values()))) if ratings else ELO_CENTER

        for t, r in last_ratings.items():
            subset = dfL[(dfL["home_team_id"]==t) | (dfL["away_team_id"]==t)]
            city = subset["city"].dropna().map(_norm_name)
            country = subset["country"].dropna().map(_norm_name)
            city_val = city.mode().iat[0] if not city.empty else ""
            country_val = country.mode().iat[0] if not country.empty else ""
            out.append({"league_id": league, "team_id": t, "league_rating": r, "city": city_val, "country": country_val})
    return pd.DataFrame(out)

def build_global_table(league_df, base_dir):
    stats = league_df.groupby("league_id")["league_rating"].agg(["mean","std"]).reset_index()
    stats.rename(columns={"mean":"league_mean","std":"league_sd"}, inplace=True)
    df = league_df.merge(stats, on="league_id", how="left")
    df["league_sd"] = df["league_sd"].fillna(0).clip(lower=SD_FLOOR)
    lsi_map = load_league_strengths(df["league_id"].unique(), base_dir)
    df["LSI"] = df["league_id"].map(lsi_map).fillna(0.0)
    df["z"] = (df["league_rating"] - df["league_mean"]) / df["league_sd"]
    df["global_rating"] = 1500.0 + df["LSI"] + df["z"] * SIGMA_GLOBAL
    df = df.sort_values("global_rating", ascending=False).reset_index(drop=True)
    df["rank"] = np.arange(1, len(df) + 1)
    return df

# ----------------------- SEASON STATS (P/W/D/L + last-5) -----------------------
def _result_for(team_side: str, hs: int, as_: int) -> str:
    if hs == as_: return "D"
    if (team_side == "home" and hs > as_) or (team_side == "away" and as_ > hs): return "W"
    return "L"

def compute_latest_season_stats(matches: pd.DataFrame) -> pd.DataFrame:
    """Latest-season P/W/D/L and form per stable team_id, independent of display labels/location."""
    df = matches.copy()
    df["parsed_date"] = df["date_utc"].apply(parse_local_date)
    for c in ["home_score", "away_score"]:
        df[c] = pd.to_numeric(df[c], errors="coerce").fillna(0).astype(int)
    rows = []
    all_ids = pd.unique(pd.concat([df["home_team_id"], df["away_team_id"]], ignore_index=True))
    for tid in all_ids:
        subset = df[(df["home_team_id"] == tid) | (df["away_team_id"] == tid)].copy()
        seasons = seasons_sorted(subset["season"].unique()) if "season" in subset.columns else []
        if seasons:
            subset = subset[subset["season"].astype(str) == seasons[-1]]
        subset = subset.sort_values("parsed_date")
        seq = []
        for _, r in subset.iterrows():
            hs, as_ = int(r["home_score"]), int(r["away_score"])
            side = "home" if r["home_team_id"] == tid else "away"
            seq.append(_result_for(side, hs, as_))
        P = len(seq); W = seq.count("W"); D = seq.count("D"); L = seq.count("L")
        rows.append({"team_id": tid, "P": P, "W": W, "D": D, "L": L, "form": "".join(seq[-5:])})
    return pd.DataFrame(rows)

def form_boxes(form_str: str) -> str:
    if not form_str:
        return "".join(
            "<span style='display:inline-block;width:14px;height:14px;background:#e5e7eb;border-radius:3px;margin:0 2px'></span>"
            for _ in range(5)
        )
    colors = {"W":"#16a34a", "L":"#dc2626", "D":"#6b7280"}
    seq = list(str(form_str)[-5:])
    pads = 5 - len(seq)
    html = []
    for _ in range(pads):
        html.append("<span style='display:inline-block;width:14px;height:14px;background:#e5e7eb;border-radius:3px;margin:0 2px'></span>")
    for ch in seq:
        c = colors.get(ch, "#e5e7eb")
        html.append(f"<span title='{ch}' style='display:inline-block;width:14px;height:14px;background:{c};border-radius:3px;margin:0 2px'></span>")
    return "".join(html)

# ----------------------- MERGE NAMES/LOGOS/COLOURS -----------------------
def add_team_fields(df, name_map, teams_meta):
    """Attach authoritative club metadata by team_id; do not join on names or location.
    league_id on this intermediate frame remains the match competition for Elo strength.
    team_league_id is the metadata-controlled competition label used for display.
    """
    out = df.copy()
    out["team_name"] = out["team_id"].map(name_map).fillna(out["team_id"]).map(_norm_name)
    for col in ["logo", "primary_color", "text_color", "city", "country", "stadium", "website", "instagram", "facebook", "x", "youtube"]:
        out[col] = ""
    out["team_league_id"] = out.get("league_id", "")
    if not teams_meta.empty and "team_id" in teams_meta.columns:
        meta = teams_meta.copy()
        meta["team_id"] = meta["team_id"].astype(str).str.strip()
        meta = meta.drop_duplicates(subset=["team_id"], keep="last").set_index("team_id")
        for col in ["team_name", "logo", "primary_color", "text_color", "city", "country", "stadium", "website", "instagram", "facebook", "x", "youtube"]:
            if col in meta.columns:
                mapped = out["team_id"].map(meta[col]).fillna("").astype(str).map(_norm_name)
                if col == "team_name":
                    out["team_name"] = mapped.where(mapped.ne(""), out["team_id"].astype(str))
                else:
                    out[col] = mapped
        if "league_id" in meta.columns:
            mapped_league = out["team_id"].map(meta["league_id"]).fillna("").astype(str).map(_norm_name)
            out["team_league_id"] = mapped_league.where(mapped_league.ne(""), out["team_league_id"])
    return out

# ----------------------- SINGLE PUBLISH ENTRYPOINT -----------------------
def run_pipeline(base_dir):
    """Compatibility entrypoint; never regenerate the retired static HTML site."""
    import subprocess, sys
    from pathlib import Path
    root = Path(base_dir).resolve()
    subprocess.run([sys.executable, str(root / "publish_wcr.py")], cwd=root, check=True)
    return str(root / "index.html")

if __name__ == "__main__":
    run_pipeline(os.path.dirname(os.path.abspath(__file__)))
