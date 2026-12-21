"""Canonical competition/season JSON -> disposable SQLite -> legacy site export."""
from pathlib import Path
import usa_club_identity
from collections import defaultdict
from datetime import date
import argparse, csv, hashlib, json, re, sqlite3, tempfile, os

def read(p): return json.loads(Path(p).read_text(encoding="utf-8"))
def dumps(x): return json.dumps(x,ensure_ascii=False,allow_nan=False,separators=(",",":"))
def write(p,x):
    p=Path(p); p.parent.mkdir(parents=True,exist_ok=True)
    tmp=p.with_name(p.name+".tmp"); tmp.write_text(dumps(x)+"\n",encoding="utf-8"); tmp.replace(p)
def csvrows(p):
    with open(p,encoding="utf-8-sig",newline="") as f:
        return [{k:(v or "").strip() for k,v in r.items()} for r in csv.DictReader(f)]
def require(condition,message):
    if not condition: raise ValueError(message)
def unpack(t):
    require(t["schema_version"]==1 and t["format"]=="wcr-columnar-v1","Invalid compatibility format")
    rows=[{} for _ in range(t["count"])]
    for k,c in t["columns"].items():
        idx=c.get("indices",range(len(rows))); vals=c["values"]
        require(len(idx)==len(vals),"Column length "+k)
        prev=-1
        for i,v in zip(idx,vals):
            require(type(i) is int and prev<i<len(rows),"Column index "+k); prev=i
            if "dictionary" in c and v is not None:
                require(type(v) is int and 0<=v<len(c["dictionary"]),"Dictionary index "+k)
                v=c["dictionary"][v]
            rows[i][k]=v
    return rows
def pack(rows,context):
    cols={}
    for i,r in enumerate(rows):
        for k,v in r.items():
            c=cols.setdefault(k,{"indices":[],"values":[]}); c["indices"].append(i); c["values"].append(v)
    for c in cols.values():
        vals=c["values"]; strings=[v for v in vals if v is not None]
        if strings and all(isinstance(v,str) for v in strings):
            d=list(dict.fromkeys(strings)); lookup={v:i for i,v in enumerate(d)}
            enc=[None if v is None else lookup[v] for v in vals]
            if len(dumps(d))+len(dumps(enc))+20<len(dumps(vals)): c.update(values=enc,dictionary=d)
        if len(c["indices"])==len(rows): del c["indices"]
    return {"schema_version":1,"format":"wcr-columnar-v1","count":len(rows),"columns":cols,"context":context}
def location(r):
    cid=r["competition_id"]; season=str(r["season"])
    require(re.fullmatch(r"[a-z0-9-]+",cid) and re.fullmatch(r"\d{4}(?:[/-]\d{2,4})?",season),"Invalid competition or season")
    return cid,season.replace("/","-")+".json"
def validate(rows):
    ids=set()
    for r in rows:
        mid=r["match_id"]; require(isinstance(mid,str) and mid.strip() and mid not in ids,"Duplicate or empty match ID "+str(mid)); ids.add(mid)
        location(r)
        require(r["rugby_category"] in ("club","collegiate","professional") and type(r["rating_eligible"]) is bool and r["match_status"],"Invalid match identity "+mid)
        if r["rating_eligible"]:
            require(r["match_status"] in ("played","scored-forfeit"),"Ineligible status "+mid)
            require(r["home_team_id"] and r["away_team_id"] and r["home_team_id"]!=r["away_team_id"],"Invalid teams "+mid)
            require(all(type(r[k]) is int and r[k]>=0 for k in ("home_score","away_score")),"Invalid scores "+mid)
            require(date.fromisoformat(r["date_utc"]).isoformat()==r["date_utc"],"Invalid date "+mid)
            if r["rugby_category"]=="professional": require(r.get("source_url"),"Missing professional source "+mid)
        if r.get("attendance") is not None: require(type(r["attendance"]) is int and r["attendance"]>=0,"Invalid attendance "+mid)
    return rows
