'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(base,p),'utf8');
const plain=x=>JSON.parse(JSON.stringify(x));
const count=(s,re)=>(s.match(re)||[]).length;
function element(value=''){
 const handlers=new Map(),attrs=new Map();
 return {value,innerHTML:'',textContent:'',disabled:false,options:[],
  setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),getAttribute:k=>attrs.get(k)||null,
  addEventListener:(k,fn)=>handlers.set(k,fn),dispatch:k=>handlers.get(k)?.(),append(o){this.options.push(o);}};
}
async function run(){
 const summary=JSON.parse(read('data/summary.json')),feed=JSON.parse(read('data/browser-matches/collegiate.json'));
 const byId=new Map(),handlers=new Map(),tabs=['d1','d1aa','d2','d3'].map(d=>Object.assign(element(),{dataset:{ncrDivision:d}}));
 const get=id=>{if(!byId.has(id))byId.set(id,element());return byId.get(id);};
 const window={document:{body:{dataset:{wcrCategory:'collegiate'}}},location:{hash:''},addEventListener:(k,fn)=>handlers.set(k,fn)};
 const sandbox={window,URL,console,document:{baseURI:'https://test.invalid/leagues/ncr-xvs-nationals-d1.html',getElementById:get,querySelectorAll:q=>q==='[data-ncr-division]'?tabs:[],createElement:()=>element()},
  fetch:async url=>({ok:true,json:async()=>String(url).endsWith('summary.json')?summary:feed})};
 for(const f of ['assets/match-store.js','assets/team-data.js'])vm.runInNewContext(read(f),sandbox);
 sandbox.XVN=window.XVN;
 const data=await window.XVN.load('../',{includeUnratedMatches:true}),defaultData=await window.XVN.load('../');
 assert(data.matches.some(m=>!m.rating_eligible),'Opt-in keeps held source records');
 assert(defaultData.matches.every(m=>m.rating_eligible),'Default eligibility unchanged');
 assert.equal(defaultData.matches.length,defaultData.matchCount);
 assert.equal(data.matchCount,defaultData.matchCount,'Display-only record inclusion does not change counts');
 const comp='ncr-xvs-nationals-d1',all=data.competitions.filter(c=>c.competition_id.startsWith('ncr-xvs-nationals-'));
 assert.equal(all.length,1);assert.equal(all[0].competition_name,'NCR National Championship XVs');
 for(const d of ['d1','d1aa','d2','d3'])assert.equal(window.XVN.competitionKey('ncr-xvs-nationals-'+d),comp);
 const members=data.teamCompetitions.filter(m=>m.competition_id===comp&&String(m.season)==='2026');
 assert.deepEqual([...new Set(members.map(m=>m.division))].sort(),['D1','D1AA','D2','D3']);
 assert(new Set(members.map(m=>window.XVN.key(m.team_id))).size>=74);
 let cycle=0;const paid=window.XVN.load;window.XVN.load=(...args)=>{cycle++;return paid(...args);};
 vm.runInNewContext(read('assets/ncr-national-championship.js'),sandbox);
 await new Promise(resolve=>setImmediate(resolve));assert.equal(cycle,1);
 const n=window.WCRNCRBracket,select=get('nationalSeason'),out=get('nationalBracket');
 const change=d=>{window.location.hash='#'+d;handlers.get('hashchange')();assert.equal(tabs.filter(t=>t.getAttribute('aria-current')==='true').length,1);assert.equal(tabs.find(t=>t.getAttribute('aria-current')==='true').dataset.ncrDivision,d);};
 for(const [d,champ,nRows,bracket,play,placement] of [['d1','walsh_uni',11,11,0,0],['d1aa','kentucky_uni',15,15,0,0],['d2','unc_wilmington_uni',23,15,3,5],['d3','montana_uni',26,15,5,6]]){
  change(d);assert(!select.disabled);select.value='2026';select.dispatch('change');
  const b=n.seasonBracket(data.matches,d,'2026');
  assert.equal(b.champion,champ);assert(b.rows.length>=nRows);
  assert(b.rounds.flat().filter(x=>x?.match).length>=bracket);assert(b.playIns.length>=play);assert(b.placements.length>=placement);
  assert.equal(count(out.innerHTML,/data-match-id=/g),b.rows.length);
  assert.equal(new Set([...out.innerHTML.matchAll(/data-match-id="([^"]+)"/g)].map(m=>m[1])).size,b.rows.length);
  assert(out.innerHTML.includes(window.XVN.escape(window.XVN.teamName(data,champ))));
  assert(out.innerHTML.includes('nat-connectors')&&!/NaN|Infinity/.test(out.innerHTML));
  for(const m of b.rows)assert(out.innerHTML.includes('data-match-id="'+m.match_id+'"'),'All recorded matches rendered once');
  if(d==='d2'){assert(out.innerHTML.includes('Bowl and placement matches'));if(b.rows.some(m=>m.home_score==null||m.away_score==null))assert(out.innerHTML.includes('Score not recorded'));}
 }
 change('d1');for(const y of ['2026','2025','2024','2023','2022','2021'])assert(n.seasons(data.matches,'d1').includes(y));
 for(const season of ['2021','2022','2023','2024','2025']){
  select.value=season;select.dispatch('change');const b=n.seasonBracket(data.matches,'d1',season);
  assert.equal(count(out.innerHTML,/data-match-id=/g),b.rows.length);if(!b.hasBracket)assert(!out.innerHTML.includes('nat-grid'));
  if(!b.champion)assert(out.innerHTML.includes('National champion not confirmed'));
 }
 change('d2');const available=n.seasons(data.matches,'d2');assert.equal(select.value,available.includes('2025')?'2025':available[0],'Season falls back to latest available in new division');
 const main=read('leagues/ncr-xvs-nationals-d1.html');
 for(const d of ['d1','d1aa','d2','d3'])assert(main.includes('data-ncr-division="'+d+'"'));
 assert(main.includes('national-championship.css')&&read('leagues/craa-d1a-national-championship.html').includes('national-championship.css'));
 for(const d of ['d1aa','d2','d3']){const html=read('leagues/ncr-xvs-nationals-'+d+'.html');assert(html.includes('noindex,follow')&&html.includes('ncr-xvs-nationals-d1.html#'+d));}
 const directory=read('collegiate-competitions.html');
 assert(!read('club-competitions.html').includes('leagues/ncr-xvs-nationals-d1.html'));
 assert.equal(count(directory,/href="leagues\/ncr-xvs-nationals-d1\.html"/g),1);assert.equal(count(directory,/href="leagues\/ncr-xvs-nationals-(?:d1aa|d2|d3)\.html"/g),0);
 vm.runInNewContext(read('assets/competitions.js'),sandbox);await new Promise(resolve=>setImmediate(resolve));
 const host=get('competitionGrid'),card=/href="leagues\/ncr-xvs-nationals-d1\.html"/g;
 assert.equal(count(host.innerHTML,card),1);assert.equal(count(host.innerHTML,/href="leagues\/ncr-xvs-nationals-/g),1);
 for(const division of ['D1','D1AA','D2','D3']){get('competitionDivision').value=division;get('competitionDivision').dispatch('change');assert.equal(count(host.innerHTML,card),1);}
 const craa={document:{getElementById:()=>null}};vm.runInNewContext(read('assets/national-championship.js'),craa);
 const cb=craa.championshipBracket(defaultData.matches.filter(m=>m.competition_id==='craa-d1a-national-championship'&&String(m.season)==='2026'),'2026');
 assert(cb.final&&cb.champion==='california_uni','CRAA championship unaffected');
 console.log('PASS NCR: real published feed, four division tabs, 2026 records, historic seasons, consolidated members, division filters, redirects, CRAA regression');
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={run};
