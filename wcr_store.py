"""Shared WCR match storage and publication. Competition policies remain explicit."""
from pathlib import Path
from collections import defaultdict
import csv, json, math
import pandas as pd

def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))

def write_json(path,obj):
    Path(path).write_text(json.dumps(obj,ensure_ascii=False,allow_nan=False,separators=(",",":"))+"\n",encoding="utf-8")

def read_csv(path):
    with open(path,encoding="utf-8-sig",newline="") as handle:
        return [{k:(v or "").strip() for k,v in row.items()} for row in csv.DictReader(handle)]

def database(root):
    table=read_json(Path(root)/"data/matches.json")
    assert table["format"]=="wcr-columnar-v1" and table["schema_version"]==1
    rows=[{} for _ in range(table["count"])]
    for name,column in table["columns"].items():
        values=column["values"]
        indices=column.get("indices",range(len(rows)))
        assert len(indices)==len(values)
        previous=-1
        for i,value in zip(indices,values):
            assert type(i) is int and previous<i<len(rows)
            previous=i
            if "dictionary" in column and value is not None:
                assert type(value) is int and 0<=value<len(column["dictionary"])
                value=column["dictionary"][value]
            rows[i][name]=value
    ids=set()
    for m in rows:
        assert m["match_id"] and m["match_id"] not in ids
        ids.add(m["match_id"])
        assert m["rugby_category"] in ("club","collegiate","professional")
        assert type(m["rating_eligible"]) is bool and m["match_status"] and m["competition_id"]
        if m["rating_eligible"]:
            assert m["home_team_id"] and m["away_team_id"] and m["home_team_id"]!=m["away_team_id"]
            assert all(type(m[k]) is int and m[k]>=0 for k in ("home_score","away_score"))
            assert pd.notna(pd.to_datetime(m["date_utc"],format="%Y-%m-%d",errors="coerce"))
        if m.get("attendance") is not None:
            assert type(m["attendance"]) is int and m["attendance"]>=0
    return rows,table.get("context",{})

CLUB_COLUMNS=["match_id","date_utc","season","league_id","level","home_team_id","home_team_name","away_team_id","away_team_name","venue_name","city","country","home_score","away_score","is_neutral","is_grand_final","forfeit","match_type"]

def club_rating_frame(root):
    rows,_=database(root)
    # Preserve original import order and club pool policy. Source values are evidence,
    # not overrides of subsequent canonical corrections.
    return pd.DataFrame([{k:str(m.get(k,"") if m.get(k) is not None else "") for k in CLUB_COLUMNS}
                         for m in rows if m["rating_eligible"] and m["rugby_category"]!="professional"],columns=CLUB_COLUMNS)

def previous_club_teams(root):
    root=Path(root)
    summary=read_json(root/"data/summary.json")
    history=read_json(root/"data/ranking-history.json")["by_team"]
    return {t["team_id"]:{**t,**history.get(t["team_id"],{})} for t in summary["teams"] if t["rugby_category"]!="professional"}

def family(cid):
    return "super-rugby-pacific" if cid=="super-rugby" or cid.startswith("super-rugby-") else cid