def source_paths(root):
    return sorted((root/"data/matches").glob("*/*.json"))
def load_sources(root):
    root=Path(root); paths=source_paths(root); require(paths,"No canonical season JSON files")
    rows=[]
    for p in paths:
        group=read(p); require(isinstance(group,list),"Expected array: "+str(p))
        for r in group:
            require(location(r)==(p.parent.name,p.name),"Wrong season file: "+str(p)); rows.append(r)
    validate(rows)
    order=read(root/"data/match-order.json"); require(isinstance(order,list) and len(order)==len(set(order)),"Invalid legacy order")
    old={mid:i for i,mid in enumerate(order)}
    # Existing row order is intentional: tie order in the club rating engine matters.
    # New IDs retain deterministic path/record order; deleted IDs in the legacy list are harmless.
    rows.sort(key=lambda r:old.get(r["match_id"],len(old)))
    return rows,read(root/"data/match-context.json")
def migrate(root):
    root=Path(root); require(not source_paths(root) and not (root/"data/match-context.json").exists(),"Already migrated; never overwrite canonical shards")
    t=read(root/"data/matches.json"); rows=validate(unpack(t)); groups=defaultdict(list)
    for r in rows: groups[location(r)].append(r)
    for (cid,filename),rs in groups.items():
        p=root/"data/matches"/cid/filename; p.parent.mkdir(parents=True,exist_ok=True)
        p.write_text("[\n"+",\n".join("  "+dumps(r) for r in rs)+"\n]\n",encoding="utf-8")
    write(root/"data/match-order.json",[r["match_id"] for r in rows])
    write(root/"data/match-context.json",t["context"])
    require(load_sources(root)==(rows,t["context"]),"Migration changed match facts, order or context")
    print("Migrated",len(rows),"records to",len(groups),"season files")
