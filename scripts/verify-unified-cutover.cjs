/* Cutover regression tests: compare existing published and full legacy professional output. */
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),summary=read('data/summary.json'),history=read('data/ranking-history.json').by_team,store=require('../assets/match-store.js');
const table=read('data/matches.json'),records=store.validate(store.unpack(table));
const teams=new Map(summary.teams.map(t=>[t.team_id,t]));
function num(a,b,label){if(a===null||b===null)assert.equal(a,b,label);else assert(Math.abs(a-b)<1e-8,label+' '+a+' != '+b);}
for(const [file,category] of [['/tmp/wcr-club-baseline.json','club'],['/tmp/wcr-pro-baseline.json','professional']]){
 const before=read(file),actual=summary.teams.filter(t=>(t.rugby_category==='professional')===(category==='professional'));
 assert.equal(before.length,actual.length);
 for(const old of before){
  const t=teams.get(old.team_id);assert(t,'Lost team '+old.team_id);
  for(const k of ['rank','played','won','drawn','lost','form'])assert.equal(t[k],old[k],old.team_id+' '+k);
  for(const k of ['global_rating','league_rating','wcr_rating'])if(Object.hasOwn(old,k))num(t[k],old[k],old.team_id+' '+k);
  const h=history[t.team_id];assert.deepEqual(h.rank_history,old.rank_history||[],t.team_id+' rank history');
  assert.equal(h.history.length,(old.history||[]).length,t.team_id+' Elo history length');
  for(let i=0;i<h.history.length;i++){const a=h.history[i],b=old.history[i];assert.equal(a.date,b.date);assert.equal(a.competition_id,b.competition_id);num(a.elo,b.elo,t.team_id+' Elo history');}
 }
}
const pro=summary.professional,oldPro=read('/tmp/wcr-pro-summary-baseline.json');
assert.equal(pro.match_count,oldPro.match_count);
assert.deepEqual(pro.competitions,oldPro.competitions);
function normalize(x){if(Array.isArray(x))return x.slice().sort();if(x&&typeof x==='object')return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,normalize(v)]));return x;}
assert.deepEqual(normalize(pro.coverage),normalize(oldPro.coverage));
assert.deepEqual(normalize(pro.membership),normalize(oldPro.membership));
assert.equal(records.filter(r=>r.rating_eligible).length,16215);
assert.equal(records.filter(r=>r.rating_eligible&&r.rugby_category==='professional').length,11797);
assert.equal(records.filter(r=>r.rating_eligible&&r.attendance!=null).length,1957);
assert.equal(summary.record_count,records.length);
const calls=[];
const sandbox={window:{},console,URL,document:{baseURI:'https://test.invalid/'},fetch:async url=>{
 const p=String(url).replace(/^\.\.\//,'');
 assert(['data/summary.json','data/matches.json','data/ranking-history.json'].includes(p),'Unexpected fetch '+p);
 calls.push(p);return {ok:true,json:async()=>read(p)};
}};
for(const f of ['assets/match-store.js','assets/team-data.js','assets/pro-data.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),sandbox);
(async()=>{
 const {XVN,WCRPro}=sandbox.window;
 const [c,p]=await Promise.all([XVN.load('',{includeMatches:false}),WCRPro.loadSummary()]);
 assert.equal(c.teams.length,393);assert.equal(p.teams.length,118);assert.equal(c.matchCount,4418);assert.equal(p.match_count,11797);
 assert.deepEqual(calls,['data/summary.json']);
 const [full,fullPro]=await Promise.all([XVN.load('',{includeHistory:true}),WCRPro.load()]);
 assert.equal(full.matches.length,4418);assert.equal(fullPro.matches.length,11797);assert.equal(full.matchCompetitions.length,2466);
 assert.equal(full.seasonArchives['2020'].status,'abandoned');
 assert.equal(full.seasonArchives['2022'].defaults.length,4);
 assert(fullPro.teams.some(t=>t.history?.length));
 assert.equal(calls.filter(p=>p==='data/matches.json').length,1);
 assert.equal(calls.filter(p=>p==='data/ranking-history.json').length,1);
 console.log('PASS: 511 teams, all prior ranks, ratings, histories, coverage, eligibility, attendance, associations and shared browser loader');
})().catch(e=>{console.error(e);process.exitCode=1;});
