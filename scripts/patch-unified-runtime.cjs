const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>fs.writeFileSync(f,s);
function rep(s,a,b){assert(s.includes(a),'Missing patch anchor '+a.slice(0,120));return s.replace(a,b);}
function regex(s,a,b){assert(a.test(s),'Missing patch regex '+a);return s.replace(a,b);}
function patch(f,fn){write(f,fn(read(f)));}
patch('assets/match-store.js',s=>{
 s=regex(s,/if\(!\['club_collegiate','professional'\]\.includes\(r\.rugby_category\)[^\n]+/,"if(!['club','collegiate','professional'].includes(r.rugby_category)||!r.competition_id||typeof r.rating_eligible!=='boolean'||!r.match_status)throw Error('Invalid match identity/status '+r.match_id);\n   if(r.rating_eligible&&(!r.home_team_id||!r.away_team_id||r.home_team_id===r.away_team_id||!/^\\d{4}-\\d{2}-\\d{2}$/.test(r.date_utc)||!Number.isInteger(r.home_score)||r.home_score<0||!Number.isInteger(r.away_score)||r.away_score<0))throw Error('Invalid scored match '+r.match_id);\n   if(r.attendance!=null&&(!Number.isInteger(r.attendance)||r.attendance<0))throw Error('Invalid attendance '+r.match_id);");
 return rep(s,' root.WCRMatchStore={pack,unpack,validate};'," const cache=new Map();\n const belongs=(record,category)=>category==='club_collegiate'?record.rugby_category!=='professional':record.rugby_category===category;\n const order=(a,b)=>String(b.date_utc||b.date_source||'').localeCompare(String(a.date_utc||a.date_source||''))||a.match_id.localeCompare(b.match_id);\n function get(rootPath,file){\n  const path=rootPath+file,key=typeof document!=='undefined'?new URL(path,document.baseURI).href:path;\n  if(!cache.has(key))cache.set(key,fetch(path,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Could not load '+path);return r.json();}).catch(e=>{cache.delete(key);throw e;}));\n  return cache.get(key);\n }\n async function database(rootPath=''){\n  const data=await get(rootPath,'data/matches.json');\n  if(!data.decoded)Object.defineProperty(data,'decoded',{value:validate(unpack(data))});\n  return {records:data.decoded,context:data.context||{}};\n }\n function seasonArchives(db){\n  const out={};\n  for(const [year,meta] of Object.entries(db.context.season_archives||{})){\n   const {fields_present,...rest}=meta;\n   const a=out[year]={...rest};\n   for(const field of fields_present)a[field]=['defaults','cancelled'].includes(field)?[]:{};\n  }\n  for(const r of db.records){\n   for(const [year,fields] of Object.entries(r.source_season_fields||{})){\n    const a=out[year];if(!a)throw Error('Unknown season archive');\n    for(const [field,value] of Object.entries(fields))a[field][r.match_id]=value;\n   }\n   if(r.season_archive_role){\n    const a=out[String(r.season_archive_year)],role=r.season_archive_role;\n    a[role].push(r.season_archive_record);\n   }\n  }\n  return out;\n }\n async function view(rootPath='',{category='club_collegiate',includeMatches=false,includeHistory=false}={}){\n  const [summary,db,history]=await Promise.all([get(rootPath,'data/summary.json'),includeMatches?database(rootPath):null,includeHistory?get(rootPath,'data/ranking-history.json'):null]);\n  if(summary.schema_version!==1||!Array.isArray(summary.teams)||!summary.metadata)throw Error('Invalid WCR summary');\n  const teams=summary.teams.filter(t=>belongs(t,category)).map(t=>history?{...t,...history.by_team[t.team_id]}:t);\n  const matches=db?db.records.filter(r=>belongs(r,category)&&r.rating_eligible).slice().sort(order):[];\n  return {summary,teams,matches,seasonArchives:db?seasonArchives(db):{},matchCount:category==='club_collegiate'?(summary.match_counts.club||0)+(summary.match_counts.collegiate||0):(summary.match_counts[category]||0)};\n }\n root.WCRMatchStore={pack,unpack,validate,belongs,database,view,seasonArchives};");
});
patch('assets/team-data.js',s=>{
 const a=s.indexOf('  async function get(url)'),b=s.indexOf('    const competitions=sourceCompetitions',a);
 assert(a>=0&&b>a);
 s=s.slice(0,a)+"  async function load(root='', {includeMatches=true,includeHistory=false}={}) {\n    const {summary,teams:baseTeams,matches,matchCount,seasonArchives}=await window.WCRMatchStore.view(root,{category:'club_collegiate',includeMatches,includeHistory});\n    const metaRows=summary.metadata.teams.filter(t=>t.rugby_category!=='professional'), sourceCompetitions=summary.metadata.competitions.filter(c=>c.rugby_category!=='professional'), sourceMemberships=cleanMemberships(summary.metadata.memberships);\n"+s.slice(b);
 s=rep(s,'const matchCompetitions=(associationCsv?parseCSV(associationCsv):[]).map(a=>({...a,source_competition_id:a.competition_id,competition_id:competitionKey(a.competition_id)}));','const matchCompetitions=matches.flatMap(m=>m.competition_associations||[]).map(a=>({...a,source_competition_id:a.competition_id,competition_id:competitionKey(a.competition_id)}));');
 return rep(s,'return {teams,byId,metaById,matches,metaRows,competitions,sourceCompetitions,competitionsById,teamCompetitions,matchCompetitions,currentSeason,currentMembershipByTeam};','return {teams,byId,metaById,matches,matchCount,seasonArchives,metaRows,competitions,sourceCompetitions,competitionsById,teamCompetitions,matchCompetitions,currentSeason,currentMembershipByTeam};');
});
patch('assets/pro-data.js',s=>{
 const i=s.indexOf('/* Display-only logo thumbnails.');
 assert(i>=0);return "/* Compatibility view for professional URLs; no separate data or ranking engine. */\n(function(root){\n const rating=elo=>100/(1+10**((1500-elo)/400));\n const ranked=data=>data.teams.filter(t=>t.rank!=null).sort((a,b)=>a.rank-b.rank);\n async function load({includeHistory=true}={}){\n  const {summary,teams,matches,matchCount}=await root.WCRMatchStore.view('',{category:'professional',includeMatches:true,includeHistory});\n  return {...summary.professional,teams,matches,match_count:matchCount};\n }\n async function loadSummary(){\n  const {summary,teams,matchCount}=await root.WCRMatchStore.view('',{category:'professional'});\n  return {...summary.professional,teams,match_count:matchCount};\n }\n root.WCRPro={rating,ranked,load,loadSummary};\n})(typeof window==='undefined'?globalThis:window);\n\n"+s.slice(i);
});
patch('assets/home.js',s=>rep(rep(s,"XVN.load('')","XVN.load('',{includeMatches:false})"),'matchCount:data.matches.length','matchCount:data.matchCount'));
patch('assets/levels.js',s=>rep(s.replaceAll("XVN.load('')","XVN.load('',{includeMatches:false})"),'WCRPro.load():WCRPro.loadSummary()','WCRPro.load({includeHistory:false}):WCRPro.loadSummary()'));
patch('assets/profile.js',s=>rep(s,"XVN.load('../').then","XVN.load('../',{includeHistory:true}).then"));
patch('assets/league.js',s=>regex(s,/const archives=id==='aru-gallaher-shield'\?Object\.fromEntries\([^\n]*\):\{\};/,"const archives=id==='aru-gallaher-shield'?data.seasonArchives:{};"));
patch('rugby_rankings.py',s=>{
 s=rep(s,'    csv = os.path.join(base_dir, "matches.csv")\n    if not os.path.isfile(csv):\n        raise FileNotFoundError("Master matches.csv not found.")\n    return pd.read_csv(csv, dtype=str)','    from wcr_store import club_rating_frame\n    return club_rating_frame(base_dir)');
 s=rep(s,'        return pd.read_csv(p, dtype=str).fillna("")','        return _club_metadata(pd.read_csv(p, dtype=str).fillna(""))');
 s=rep(s,'                return pd.read_csv(p, dtype=str, encoding=enc).fillna("")','                return _club_metadata(pd.read_csv(p, dtype=str, encoding=enc).fillna(""))');
 return rep(s,'def load_teams_meta(base_dir):','def _club_metadata(frame):\n    return frame.loc[frame["rugby_category"].ne("professional")].copy() if "rugby_category" in frame else frame\n\ndef load_teams_meta(base_dir):');
});
patch('publish_wcr.py',s=>{
 s=regex(s,/"""[\s\S]*?"""/,'"""One WCR publisher; explicit eligibility gates every ranking calculation."""');
 s=rep(s,'import nz_divisions as nz','import nz_divisions as nz\nimport wcr_store as store');
 s=rep(s,'old = {t["team_id"]:t for t in json.loads((root/"data/teams.json").read_text())}','old = store.previous_club_teams(root)');
 s=rep(s,'comps = pd.read_csv(root/"competitions_meta.csv", dtype=str).fillna("")','comps = pd.read_csv(root/"competitions_meta.csv", dtype=str).fillna("")\ncomps = comps.loc[comps.rugby_category.ne("professional")].copy()');
 return rep(s,'(root/"data/teams.json").write_text(json.dumps(teams,ensure_ascii=False,indent=2,allow_nan=False)+"\\n")\n(root/"data/matches.json").write_text(m.to_json(orient="records",force_ascii=False)+"\\n")\nprint(f"Published {len(teams)} clubs and {len(m)} matches")','store.publish(root, teams)\nprint(f"Published unified WCR rankings for {len(teams)} club/collegiate teams and {len(m)} club/collegiate results")');
});
patch('scripts/import-mlr-history.cjs',s=>{
 s=rep(s,"const path='data/pro-history-mlr.json',league='major-league-rugby';","const path='data/matches.json',league='major-league-rugby';");
 s=regex(s,/ require\('\.\.\/assets\/pro-data\.js'\);const a=globalThis\.WCRPro\.unpackArchive[^\n]+/," const store=require('../assets/match-store.js'),table=JSON.parse(fs.readFileSync(path,'utf8')),records=store.validate(store.unpack(table)),catalog=table.context.professional_catalog;\n const c=catalog.competitions.find(x=>x.competition_id===league),ids=new Set(catalog.teams.map(t=>t.team_id));\n const a={matches:records.filter(m=>m.rugby_category==='professional'&&m.competition_id===league&&m.rating_eligible)};\n if(!c.missing_seasons.length){console.log('MLR archive already complete');return;}");
 s=rep(s,'a.matches=a.matches.filter(m=>m.season!==y).concat(rows);',"a.matches=a.matches.filter(m=>String(m.season)!==String(y)).concat(rows.map(r=>({...r,rugby_category:'professional',rating_eligible:true,match_status:'played',...(typeof r.neutral_venue==='boolean'?{is_neutral:r.neutral_venue}:{})})));");
 const a=s.indexOf(" require('../assets/pro-data.js');const p=globalThis.WCRPro;"),b=s.indexOf(' if(failures.length)',a);assert(a>=0&&b>a);
 return s.slice(0,a)+" const prior=new Map(records.filter(m=>m.rugby_category==='professional'&&m.competition_id===league&&m.rating_eligible).map(m=>[m.match_id,m]));\n a.matches=a.matches.map(m=>({...prior.get(m.match_id),...m}));\n const combined=store.validate(records.filter(m=>!(m.rugby_category==='professional'&&m.competition_id===league&&m.rating_eligible)).concat(a.matches));\n fs.writeFileSync(path,JSON.stringify({...store.pack(combined),context:table.context})+'\\n');console.log(JSON.stringify({counts,missing:c.missing_seasons,failures}));\n"+s.slice(b);
});
function html(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
 if(ent.name.startsWith('.')||['assets','data','node_modules','audits'].includes(ent.name))continue;
 const f=path.join(dir,ent.name);
 if(ent.isDirectory())html(f);
 else if(f.endsWith('.html')){
  let s=read(f);
  const m=s.match(/<script\b[^>]*src=["']((?:\.\.\/)*assets\/)(?:team-data|pro-data)\.js[^"']*["'][^>]*>/);
  if(!m)continue;
  s=s.replace(m[0],'<script src="'+m[1]+'match-store.js?v=unified-1"></script>'+m[0]);
  s=s.replace(/((?:team-data|pro-data|home|levels|profile|league)\.js)(?:\?[^"']*)?(?=["'])/g,'$1?v=unified-1');
  write(f,s);
 }
}}
html('.');
console.log('Patched shared runtime loaders, ranking entrypoint, importer and HTML templates.');