SCHEMA="""
CREATE TABLE context (key TEXT PRIMARY KEY, payload TEXT NOT NULL);
CREATE TABLE competition_families (family_id TEXT PRIMARY KEY);
CREATE TABLE competitions (competition_id TEXT PRIMARY KEY, family_id TEXT NOT NULL REFERENCES competition_families, payload TEXT NOT NULL);
CREATE TABLE teams (team_id TEXT PRIMARY KEY, payload TEXT NOT NULL);
CREATE TABLE team_aliases (team_id TEXT REFERENCES teams, alias TEXT NOT NULL, basis TEXT NOT NULL, PRIMARY KEY(team_id,alias,basis));
CREATE TABLE seasons (competition_id TEXT REFERENCES competitions, season TEXT, PRIMARY KEY(competition_id,season));
CREATE TABLE venues (venue_id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL, country TEXT NOT NULL, UNIQUE(name,city,country));
CREATE TABLE sources (source_id INTEGER PRIMARY KEY, name TEXT NOT NULL, url TEXT NOT NULL, UNIQUE(name,url));
CREATE TABLE matches (
 match_id TEXT PRIMARY KEY, ordinal INTEGER NOT NULL UNIQUE, competition_id TEXT NOT NULL, season TEXT NOT NULL,
 date_utc TEXT, rugby_category TEXT NOT NULL CHECK(rugby_category IN ('club','collegiate','professional')),
 home_team_id TEXT REFERENCES teams, away_team_id TEXT REFERENCES teams, home_score INTEGER, away_score INTEGER,
 rating_eligible INTEGER NOT NULL CHECK(rating_eligible IN (0,1)), match_status TEXT NOT NULL, stage TEXT,
 is_grand_final INTEGER, venue_id INTEGER REFERENCES venues, source_id INTEGER REFERENCES sources, payload TEXT NOT NULL,
 FOREIGN KEY(competition_id,season) REFERENCES seasons,
 CHECK(rating_eligible=0 OR (home_team_id IS NOT NULL AND away_team_id IS NOT NULL AND home_team_id<>away_team_id AND home_score IS NOT NULL AND away_score IS NOT NULL AND typeof(home_score)='integer' AND typeof(away_score)='integer' AND home_score>=0 AND away_score>=0 AND date_utc IS NOT NULL AND match_status IN ('played','scored-forfeit')))
);
CREATE INDEX matches_comp_season_date ON matches(competition_id,season,date_utc);
CREATE INDEX matches_home_date ON matches(home_team_id,date_utc);
CREATE INDEX matches_away_date ON matches(away_team_id,date_utc);
CREATE INDEX matches_category_eligible ON matches(rugby_category,rating_eligible);
CREATE TABLE match_competitions (match_id TEXT REFERENCES matches, association_index INTEGER, competition_id TEXT REFERENCES competitions, payload TEXT NOT NULL, PRIMARY KEY(match_id,association_index));
CREATE TABLE team_competitions (team_id TEXT REFERENCES teams, competition_id TEXT, season TEXT, basis TEXT, payload TEXT NOT NULL, PRIMARY KEY(team_id,competition_id,season,basis), FOREIGN KEY(competition_id,season) REFERENCES seasons);
CREATE TABLE elo_history (team_id TEXT REFERENCES teams, ordinal INTEGER, date TEXT, elo REAL, competition_id TEXT, payload TEXT NOT NULL, PRIMARY KEY(team_id,ordinal));
CREATE TABLE ranking_snapshots (team_id TEXT REFERENCES teams, ordinal INTEGER, year INTEGER, rank INTEGER, payload TEXT NOT NULL, PRIMARY KEY(team_id,ordinal));
CREATE INDEX snapshots_year_rank ON ranking_snapshots(year,rank);
CREATE VIEW championships AS SELECT match_id,competition_id,season,date_utc, CASE WHEN home_score>away_score THEN home_team_id WHEN away_score>home_score THEN away_team_id END AS final_winner_team_id FROM matches WHERE is_grand_final=1 AND rating_eligible=1;
"""
_cache={}
def fingerprint(root):
    paths=source_paths(root)+[root/usa_club_identity.PATH,root/"data/match-context.json",root/"data/match-order.json",root/"teams_meta.csv",root/"competitions_meta.csv",root/"team_competitions.csv"]
    h=hashlib.sha256()
    for p in paths: h.update(str(p.relative_to(root)).encode()); h.update(b"\0"); h.update(p.read_bytes()); h.update(b"\0")
    return h.hexdigest()