def professional_rankings(rows,context,metadata,root):
    # Common Elo math; existing pool, playoff, season and eligibility policies.
    import rugby_rankings as e
    catalog=context["professional_catalog"]
    fields="team_id competition_id logo city state country stadium website instagram facebook x youtube street_address suburb postcode latitude longitude location_source location_verified geographic_union local_area_union regional_pro_team club_type governing_body institution nickname parent_team_id team_role primary_color text_color status venue_source".split()
    pro=[{**{k:t.get(k,"") for k in fields},"name":t["team_name"],"rank":None} for t in metadata["teams"] if t["rugby_category"]=="professional"]
    known={t["team_id"] for t in pro}
    assert len(known)==len(pro) and {t["team_id"] for t in catalog["teams"]}<=known
    assert all(t["name"] and t["status"] in ("recorded","active","historical") for t in pro)
    comps=[dict(c) for c in catalog["competitions"]]
    compmeta={c["competition_id"]:c for c in metadata["competitions"] if c["rugby_category"]=="professional"}
    assert set(compmeta)<={c["competition_id"] for c in comps}
    for c in comps:
        m=compmeta.get(c["competition_id"])
        if m:
            if c["competition_id"]!="super-rugby-pacific":
                c["name"]=m.get("name") or c["name"]
                c["region"]=m.get("region") or c["region"]
            c["logo"]=m.get("logo","")
    compids={c["competition_id"] for c in comps}
    assert all(t["competition_id"] in compids for t in pro)
    matches=[m for m in rows if m["rugby_category"]=="professional" and m["rating_eligible"]]
    assert all(m["home_team_id"] in known and m["away_team_id"] in known and m["competition_id"] in compids and m.get("source_url") for m in matches)
    season=lambda m:str(m.get("season") or m["date_utc"][:4])
    eligible={t["team_id"] for t in pro if t["status"]!="historical"}
    pools=defaultdict(lambda:defaultdict(list)); records=defaultdict(lambda:defaultdict(list))
    histories=defaultdict(list); snapshots=defaultdict(dict)
    strengths=e.load_league_strengths([family(m["competition_id"]) for m in matches],str(root))
    for m in sorted(matches,key=lambda m:(m["date_utc"],m["match_id"])):
        cid,s=family(m["competition_id"]),season(m)
        pools[cid][s].append(m)
        for tid,a,b in ((m["home_team_id"],m["home_score"],m["away_score"]),(m["away_team_id"],m["away_score"],m["home_score"])):
            records[tid][s].append("W" if a>b else "L" if a<b else "D")
    def standardize(ratings,cid):
        values=list(ratings.values());avg=sum(values)/len(values)
        sd=max(e.SD_FLOOR,math.sqrt(sum((v-avg)**2 for v in values)/(len(values)-1)) if len(values)>1 else 0)
        return [{"team_id":tid,"global_rating":e.ELO_CENTER+strengths.get(cid,0)+(elo-avg)/sd*e.SIGMA_GLOBAL} for tid,elo in ratings.items()]
    current=[]
    for cid,seasons in pools.items():
        previous=None
        for s,ms in sorted(seasons.items()):
            ids=dict.fromkeys(t for m in ms for t in (m["home_team_id"],m["away_team_id"]))
            avg=sum(previous.values())/len(previous) if previous else e.ELO_CENTER
            r={t:e.BLEND_WEIGHT*previous.get(t,avg)+(1-e.BLEND_WEIGHT)*avg if previous else e.ELO_CENTER for t in ids}
            for m in ms:
                h,a=m["home_team_id"],m["away_team_id"]
                stage="final" if m.get("is_grand_final") is True else "playoff" if m.get("stage")=="playoff" else "regular"
                r[h],r[a]=e.update_match(r[h],r[a],m["home_score"],m["away_score"],stage,m.get("is_neutral",m.get("neutral_venue")) is True,"D1")
                for t in (h,a):
                    histories[t].append({"date":m["date_utc"],"elo":r[t],"competition_id":cid})
            snapshots[int(ms[-1]["date_utc"][:4])][cid]=standardize(r,cid)
            previous=r
        if previous:current.extend(standardize(previous,cid))
    def unique_rank(entries):
        best={}
        for r in entries:
            t=r["team_id"]
            if t not in best or best[t]["global_rating"]<r["global_rating"]:best[t]=r
        return [{**r,"rank":i} for i,r in enumerate(sorted(best.values(),key=lambda r:(-r["global_rating"],r["team_id"])),1)]
    ranks={r["team_id"]:r for r in unique_rank(r for r in current if r["team_id"] in eligible)}
    rank_history=defaultdict(list)
    for year,groups in sorted(snapshots.items()):
        for r in unique_rank(r for group in groups.values() for r in group):
            rank_history[r["team_id"]].append({"year":year,"rank":r["rank"]})
    for t in pro:
        tid=t["team_id"];r=ranks.get(tid,{});rec=records.get(tid,{})
        seq=rec[max(rec)] if rec else []
        t.update(rank=r.get("rank"),global_rating=r.get("global_rating"),played=len(seq),won=seq.count("W"),drawn=seq.count("D"),lost=seq.count("L"),form="".join(seq[-5:]),
            history=sorted((h for h in histories[tid] if h["competition_id"]==family(t["competition_id"])),key=lambda h:h["date"]),rank_history=rank_history[tid])
    coverage={};membership={}
    for m in sorted(matches,key=lambda m:(m["date_utc"],m["match_id"]),reverse=True):
        cid,s=family(m["competition_id"]),season(m)
        c=coverage.setdefault(cid,{"matches":0,"seasons":{},"teams":[]})
        ss=c["seasons"].setdefault(s,{"matches":0,"teams":[]})
        c["matches"]+=1;ss["matches"]+=1
        for tid in (m["home_team_id"],m["away_team_id"]):
            if tid not in c["teams"]:c["teams"].append(tid)
            if tid not in ss["teams"]:ss["teams"].append(tid)
            if cid not in membership.setdefault(tid,[]):membership[tid].append(cid)
    return pro,{"schema_version":1,"ranking_status":"published","ranking_method":"provisional: tiered competition offsets; supplied results","competitions":comps,"coverage":coverage,"membership":membership,"match_count":len(matches)}

def publish(root,club_teams):
    root=Path(root);rows,context=database(root)
    metadata={"teams":read_csv(root/"teams_meta.csv"),"competitions":read_csv(root/"competitions_meta.csv"),"memberships":read_csv(root/"team_competitions.csv")}
    team_categories={t["team_id"]:t["rugby_category"] for t in metadata["teams"]}
    assert len(team_categories)==len(metadata["teams"])
    for t in club_teams:t["rugby_category"]=team_categories[t["team_id"]]
    pro,professional=professional_rankings(rows,context,metadata,root)
    all_teams=club_teams+[{**t,"rugby_category":"professional"} for t in pro]
    assert len({t["team_id"] for t in all_teams})==len(all_teams)
    histories={};summary_teams=[]
    for t in all_teams:
        histories[t["team_id"]]={k:t.get(k,[]) for k in ("history","rank_history")}
        summary_teams.append({k:v for k,v in t.items() if k not in ("history","rank_history","recent_matches","matches")})
    counts={k:sum(m["rugby_category"]==k and m["rating_eligible"] for m in rows) for k in ("club","collegiate","professional")}
    write_json(root/"data/summary.json",{"schema_version":1,"teams":summary_teams,"metadata":metadata,"professional":professional,"match_counts":counts,"record_count":len(rows)})
    write_json(root/"data/ranking-history.json",{"schema_version":1,"by_team":histories})
    print("WCR match counts:",counts,"total records:",len(rows))
