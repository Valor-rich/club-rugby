'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const Option=function(text,value){this.text=text;this.value=value;};

// Exercise the page scripts and pro map with the real feed, without downloading third-party tiles in CI.
function page(XVN,api,id,query=''){
 const elements=new Map(),markers=[];
 function element(){
  return {children:[],setAttribute(k,v){this[k]=v;},value:'',innerHTML:'',textContent:'',dataset:{},parentNode:{querySelector:()=>null},options:[],classList:{contains:c=>c==='wcr-interactive-map'},
   addEventListener(type,fn){this[type]=fn;},replaceChildren(...options){this.options=options;},
   closest(){return this;},after(e){e.insertedAfter=this;elements.set(e.id||e.className,e);},remove(){elements.delete(this.id);},
   add(e){this.options.push(e);},append(e){this.children.push(e);this.add(e);}};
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
 const window={WCRMatchStore:api,L,location:new URL('https://www.worldclubrugby.com/leagues/'+id+'.html'+query)};
 window.history={replaceState(a,b,url){window.location.href=url.href;}};
 const sandbox={window,XVN,Option,URL,URLSearchParams,location:window.location,WCRMatchStore:api,document:{head:element(),getElementById:get,createElement:element},console};
 window.document=sandbox.document;
 sandbox.document.getElementById=k=>['wcr-feed','seasonLadder','conferenceResults'].includes(k)?elements.get(k)||null:get(k);
 vm.runInNewContext(read('assets/match-store.js'),sandbox);
 sandbox.WCRMatchStore=window.WCRMatchStore;
 Object.assign(window.WCRMatchStore,{view:api.view,database:api.database,profile:async(kind,fallback)=>fallback()});
 return {get,markers,window,run:file=>vm.runInNewContext(read('assets/'+file+'.js'),sandbox)};
}

async function run(){
 const summary=JSON.parse(read('data/summary.json')),feed=JSON.parse(read('data/browser-matches/club.json'));
 const window={document:{body:{dataset:{wcrCategory:'club'}}}},loader={window,URL,console,fetch:async path=>({ok:true,json:async()=>path.endsWith('summary.json')?summary:feed})};
 for(const f of ['match-store','team-data'])vm.runInNewContext(read('assets/'+f+'.js'),loader);
 const data=await window.XVN.load(''),XVN={...window.XVN,load:async()=>data};
 const competitions=new Map(data.competitions.map(c=>[c.competition_id,{...c,name:c.competition_name}]));
 const usa=require('./usa-club.cjs').usaClub(competitions,XVN.escape,(url,text)=>'<a href="'+url+'">'+text+'</a>',data.metaById,data.teamCompetitions);
 const profile=id=>usa.profile('<head></head><main></main>',competitions.get(id),'');
 const atlantic='usa-club-atlantic-north-d1',empire='usa-club-empire',nerfu='usa-club-new-england';
 for(const [id,home] of [['old_blue_prem',empire],['old_blue_xv2',empire],['mystic_river_prem',nerfu],
                         ['st_louis_bombers_prem','usa-club-mid-america'],['usa_rx_91334_xv2','usa-club-georgia']]){
  assert.equal(data.byId.get(id).home_union_id,home);
 }
 for(const [id,shared] of [[empire,atlantic],[nerfu,atlantic],['usa-club-capital','usa-club-mid-atlantic-d1'],
    ['usa-club-eastern-pennsylvania','usa-club-mid-atlantic-d1'],['usa-club-georgia','usa-club-true-south'],
    ['usa-club-mid-america','mwru-mens-premiership'],[empire,'american-rugby-premiership']]){
  assert(profile(id).includes('href="'+shared+'.html"'),id);
  assert(profile(shared).includes('href="'+id+'.html"'),shared);
  assert(profile(id).includes('href="'+shared+'.html?season='),id);
 }
 assert(profile(empire).includes( atlantic+'.html?season=2026'));
 const requested=page(XVN,window.WCRMatchStore,empire,'?season=2026');
 requested.run('pro-competition-map');requested.run('league');await tick();
 assert.equal(requested.get('competitionSeason').value,'2026');
 assert(requested.get('conferenceResults').innerHTML.includes('old-blue-rfc.html?team=old_blue_xv2'));
 assert(!requested.get('leagueRows').innerHTML.includes('>Old Blue RFC</a>'));
 // Render both sides under the canonical club URL and exercise the home link.
 for(const team of ['old_blue_prem','old_blue_xv2']){
  const host={dataset:{slug:'old-blue-rfc'},style:{setProperty(){}},querySelector:()=>null};
  const location={search:'?team='+team,hash:'',replace:()=>assert.fail('Unexpected redirect')};
  const sandbox={window:{location,WCRMatchStore:window.WCRMatchStore},location,XVN,URL,URLSearchParams,console,
   document:{getElementById:()=>host}};
  vm.runInNewContext(read('assets/profile.js'),sandbox);
  await tick();
  assert(host.innerHTML?.includes('href="../leagues/usa-club-empire.html"'),host.textContent||team);
  assert(host.innerHTML.includes('Home union'));
  assert(host.innerHTML.includes(competitions.get(team==='old_blue_prem'?atlantic:empire).competition_name));
 }
 const regions={'pacific':4,'atlantic':4,'gulf-coast':5,'northern':3};
 const directory=usa.directory();
 assert.match(directory,/<details[^>]*id="usa-xvs"[^>]* hidden>/);
 assert.match(read('club-competitions.html'),/<details[^>]*id="usa-xvs"[^>]* hidden>/);
 // Delay the summary so the initial HTML is checked independently of the draw.
 async function directoryPage(hash,fail=false){
  const p=page(XVN,window.WCRMatchStore);
  const host=p.get('competitionGrid'),panel=p.get('usa-xvs'),slot=p.get('usaDirectorySlot');
  host.dataset.groupBy='country';
  panel.hidden=true;
  let scrolls=0,retries=0;
  panel.scrollIntoView=()=>scrolls++;
  const button={};
  host.querySelector=()=>button;
  const get=p.window.document.getElementById;
  p.window.document.getElementById=k=>k==='affiliation'?null:k==='usaDirectorySlot'&&!host.innerHTML.includes('id="usaDirectorySlot"')?null:get(k);
  const location={hash,reload:()=>retries++};
  let finish;
  const pending=new Promise(resolve=>{finish=resolve;});
  const errors=[];
  const api={...XVN,load:async()=>{await pending;if(fail)throw Error('offline');return data;}};
  vm.runInNewContext(read('assets/competitions.js'),{XVN:api,window:p.window,document:p.window.document,location,console:{error:(...args)=>errors.push(args)}});
  assert.equal(slot.children.length,0);
  assert(panel.hidden);
  finish();await tick();
  assert.equal(errors.length,fail?1:0);
  assert.equal(panel.hidden,false);
  assert.equal(scrolls,hash?1:0);
  if(fail){
   assert(host.innerHTML.includes('Try again'));
   assert(!p.get('competitionSummary').textContent.includes('Loading'));
   button.onclick();assert.equal(retries,1);
   return;
  }
  assert.equal(slot.children.at(-1),panel);
  assert.equal(!!panel.open,!!hash);
  const country=p.get('competitionCountry'),search=p.get('competitionSearch');
  country.value='Australia';country.change();
  assert(panel.hidden&&!host.innerHTML.includes('usaDirectorySlot'));
  assert(host.innerHTML.includes('rugbysa-premier-grade.html'));
  country.value='USA';country.change();
  assert(!panel.hidden&&host.innerHTML.includes('usaDirectorySlot'));
  search.value='no such competition';search.input();assert(panel.hidden);
  p.get('competitionReset').click();
  assert(!panel.hidden&&!!panel.open===!!hash);
 }
 await directoryPage('');
 await directoryPage('#usa-xvs');
 await directoryPage('#usa-xvs',true);
 const sharedArp=data.matches.filter(XVN.sharedArpMatch);
 assert.equal(new Set(sharedArp.map(m=>m.match_id)).size,12);
 for(const year of ['2022','2023'])assert.equal(sharedArp.filter(m=>m.date_utc.startsWith(year+'-')).length,6);
 const badTeams=new Map(data.metaById);
 badTeams.set('old_blue_prem',{...badTeams.get('old_blue_prem'),geographic_union:''});
 assert.throws(()=>require('./usa-club.cjs').usaClub(competitions,XVN.escape,()=>'',badTeams,data.teamCompetitions),/Unknown USA union for old_blue_prem/);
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
   // The ARP audit links six northern Empire fixtures in each autumn season.
   const sharedCount=id==='american-rugby-premiership'&&['2022','2023'].includes(year)?6:0;
   const expected=fixtures.length+sharedCount;
   assert.equal(counts(p.get('conferenceResults').innerHTML),expected?expected+1:0,id+' '+year);
   if(id==='usa-club-atlantic-north-d1'&&year==='2026'){
    assert(p.get('leagueRows').innerHTML.includes('href="'+empire+'.html"'));
    assert(p.get('leagueRows').innerHTML.includes('href="'+nerfu+'.html"'));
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
    const tabs=p.get('club-grade-tabs').children;
    const choose=grade=>tabs.find(b=>b.dataset.grade===grade).onclick();
    choose('D4');
    assert.equal(tabs.find(b=>b.dataset.grade==='D4')['aria-pressed'],'true');
    assert.equal(p.get('seasonLadder').insertedAfter,p.get('leagueRows'));
    assert.equal(p.get('conferenceResults').insertedAfter,p.get('seasonLadder'));
    assert.equal(counts(p.get('leagueRows').innerHTML),rows.filter(m=>m.division==='D4').length);
    assert(p.get('conferenceResults').innerHTML.includes('D4'));
    choose('');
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