def build(root,export=True):
    root=Path(root).resolve(); rows,context=load_sources(root)
    teams=csvrows(root/"teams_meta.csv"); comps=csvrows(root/"competitions_meta.csv"); members=csvrows(root/"team_competitions.csv")
    catalog=context["professional_catalog"]; cm={c["competition_id"]:c for c in comps}
    require(len(cm)==len(comps),"Duplicate competition metadata")
    for c in catalog["competitions"]: cm[c["competition_id"]]={**cm.get(c["competition_id"],{}),**c}
    tm={t["team_id"]:t for t in teams}; require(len(tm)==len(teams),"Duplicate team metadata")
    usa_club_identity.Registry(root).validate(rows, tm, cm, members)
    target=root/"data/wcr.sqlite"
    fd,tmp=tempfile.mkstemp(prefix="wcr-",suffix=".sqlite",dir=target.parent); os.close(fd)
    try:
        with sqlite3.connect(tmp) as db:
            db.execute("PRAGMA foreign_keys=ON"); db.executescript(SCHEMA)
            db.executemany("INSERT INTO context VALUES (?,?)",[(k,dumps(v)) for k,v in context.items()])
            families={cid:("super-rugby-pacific" if cid=="super-rugby" or cid.startswith("super-rugby-") else c.get("family_id") or cid) for cid,c in cm.items()}
            db.executemany("INSERT INTO competition_families VALUES (?)",[(f,) for f in sorted(set(families.values()))])
            db.executemany("INSERT INTO competitions VALUES (?,?,?)",[(cid,families[cid],dumps(c)) for cid,c in cm.items()])
            db.executemany("INSERT INTO teams VALUES (?,?)",[(tid,dumps(t)) for tid,t in tm.items()])
            def team(raw):
                if not raw: return None
                if raw in tm: return raw
                # Explicit legacy casing alias; preserve original spelling in match payload.
                if raw=="queanbeyan_Prem" and "queanbeyan_prem" in tm:
                    db.execute("INSERT OR IGNORE INTO team_aliases VALUES (?,?,?)",("queanbeyan_prem",raw,"legacy team ID casing"))
                    return "queanbeyan_prem"
                raise ValueError("Unknown team ID "+raw)
            def season(cid,s):
                require(cid in cm,"Unknown competition "+cid)
                db.execute("INSERT OR IGNORE INTO seasons VALUES (?,?)",(cid,s))
            def membership(t,c,s,basis,payload):
                if t:
                    season(c,s); db.execute("INSERT OR IGNORE INTO team_competitions VALUES (?,?,?,?,?)",(t,c,s,basis,dumps(payload)))
            def lookup(table,idcol,keys,vals):
                db.execute("INSERT OR IGNORE INTO "+table+" ("+",".join(keys)+") VALUES ("+",".join("?" for _ in keys)+")",vals)
                return db.execute("SELECT "+idcol+" FROM "+table+" WHERE "+" AND ".join(k+"=?" for k in keys),vals).fetchone()[0]
            for m in members:
                tid, cid = team(m["team_id"]), m["competition_id"]
                require(tm[tid]["rugby_category"] == cm[cid]["rugby_category"], "Cross-ladder membership: "+tid+" / "+cid)
                membership(tid,cid,str(m["season"]),"metadata",m)
            for i,r in enumerate(rows):
                cid=r["competition_id"]; s=str(r["season"]); season(cid,s)
                h,a=team(r.get("home_team_id")),team(r.get("away_team_id"))
                if r["rating_eligible"]:
                    category = r["rugby_category"]
                    require(tm[h]["rugby_category"] == tm[a]["rugby_category"] == category
                            and cm[cid].get("rugby_category", "professional") == category,
                            "Cross-ladder or misclassified eligible match: "+r["match_id"])
                for side,t in (("home",h),("away",a)):
                    label=r.get(side+"_team_source") or r.get(side+"_team_name")
                    if t and label: db.execute("INSERT OR IGNORE INTO team_aliases VALUES (?,?,?)",(t,label,"match source label"))
                    if r["rating_eligible"]: membership(t,cid,s,"match",{})
                v=r.get("venue_name"); vid=lookup("venues","venue_id",("name","city","country"),(v,r.get("venue_city") or r.get("city") or "",r.get("venue_country") or r.get("country") or "")) if v else None
                src=r.get("source") or ""; url=r.get("source_url") or ""
                sid=lookup("sources","source_id",("name","url"),(src,url)) if src or url else None
                gf=r.get("is_grand_final")
                db.execute("INSERT INTO matches VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",(r["match_id"],i,cid,s,r.get("date_utc"),r["rugby_category"],h,a,r.get("home_score"),r.get("away_score"),int(r["rating_eligible"]),r["match_status"],r.get("stage"),None if gf is None else int(gf),vid,sid,dumps(r)))
                for k,assoc in enumerate(r.get("competition_associations") or []):
                    ac=assoc["competition_id"]; season(ac,s)
                    db.execute("INSERT INTO match_competitions VALUES (?,?,?,?)",(r["match_id"],k,ac,dumps(assoc)))
                    if r["rating_eligible"]:
                        membership(h,ac,s,"association",{}); membership(a,ac,s,"association",{})
            require(db.execute("PRAGMA foreign_key_check").fetchone() is None,"SQLite foreign-key error")
            require(db.execute("PRAGMA integrity_check").fetchone()[0]=="ok","SQLite integrity error")
            reread=[json.loads(r[0]) for r in db.execute("SELECT payload FROM matches ORDER BY ordinal")]
            require(reread==rows,"SQLite lost source fields or order")
        db.close(); os.replace(tmp,target)
    finally:
        if os.path.exists(tmp): os.unlink(tmp)
    _cache[str(root)]=fingerprint(root)
    if export:
        packed=pack(reread,context); require(unpack(packed)==rows,"Compatibility export lost records")
        write(root/"data/matches.json",packed)
    print("SQLite validated:",len(rows),"records")
