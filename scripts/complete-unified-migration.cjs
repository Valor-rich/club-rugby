/* One-time, lossless cutover on the integration branch. */
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm'),cp=require('node:child_process');
const store=require('../assets/match-store.js');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x)+'\n');
const BASE='889296ea0c0de4215e3bdbaad4df2f634aef3c8f';
function oldJS(p,window){
 const context=window?{window:{}}:{};
 vm.runInNewContext(cp.execFileSync('git',['show',BASE+':'+p],{encoding:'utf8'}),context);
 return window?context.window:context;
}
function csv(text){
 let rows=[],row=[],cell='',q=false;
 for(let i=0;i<text.length;i++){
  let c=text[i];
  if(q){if(c==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(c==='"')q=false;else cell+=c;}
  else if(c==='"'&&cell==='')q=true;
  else if(c===','){row.push(cell);cell='';}
  else if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell='';}
  else cell+=c;
 }
 assert(!q);if(row.length||cell){row.push(cell);rows.push(row);}
 const headers=rows.shift().map(k=>k.replace(/^\uFEFF/,''));
 assert.equal(new Set(headers).size,headers.length);
 return rows.filter(r=>r.some(Boolean)).map(r=>{assert.equal(r.length,headers.length);return Object.fromEntries(headers.map((k,i)=>[k,r[i]]));});
}
const readCsv=f=>csv(fs.readFileSync(f,'utf8'));
function writeCsv(f,rows){
 const keys=[...new Set(rows.flatMap(Object.keys))],esc=v=>{const s=String(v??'');return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;};
 fs.writeFileSync(f,[keys.join(','),...rows.map(r=>keys.map(k=>esc(r[k])).join(','))].join('\n')+'\n');
 const decoded=readCsv(f);assert.equal(decoded.length,rows.length);
 for(let i=0;i<rows.length;i++)for(const [k,v] of Object.entries(rows[i]))assert.equal(decoded[i][k],v,'Metadata round trip '+f+' '+k);
}
function iso(s){if(/^\d{4}-\d{2}-\d{2}$/.test(s||''))return s;const m=String(s||'').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);assert(m,'Invalid archive date '+s);return m[3]+'-'+m[2]+'-'+m[1];}
function main(){
 const oldPro=oldJS('assets/pro-data.js',false).WCRPro,oldClub=oldJS('assets/team-data.js',true).XVN;
 const club=read('data/teams.json'),oldSummary=read('data/pro-summary.json');
 let pro=oldPro.unpackArchive(read('data/pro.json'));
 for(const f of ['data/pro-history.json','data/pro-history-france.json','data/pro-history-mlr.json'])pro=oldPro.mergeArchive(pro,read(f));
 pro=oldPro.calculate(oldPro.applyCompetitionMetadata(oldPro.applyMetadata(pro,fs.readFileSync('pro_teams_meta.csv','utf8')),fs.readFileSync('pro_competitions_meta.csv','utf8')));
 write('/tmp/wcr-club-baseline.json',club);write('/tmp/wcr-pro-baseline.json',pro.teams);write('/tmp/wcr-pro-summary-baseline.json',oldSummary);
 const oldRows=store.unpack(read('data/unified-matches.json')),catalog=read('data/unified-competition-catalog.json'),oldClubMatches=read('data/matches.json');
 assert.equal(oldRows.length,16215);
 const clubMeta=readCsv('teams_meta.csv').map(r=>({...r,rugby_category:r.club_type==='University'?'collegiate':'club'}));
 const proMeta=readCsv('pro_teams_meta.csv').map(r=>({...r,rugby_category:'professional'}));
 const clubComps=readCsv('competitions_meta.csv').map(r=>({...r,rugby_category:r.club_type==='University'?'collegiate':'club'}));
 const proComps=readCsv('pro_competitions_meta.csv').map(r=>({...r,rugby_category:'professional'}));
 const allMeta=[...clubMeta,...proMeta],allComps=[...clubComps,...proComps];
 assert.equal(new Set(allMeta.map(t=>t.team_id)).size,allMeta.length);
 assert.equal(new Set(allComps.map(c=>c.competition_id)).size,allComps.length);
 const university=new Set(clubMeta.filter(t=>t.rugby_category==='collegiate').map(t=>t.team_id));
 const category=r=>university.has(r.home_team_id)||university.has(r.away_team_id)?'collegiate':'club';
 const associations=readCsv('match_competitions.csv'),assoc=new Map();
 for(const a of associations){if(!assoc.has(a.match_id))assoc.set(a.match_id,[]);assoc.get(a.match_id).push(a);}
 const names=new Map(clubComps.map(c=>[c.competition_name,c.competition_id]));
 const explicit={'USA Collegiate Rugby':'usa-collegiate-pending','NCR Atlantic Rugby Conference D1':'ncr-arc-d1','NCR D1 Independents':'ncr-d1-independents','NCR Big Rivers Rugby Conference D1':'ncr-big-rivers-d1',"NCRFU Men's D1/D2":'ncrfu-norcal-d1-d2','SoCal D1':'scrfu-socal-d1',"MWRU Men's D1":'mwru-mens-premiership'};
 const rows=oldRows.map(r=>{
  if(r.rugby_category==='professional')return {...r,rating_eligible:true,match_status:'played',...(typeof r.neutral_venue==='boolean'?{is_neutral:r.neutral_venue}:{})};
  const a=assoc.get(r.match_id)||[],cid=oldClub.sourceLeagueIds[r.league_id]||names.get(r.league_id)||explicit[r.league_id]||a[0]?.competition_id;
  assert(cid,'Unmapped league '+r.league_id);
  return {...r,rugby_category:category(r),competition_id:cid,rating_eligible:true,match_status:r.forfeit&&r.forfeit!=='NONE'?'scored-forfeit':'played',stage:r.is_grand_final?'final':'regular',...(a.length?{competition_associations:a}:{})};
 });
 const byId=new Map(rows.map(r=>[r.match_id,r]));
 assert.equal(rows.reduce((n,r)=>n+(r.competition_associations||[]).length,0),associations.length);
 const originalCount=rows.length;
 const context={professional_catalog:catalog,season_archives:{},fixture_batches:[],administrative_batches:[]};
 const identity=r=>[r.competition_id,r.date_utc||r.date_source,r.home_team_id,r.away_team_id].join('|');
 const byFixture=new Map();
 for(const r of rows){const key=identity(r);if(!byFixture.has(key))byFixture.set(key,[]);byFixture.get(key).push(r);}
 let extraSources=0,overlaps=0;
 function add(raw,meta){
  extraSources++;
  const candidate={...raw,...meta,rating_eligible:false};
  if(raw.match_id&&byId.has(raw.match_id))throw Error('Unexpected duplicate source ID '+raw.match_id);
  const same=byFixture.get(identity(candidate))||[];
  if(meta.match_status==='scheduled'&&same.length===1){
   (same[0].source_evidence||=[]).push({source_file:meta.source_file,record:raw});
   overlaps++;return same[0];
  }
  if(!candidate.match_id)candidate.match_id='fixture-'+crypto.createHash('sha256').update(identity(candidate)+'|'+String(candidate.source_round||candidate.section||'')).digest('hex').slice(0,24);
  assert(!byId.has(candidate.match_id),'Duplicate fixture '+candidate.match_id);
  rows.push(candidate);byId.set(candidate.match_id,candidate);
  if(!byFixture.has(identity(candidate)))byFixture.set(identity(candidate),[]);
  byFixture.get(identity(candidate)).push(candidate);
  return candidate;
 }
 for(const f of fs.readdirSync('data').filter(f=>/^auckland-\d{4}-d1-source\.json$/.test(f)).sort()){
  const source='data/'+f,a=read(source),year=String(a.season);
  const fields=['rounds','pools','trophy_rounds','stages','defaults','cancelled'].filter(k=>Object.hasOwn(a,k));
  context.season_archives[year]={...Object.fromEntries(Object.entries(a).filter(([k])=>!fields.includes(k))),fields_present:fields};
  for(const field of fields){
   if(field==='defaults'||field==='cancelled'){
    for(const raw of a[field])add(raw,{rugby_category:'club',competition_id:a.competition_id,season:raw.season??a.season,match_status:field==='defaults'?'defaulted':'cancelled',source_file:source,source:a.source,season_archive_year:year,season_archive_role:field,season_archive_record:raw});
   }else for(const [id,value] of Object.entries(a[field])){
    assert(byId.has(id),'Missing season source match '+id);
    const r=byId.get(id);((r.source_season_fields||={})[year]||={})[field]=value;
   }
  }
 }
 for(const f of fs.readdirSync('administrative_results').filter(f=>f.endsWith('.csv')).sort()){
  const source='administrative_results/'+f;
  for(const raw of readCsv(source)){
   const normalized={...raw,date_utc:iso(raw.date_utc),season:Number(raw.season),home_score:raw.home_score===''?null:Number(raw.home_score),away_score:raw.away_score===''?null:Number(raw.away_score)};
   add(normalized,{rugby_category:category(raw),competition_id:raw.competition_id,match_status:'administrative',source_file:source,source_values:raw});
  }
 }
 for(const f of fs.readdirSync('data').filter(f=>/^pro-.*-(administrative|fixtures)\.json$/.test(f)).sort()){
  const source='data/'+f,a=read(source),{fixtures,results,...batch}=a;
  (fixtures?context.fixture_batches:context.administrative_batches).push({source_file:source,...batch});
  for(const raw of fixtures||results){
   add(raw,{rugby_category:'professional',competition_id:a.competition_id,match_status:fixtures?'scheduled':raw.match_status||'administrative',source_file:source});
  }
 }
 store.validate(rows);
 const packed={...store.pack(rows),context},decoded=store.unpack(packed);
 assert.deepEqual(decoded,rows,'Lossless unified data round trip');
 assert.deepEqual(store.seasonArchives({records:decoded,context}),Object.fromEntries(Object.keys(context.season_archives).map(y=>[y,read('data/auckland-'+y+'-d1-source.json')])),'Season evidence restored');
 assert.equal(decoded.filter(r=>r.rating_eligible).length,originalCount);
 assert.equal(decoded.filter(r=>r.rating_eligible&&r.rugby_category==='professional').length,11797);
 assert.equal(decoded.filter(r=>r.rating_eligible&&r.attendance!=null).length,1957);
 for(let i=0;i<oldRows.length;i++)for(const [k,v] of Object.entries(oldRows[i]))if(k!=='rugby_category')assert.deepEqual(decoded[i][k],v,'Original match changed: '+oldRows[i].match_id+' '+k);
 const clubById=new Map(decoded.filter(r=>r.rating_eligible&&r.rugby_category!=='professional').map(r=>[r.match_id,r]));
 for(const old of oldClubMatches)for(const [k,v] of Object.entries(old))assert.deepEqual(clubById.get(old.match_id)[k],v);
 assert.equal(decoded.length,originalCount+extraSources-overlaps);
 write('data/matches.json',packed);
 writeCsv('teams_meta.csv',allMeta);writeCsv('competitions_meta.csv',allComps);
 fs.appendFileSync('league_strengths.csv','\ntop-14,30\nprem-rugby,30\nsuper-rugby-pacific,30\nunited-rugby-championship,30\njapan-league-one-d1,15\n');
 const categories=new Map(allMeta.map(t=>[t.team_id,t.rugby_category]));
 write('data/summary.json',{schema_version:1,teams:club.map(({history,rank_history,recent_matches,matches,...t})=>({...t,rugby_category:categories.get(t.team_id)}))});
 write('data/ranking-history.json',{schema_version:1,by_team:Object.fromEntries(club.map(t=>[t.team_id,{history:t.history||[],rank_history:t.rank_history||[]}]))});
 console.log(JSON.stringify({scored:originalCount,extraSourceRecords:extraSources,scheduledOverlaps:overlaps,total:decoded.length,bytes:fs.statSync('data/matches.json').size}));
}
main();
