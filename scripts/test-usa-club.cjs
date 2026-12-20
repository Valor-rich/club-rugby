'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const Option=function(text,value){this.text=text;this.value=value;};

// Exercise the page scripts and pro map with the real feed, without downloading third-party tiles in CI.
function page(XVN,api,id){
 const elements=new Map(),markers=[];
 function element(){
  return {value:'',innerHTML:'',textContent:'',dataset:{},parentNode:{querySelector:()=>null},options:[],classList:{contains:c=>c==='wcr-interactive-map'},
   addEventListener(type,fn){this[type]=fn;},replaceChildren(...options){this.options=options;},
   closest(){return this;},after(e){elements.set(e.id,e);},remove(){elements.delete(this.id);},
   add(e){this.options.push(e);},append(e){this.add(e);}};
 }
 function get(k){
  if(!elements.has(k))elements.set(k,element());
  return elements.get(k);
 }
 get('leagueRows').dataset.competition=id;
 const L={
  map:()=>({setView(){return this;},fitBounds(){},invalidateSize(){}}),tileLayer:()=>({addTo(){}}),
  layerGroup:()=>({addTo(){return this;},clearLayers(){markers.length=0;}}),
  circleMarker:coords=>({coords,bindTooltip(){},bindPopup(s){this.popup=s;},addTo(){markers.push(this);}})
 };
 const window={WCRMatchStore:api,L};
 const sandbox={window,XVN,Option,URL,document:{getElementById:get,createElement:element},console};
 return {get,markers,window,run:file=>vm.runInNewContext(read('assets/'+file+'.js'),sandbox)};
}

async function run(){
 const summary=JSON.parse(read('data/summary.json')),feed=JSON.parse(read('data/browser-matches/club-collegiate.json'));
 const window={},loader={window,URL,console,fetch:async path=>({ok:true,json:async()=>path.endsWith('summary.json')?summary:feed})};
 for(const f of ['match-store','team-data'])vm.runInNewContext(read('assets/'+f+'.js'),loader);
 const data=await window.XVN.load(''),XVN={...window.XVN,load:async()=>data};
 const competitions=new Map(data.competitions.map(c=>[c.competition_id,{...c,name:c.competition_name}]));
 const usa=require('./usa-club.cjs').usaClub(competitions,XVN.escape,(url,text)=>'<a href="'+url+'">'+text+'</a>');
 const regions={'pacific':4,'atlantic':4,'gulf-coast':5,'northern':3};
 const directory=usa.directory();
 const counts=s=>(s.match(/<tr>/g)||[]).length;
 let checked=0;
 for(const [name,count] of Object.entries(regions)){
  const sr='usa-club-'+name+'-super-regional',region=competitions.get(sr).region;
  // Legacy union IDs can include a division suffix.
  const unionIds=[...usa.ids].filter(id=>competitions.get(id).region===region&&id!==sr&&!['usa-club-atlantic-north-d1','usa-club-mid-atlantic-d1'].includes(id));
  assert.equal(unionIds.length,count,region);
  for(const id of unionIds){
   assert(usa.profile('<head></head><main></main>',competitions.get(id),'').includes('href="'+sr+'.html"'));
   assert(competitions.get(id).website.startsWith('https://'));
  }
 }
 for(const id of usa.ids){
  const c=competitions.get(id);
  assert(directory.includes('href="leagues/'+id+'.html"'),id);
  const html=usa.profile('<head></head><main></main>',c,'');
  for(const value of ['id="competitionMap"','id="competitionMapNote"','id="competitionMapMissing"','wcr-interactive-map','pro-competition-map.js','leaflet@1.9.4','data-competition="'+id+'"'])assert(html.includes(value),id+' missing '+value);
  if(id==='mwru-mens-premiership')assert.equal((html.match(/<details class="usa-local">.*?<\/details>/)[0].match(/<a /g)||[]).length,8);
  const p=page(XVN,window.WCRMatchStore,id);
  p.run('pro-competition-map');p.run('league');await tick();
  const members=data.teamCompetitions.filter(m=>m.competition_id===id);
  const season=p.get('competitionSeason');
  assert(season.change,p.get("leagueRows").innerHTML);
  for(const year of new Set(members.map(m=>String(m.season)))){
   season.value=year;season.change();
   const rows=members.filter(m=>String(m.season)===year);
   const ids=[...new Set(rows.map(m=>m.team_id))];
   const grounds=new Set(ids.map(t=>data.metaById.get(t)).filter(t=>t.stadium&&t.latitude&&t.longitude).map(t=>[Number(t.latitude).toFixed(5),Number(t.longitude).toFixed(5)].join(',')));
   assert.equal(p.markers.length,grounds.size,id+' '+year);
   assert.equal(counts(p.get('leagueRows').innerHTML),rows.length);
   const fixtures=data.matches.filter(m=>m.competition_id===id&&String(m.season)===year);
   assert.equal(counts(p.get('conferenceResults').innerHTML),fixtures.length?fixtures.length+1:0,id+' '+year);
   if(id==='usa-club-atlantic-north-d1'&&year==='2026'){
    assert.equal(fixtures.length,12);assert.equal(p.markers.length,4);
    assert(p.markers.some(m=>m.popup.includes('Old Blue RFC')&&m.popup.includes('../clubs/')&&m.popup.includes('maps/search')));
    const search=p.get('competitionSearch');
    search.value='Old Blue';search.input();
    assert.equal(p.markers.length,1);assert.equal(counts(p.get('conferenceResults').innerHTML),7);
    search.value='no such club';search.input();assert(p.get('competitionMap').hidden);
    search.value='';search.input();assert.equal(p.markers.length,4);
    const saved=p.window.L;delete p.window.L;search.input();
    assert.equal((p.get('competitionMapMissing').innerHTML.match(/maps\/search/g)||[]).length,4);
    p.window.L=saved;
   }
   if(id==='usa-club-texas'&&year==='2026'){
    const select=p.get('competitionDivision');select.value='D4';select.change();
    assert.equal(counts(p.get('leagueRows').innerHTML),rows.filter(m=>m.division==='D4').length);
    assert(p.get('conferenceResults').innerHTML.includes('D4'));
    select.value='';select.change();
   }
   checked++;
  }
 }
 const results=page(XVN,window.WCRMatchStore);
 results.run('results');await tick();
 const select=results.get('resultsCompetition');
 for(const id of ['usa-club-texas','usa-club-xvs-nationals','usa-club-atlantic-north-d1']){
  select.value=id;select.change();
  assert(results.get('resultsCount').textContent.endsWith('of '+data.matches.filter(m=>m.competition_id===id).length+' matches'));
 }
 console.log('PASS USA club XVs: '+usa.ids.size+' pages, '+checked+' seasons, regional routes, grounds, filters, fallback and results');
}
module.exports={run};
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