def database(root):
    root=Path(root).resolve(); target=root/"data/wcr.sqlite"
    if not target.exists() or _cache.get(str(root))!=fingerprint(root): build(root,export=False)
    with sqlite3.connect(target) as db:
        return ([json.loads(v) for (v,) in db.execute("SELECT payload FROM matches ORDER BY ordinal")],{k:json.loads(v) for k,v in db.execute("SELECT key,payload FROM context")})
def publish_rankings(root):
    root=Path(root); database(root); hist=read(root/"data/ranking-history.json")["by_team"]
    with sqlite3.connect(root/"data/wcr.sqlite") as db:
        db.execute("PRAGMA foreign_keys=ON"); db.execute("DELETE FROM elo_history"); db.execute("DELETE FROM ranking_snapshots")
        for tid,h in hist.items():
            for i,r in enumerate(h.get("history",[])):
                db.execute("INSERT INTO elo_history VALUES (?,?,?,?,?,?)",(tid,i,r.get("date"),r.get("elo"),r.get("competition_id"),dumps(r)))
            for i,r in enumerate(h.get("rank_history",[])):
                db.execute("INSERT INTO ranking_snapshots VALUES (?,?,?,?,?)",(tid,i,r.get("year"),r.get("rank"),dumps(r)))
        require(db.execute("PRAGMA foreign_key_check").fetchone() is None,"Ranking foreign-key error")
# Generated category feeds are website read models, never editable match sources.
BROWSER_FEEDS={"club":"club.json","collegiate":"collegiate.json","club_collegiate":"club-collegiate.json","professional":"professional.json"}
def browser_archives(rows,context):
    out={}
    for year,meta in context.get("season_archives",{}).items():
        out[year]={k:v for k,v in meta.items() if k!="fields_present"}
        for field in meta["fields_present"]:
            out[year][field]=[] if field in ("defaults","cancelled") else {}
    for r in rows:
        for year,fields in (r.get("source_season_fields") or {}).items():
            for field,value in fields.items(): out[year][field][r["match_id"]]=value
        if r.get("season_archive_role"):
            out[str(r["season_archive_year"])][r["season_archive_role"]].append(r["season_archive_record"])
    return out
def browser_views(rows,context):
    archives=browser_archives(rows,context)
    for category,filename in BROWSER_FEEDS.items():
        categories = ("club", "collegiate") if category == "club_collegiate" else (category,)
        selected=[r for r in rows if r["rugby_category"] in categories]
        payload={**pack(selected,{}),"season_archives":archives}
        revision=hashlib.sha256(dumps(payload).encode("utf-8")).hexdigest()
        payload["revision"]=revision
        yield category,filename,payload,{"revision":revision,"count":len(selected),"eligible_count":sum(r["rating_eligible"] for r in selected)}
def publish_browser_views(root):
    root=Path(root); rows,context=database(root)
    summary=read(root/"data/summary.json"); manifest={}
    for category,filename,payload,info in browser_views(rows,context):
        write(root/"data/browser-matches"/filename,payload); manifest[category]=info
    summary["match_views"]=manifest
    write(root/"data/summary.json",summary)
def verify_browser_views(root,rows,context,summary):
    manifest={}
    for category,filename,payload,info in browser_views(rows,context):
        require(read(root/"data/browser-matches"/filename)==payload,"Stale category feed "+category)
        manifest[category]=info
    require(summary.get("match_views")==manifest,"Stale browser feed manifest")
def verify(root):
    root=Path(root); rows,ctx=load_sources(root); table=read(root/"data/matches.json")
    require(unpack(table)==rows and table["context"]==ctx,"Generated compatibility export differs from sources")
    summary=read(root/"data/summary.json"); hist=read(root/"data/ranking-history.json")["by_team"]
    require(summary["record_count"]==len(rows),"Stale summary")
    verify_browser_views(root,rows,ctx,summary)
    with sqlite3.connect(root/"data/wcr.sqlite") as db:
        require(db.execute("PRAGMA integrity_check").fetchone()[0]=="ok","SQLite integrity")
        require(db.execute("PRAGMA foreign_key_check").fetchone() is None,"SQLite foreign keys")
        require([json.loads(v) for (v,) in db.execute("SELECT payload FROM matches ORDER BY ordinal")]==rows,"SQLite data mismatch")
        for cat,n in summary["match_counts"].items():
            require(db.execute("SELECT count(*) FROM matches WHERE rating_eligible=1 AND rugby_category=?",(cat,)).fetchone()[0]==n,"Eligible count "+cat)
        for tab,key in (("elo_history","history"),("ranking_snapshots","rank_history")):
            require(db.execute("SELECT count(*) FROM "+tab).fetchone()[0]==sum(len(x.get(key,[])) for x in hist.values()),"Incomplete "+tab)
    print("PASS: source/SQLite/site parity, eligibility, ranking history and foreign keys")
def activate(root):
    root=Path(root)
    def edit(rel,old,new):
        p=root/rel; s=p.read_text(encoding="utf-8"); require(s.count(old)==1,"Unexpected source version: "+rel); p.write_text(s.replace(old,new),encoding="utf-8")
    p=root/"wcr_store.py"; s=p.read_text(encoding="utf-8"); start=s.index("def database(root):"); end=s.index("\nCLUB_COLUMNS=",start)
    p.write_text(s[:start]+"def database(root):\n    from wcr_season_store import database as load\n    return load(root)\n"+s[end:],encoding="utf-8")
    edit("publish_wcr.py","root = Path(__file__).resolve().parent\n","root = Path(__file__).resolve().parent\nimport wcr_season_store as season_store\nseason_store.build(root)\n")
    edit("publish_wcr.py","store.publish(root, teams)\n","store.publish(root, teams)\nseason_store.publish_rankings(root)\n")
    p=root/".gitignore"; current=p.read_text() if p.exists() else ""
    p.write_text(current.rstrip()+"\n/data/wcr.sqlite\n/data/wcr-*.sqlite\n/data/wcr.sqlite-*\n__pycache__/\n",encoding="utf-8")
    edit("README.md","- `data/matches.json`: single authoritative match database, all categories and match statuses. Use the shared columnar codec in `assets/match-store.js`; preserve `context` and stable IDs.","- `data/matches/<competition>/<season>.json`: authoritative match results. `data/match-context.json` preserves archive metadata; `data/match-order.json` preserves legacy input order. `data/wcr.sqlite` and `data/matches.json` are generated. See [season storage contract](WCR-SEASON-STORAGE.md).")
    p=root/"WCR-UNIFIED-MIGRATION.md"; p.write_text("> Historical architecture record. The authoritative match storage has been superseded by [season storage](WCR-SEASON-STORAGE.md); ranking and browser compatibility contracts still apply.\n\n"+p.read_text(),encoding="utf-8")
if __name__=="__main__":
    p=argparse.ArgumentParser(); p.add_argument("command",choices=["migrate","build","activate","verify"]); a=p.parse_args()
    globals()[a.command](Path(__file__).resolve().parent)
