/* Permanent WCR data contract and browser loader smoke tests. */
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),store=require('../assets/match-store.js');
// Results dates are presentation-only: full English month names, timezone-independent.
for(const [input,expected] of [['2026-05-20','20 May 2026'],['2026-06-20','20 June 2026'],['2026-01-05','5 January 2026'],['2000-02-29','29 February 2000'],['1997-12-06','6 December 1997'],['06/12/1997','6 December 1997'],['2026-02-30','2026-02-30'],['2026-13-01','2026-13-01'],[null,''],['unknown','unknown']])assert.equal(store.formatResultDate(input),expected);

const summary=read('data/summary.json'),history=read('data/ranking-history.json'),table=read('data/matches.json');
const records=store.validate(store.unpack(table)),eligible=records.filter(r=>r.rating_eligible);
const categories=['club','collegiate','professional'];
assert.equal(summary.record_count,records.length);
assert.deepEqual(store.unpack(store.pack(records)),records,'Lossless codec');
for(const category of categories)assert.equal(summary.match_counts[category],eligible.filter(r=>r.rugby_category===category).length);
assert.equal(new Set(summary.teams.map(t=>t.team_id)).size,summary.teams.length);
assert.deepEqual(Object.keys(history.by_team).sort(),summary.teams.map(t=>t.team_id).sort());
// Season ladders: a missing bonus must not become a zero, and finals never count.
{
 const game={season:2026,stage:'regular',home_team_id:'a',away_team_id:'b',home_score:30,away_score:12};
 const table=store.seasonTables([game,{...game,stage:'final'},{...game,match_type:'Semi-final'},
  {...game,stage:'promotion-relegation'},{...game,home_score:10,away_score:10}], 'test')[0];
 assert.equal(table.complete,false);
 assert.deepEqual(table.rows.map(t=>[t.p,t.w,t.d,t.l,t.diff,t.pts]),[[2,1,1,0,18,6],[2,0,1,1,-18,2]]);
 const act=eligible.filter(m=>m.competition_id==='act-john-i-dent-cup'&&String(m.season)==='2026');
 const ladder=store.seasonTables(act,'act-john-i-dent-cup',id=>id.toLowerCase())[0];
 assert.deepEqual(ladder.rows.map(t=>[t.p,t.diff,t.bp,t.pts]),[[15,185,13,65],[15,90,14,54],[15,87,14,50],[15,19,19,47],[15,-78,18,38],[15,-303,10,14]]);
}
// Every eligible appearance, including professional cups, must update the same team balance.
assert.equal(summary.rating_method,'unified-team-elo-v1');
assert.equal(history.rating_method,'unified-team-elo-v1');
assert.equal(summary.calibration_method,'primary-league-division-seed-v1');
assert.equal(history.calibration_method,'primary-league-division-seed-v1');
assert.equal(summary.recency_method,'category-gap-retention-v2');
assert.equal(history.recency_method,summary.recency_method);
assert.equal(summary.championship_method,'competition-prestige-v1');
assert.equal(history.championship_method,summary.championship_method);
// Each recorded AIL season includes five ten-team divisions and a separate provincial qualifying series.
for(const season of ['2025','2026']){
 const ail=m=>m.competition_id==='all-ireland-league-d1a'&&String(m.season)===season;
 const games=eligible.filter(ail),members=summary.metadata.memberships.filter(ail);
 const initial={D1A:1600,D1B:1300,D2A:1200,D2B:1100,D2C:1100,PROVINCIAL:1100};
 for(const m of members){
  const first=history.by_team[m.team_id].history[0];
  if(first.seed.seed_competition!=='all-ireland-league-d1a')continue;
  const division=first.seed.seed_division;
  assert.equal(first.seed.initial_elo,initial[division],m.team_id);
  assert.equal(first.seed.lsi,division==='D1A'?100:0);
  if(String(first.season)===season)assert.equal(division,m.division.toUpperCase());
 }
 assert.equal(games.length,469);
 assert.equal(new Set(members.map(m=>m.team_id)).size,54);
 for(const d of ['D1A','D1B','D2A','D2B','D2C']){
  const ids=members.filter(m=>m.division===d).map(m=>m.team_id);
  const regular=games.filter(m=>m.level===d&&m.stage==='regular');
  assert.equal(ids.length,10);
  assert.equal(regular.length,90);
  for(const home of ids)for(const away of ids)if(home!==away)
   assert(regular.some(m=>m.home_team_id===home&&m.away_team_id===away),home+' v '+away);
 }
 assert.deepEqual(games.filter(m=>m.is_grand_final).map(m=>m.level).sort(),season==='2025'?['D1A']:['D1A','D2C']);
 for(const m of members)assert(summary.teams.some(t=>t.team_id===m.team_id&&t.rugby_category==='club'&&t.rank>0));
}
// BUCS promotion is separate from the ten-team championship.
{
 const bucs=x=>x.competition_id==='bucs-super-rugby'&&String(x.season)==='2026';
 const games=eligible.filter(bucs),members=summary.metadata.memberships.filter(bucs);
 const league=members.filter(m=>m.division==='D1A').map(m=>m.team_id);
 assert.equal(league.length,10);
 assert.equal(games.length,290);
 const premier=records.filter(m=>bucs(m)&&m.stage==='regular'&&m.level!=='D1A');
 assert.equal(premier.length,196);
 assert.equal(premier.filter(m=>m.match_status==='walkover'&&!m.rating_eligible&&m.home_score==null&&m.away_score==null).length,4);
 for(const m of members.filter(m=>m.division!=='D1A')){
  const fixtures=premier.filter(g=>[g.home_team_id,g.away_team_id].includes(m.team_id));
  assert.equal(fixtures.length,m.division==='D1AA'?14:12,m.team_id);
  assert(fixtures.every(g=>g.level===m.division&&g.source_values.division===m.conference));
 }
 assert(games.every(m=>m.rugby_category==='collegiate'));
 for(const home of league)for(const away of league)if(home!==away)
  assert.equal(games.filter(m=>m.stage==='regular'&&m.home_team_id===home&&m.away_team_id===away).length,1);
 assert.equal(games.filter(m=>m.is_grand_final).length,1);
 assert.equal(history.by_team.bucs_bath_uni.history.filter(x=>String(x.season)==='2026').at(-1).championship_bonus,90);
 assert.equal(games.filter(m=>m.level==='D1AA'&&m.stage==='playoff'&&!m.is_grand_final).length,1);
}
// The capped annual sister-club fixture is rated and discoverable, but has no competition profile.
{
 const shield='queensland-saitama-shield',cup=summary.professional.competitions.find(c=>c.competition_id===shield);
 assert(cup?.profile_hidden);
 const games=eligible.filter(m=>m.competition_id===shield);
 assert.equal(games.length,5);
 assert.equal(new Set(games.map(m=>m.season)).size,5);
 assert(games.every(m=>m.stage==='regular'&&!m.is_grand_final&&[m.home_team_id,m.away_team_id].sort().join(',')==='pro_reds,pro_saitama_wild_knights'));
 for(const tid of ['pro_reds','pro_saitama_wild_knights']){
  assert.equal(history.by_team[tid].history.filter(p=>p.competition_id===shield&&p.championship_bonus===0).length,5);
 }
 assert.equal(summary.professional.coverage[shield].matches,5);
}
const appearances=new Map();
const matchesById=new Map(eligible.map(m=>[m.match_id,m]));
const retention={professional:.95,club:.80,collegiate:.70};
const finalBonus={D2C:15,D1:60,D1A:60,D1AA:45,"D1-AA":45,D2:30,"D2/D3":15,D3:15};
const australianFinals=eligible.filter(m=>m.competition_id==='australian-club-championship'&&Number(m.season)<=2026);
assert.equal(australianFinals.length,32);
assert.equal(new Set(australianFinals.map(m=>m.season)).size,32);
assert(australianFinals.every(m=>m.is_grand_final&&m.stage==='final'&&m.level==='D1'&&m.home_score!==m.away_score&&![2012,2022].includes(+m.season)));
const prestige=new Map([
 ['bucs-super-rugby',1.5],
 ['champions-cup',2],['challenge-cup',1.5],['usa-club-xvs-nationals',1.5],['australian-club-championship',1.5],
 ['craa-d1a-national-championship',1.5],['craa-d1aa-national-championship',1.5],
 ['ncr-xvs-nationals-d1',1.5],['ncr-xvs-nationals-d1aa',1.5],['ncr-xvs-nationals-d2',1.5],['ncr-xvs-nationals-d3',1.5],['usa-varsity-cup',1.5],
 ...['pacific','atlantic','gulf-coast','northern'].map(r=>['usa-club-'+r+'-super-regional',1.25])
]);
const regionTitleEvidence=read('audits/WCR-super-regional-title-evidence.json');
assert.equal(regionTitleEvidence.length,36);
for(const entry of regionTitleEvidence){
 const regional=matchesById.get(entry.match_id),national=matchesById.get(entry.national_match_id);
 assert(regional&&regional.is_grand_final&&regional.stage==='final'&&regional.competition_id===entry.competition_id,'Regional title '+entry.match_id);
 assert(national&&national.competition_id==='usa-club-xvs-nationals'&&String(national.season)===String(regional.season)&&national.level===regional.level&&national.date_utc>regional.date_utc&&[national.home_team_id,national.away_team_id].includes(entry.winner),'National progression '+entry.match_id);
 assert.equal(regional.home_score>regional.away_score?regional.home_team_id:regional.away_team_id,entry.winner);
}
const canonical=id=>id==='queanbeyan_Prem'?'queanbeyan_prem':id;
for(const m of eligible)for(const raw of [m.home_team_id,m.away_team_id]){
 const id=canonical(raw);
 if(!appearances.has(id))appearances.set(id,[]);
 appearances.get(id).push(m.match_id);
}
const score=elo=>100/(1+10**((1500-elo)/400));
for(const t of summary.teams){
 const points=history.by_team[t.team_id].history;
 assert.deepEqual(points.map(p=>p.match_id).sort(),(appearances.get(t.team_id)||[]).sort(),'Complete match Elo history '+t.team_id);
 assert(points.every(p=>Number.isFinite(p.elo)&&Number.isFinite(p.before_elo)&&Math.abs(p.wcr_rating-score(p.elo))<1e-9&&/^\d{4}-\d{2}-\d{2}$/.test(p.date)),'Valid Elo points '+t.team_id);
 assert(points.every((p,i)=>!i||(p.date>=points[i-1].date&&Math.abs(p.before_elo-points[i-1].elo)<1e-9)),'Continuous Elo '+t.team_id);
 assert(points.every(p=>p.weight===1),'No tier multipliers '+t.team_id);
 assert(points.every(p=>[p.pre_match_elo,p.offseason_delta,p.match_delta,p.championship_bonus,p.effective_k,p.gap_days].every(Number.isFinite)&&Math.abs(p.before_elo+p.offseason_delta-p.pre_match_elo)<1e-8&&Math.abs(p.pre_match_elo+p.match_delta-p.elo)<1e-8&&Math.abs(p.delta-p.offseason_delta-p.match_delta)<1e-8&&p.category===t.rugby_category&&(p.gap_days>90||p.offseason_delta===0)),'Recency accounting '+t.team_id);
 if(points.length){
  const seed=points[0].seed;
  assert(seed&&Number.isFinite(seed.initial_elo),'Initial seed evidence '+t.team_id);
  if(seed.predecessor_team_id){
   const previous=history.by_team[seed.predecessor_team_id].history.at(-1);
   assert.equal(t.predecessor_team_id,seed.predecessor_team_id);
   assert.equal(points[0].before_elo,previous.elo);
   assert.equal(seed.inherited_elo,previous.elo);
   assert.equal(points[0].gap_days,(Date.parse(points[0].date)-Date.parse(previous.date))/86400000);
   assert.equal(seed.initial_elo,history.by_team[seed.predecessor_team_id].history[0].seed.initial_elo);
  }else assert(Math.abs(seed.initial_elo-points[0].before_elo)<1e-9,'Initial seed balance '+t.team_id);
  assert.equal(seed.initial_elo,1500+seed.division_adjustment+seed.lsi);
  if(['rugbysa-premier-grade','rugbywa-premier-grade','dewar-shield'].includes(seed.seed_competition)){
   assert.equal(t.rugby_category,'club');
   assert.equal(seed.lsi,0,'Australian Tier 3 union strength '+t.team_id);
   assert.equal(seed.initial_elo,1500+seed.division_adjustment,'Tier 3 division seed '+t.team_id);
  }
  if(seed.seed_competition==='rugby-bundesliga'){
   assert.equal(t.rugby_category,'club');
   assert.equal(seed.lsi,-300,'Bundesliga-specific Tier 3 calibration '+t.team_id);
   assert.equal(seed.division_adjustment,0,'Bundesliga D1 division '+t.team_id);
   assert.equal(seed.initial_elo,1200,'Bundesliga starting balance '+t.team_id);
  }
  if(t.rugby_category==='professional'){
   const cid=seed.seed_competition;
   const tier1=['top-14','top-16','french-first-division','united-rugby-championship','prem-rugby'];
   const offset=cid==='japan-league-one-d1'?150:(tier1.includes(cid)||cid==='super-rugby'||(cid.startsWith('super-rugby-')&&cid!=='super-rugby-trans-tasman'))?300:0;
   assert.equal(seed.lsi,offset,'Professional tier seed '+t.team_id);
   assert(!['champions-cup','challenge-cup','super-rugby-trans-tasman'].includes(cid),'Cup cannot seed '+t.team_id);
  }
  assert(!points.slice(1).some(p=>p.seed),'No repeated seeding '+t.team_id);
  for(const p of points){
   const expectedDecay=(seed.initial_elo-p.before_elo)*(1-retention[t.rugby_category]**Math.min(1,Math.max(0,(p.gap_days-90)/90)));
   assert(Math.abs(p.offseason_delta-expectedDecay)<1e-8,'Offseason retention formula '+t.team_id+' '+p.match_id);
   const m=matchesById.get(p.match_id);assert(m,'History match '+p.match_id);
   const winner=m.home_score>m.away_score?canonical(m.home_team_id):m.away_score>m.home_score?canonical(m.away_team_id):null;
   const division=t.rugby_category==='professional'?'D1':String(m.level||'').trim().toUpperCase();
   const factor=prestige.get(m.competition_id)||1;
   assert.equal(p.championship_prestige,factor,'Championship prestige '+p.match_id);
   assert.equal(p.championship_bonus,m.is_grand_final&&winner===t.team_id?(finalBonus[division]||0)*factor:0,'Winner-only grand-final bonus '+t.team_id+' '+p.match_id);
  }
 }
 if(points.length){
  assert(Math.abs(t.global_rating-points.at(-1).elo)<1e-9,'Latest Elo '+t.team_id);
  assert(Math.abs(t.wcr_rating-points.at(-1).wcr_rating)<1e-9,'Graph/leaderboard rating parity '+t.team_id);
 }
}
const falcons=summary.teams.find(t=>t.team_id==='notre_dame_college_uni'),cavaliers=summary.teams.find(t=>t.team_id==='walsh_uni'),irish=summary.teams.find(t=>t.team_id==='notre_dame_uni');
assert.equal(falcons.status,'historical');assert.equal(falcons.rank,null);
assert.equal(falcons.successor_team_id,cavaliers.team_id);assert.equal(cavaliers.predecessor_team_id,falcons.team_id);
assert(cavaliers.rank>0);assert(!irish.predecessor_team_id&&!irish.successor_team_id);
assert(history.by_team[falcons.team_id].rank_history.every(p=>p.year<2024));
assert(records.every(m=>![m.home_team_id,m.away_team_id].includes(cavaliers.team_id)||m.date_utc>='2024-07-01'));
assert(records.every(m=>![m.home_team_id,m.away_team_id].includes(falcons.team_id)||m.date_utc<'2024-07-01'));
const lineageMatches=records.filter(m=>[m.home_team_id,m.away_team_id].some(id=>id===falcons.team_id||id===cavaliers.team_id));
assert.equal(new Set(lineageMatches.map(m=>JSON.stringify([m.date_utc,...[m.home_team_id,m.away_team_id].sort()]))).size,lineageMatches.length);
assert(eligible.some(m=>m.match_id==='RH-2023-0070'&&m.away_team_id===falcons.team_id&&m.is_grand_final));
assert(eligible.some(m=>m.match_id==='NCR-NAT-2026-D1-12-walsh-st_bonaventure'&&m.home_team_id===cavaliers.team_id&&m.is_grand_final));
assert(history.by_team.michigan_uni.history.length>1,'Michigan Elo history regression');
assert(eligible.every(r=>['played','scored-forfeit'].includes(r.match_status)),'Only completed eligible matches may enter Elo');
assert.equal(summary.professional.match_count,summary.match_counts.professional);
assert.equal(summary.ranking_scope,'rugby_category');
assert.equal(history.ranking_scope,summary.ranking_scope);
const teamCategory=new Map(summary.metadata.teams.map(t=>[t.team_id,t.rugby_category]));
for(const m of eligible)for(const tid of [m.home_team_id,m.away_team_id])
 assert.equal(teamCategory.get(canonical(tid)),m.rugby_category,'Cross-ladder match '+m.match_id);
for(const category of categories){
 const teams=summary.teams.filter(t=>t.rugby_category===category);
 const ordered=teams.filter(t=>t.rank!=null).sort((a,b)=>b.global_rating-a.global_rating||(a.team_id<b.team_id?-1:1));
 assert(ordered.length>0);
 ordered.forEach((t,i)=>assert.equal(t.rank,i+1,'Ladder position '+t.team_id));
 const years=new Map();
 for(const t of teams){
  const {history:points,rank_history:ranks}=history.by_team[t.team_id];
  assert(points.every(p=>p.pool===category),'Elo pool '+t.team_id);
  for(const {year,rank} of ranks){
   if(!years.has(year))years.set(year,[]);
   const point=points.findLast(p=>Number(p.date.slice(0,4))<=year);
   years.get(year).push({rank,elo:point.elo});
  }
 }
 for(const [year,rows] of years)rows.sort((a,b)=>b.elo-a.elo||a.rank-b.rank)
  .forEach((r,i)=>assert.equal(r.rank,i+1,category+' historical rank '+year));
}
const feeds={club:'data/browser-matches/club.json',collegiate:'data/browser-matches/collegiate.json','club_collegiate':'data/browser-matches/club-collegiate.json','professional':'data/browser-matches/professional.json'};
const archives=store.seasonArchives({records,context:table.context});
for(const [category,path] of Object.entries(feeds)){
 const feed=read(path), info=summary.match_views[category], expected=records.filter(r=>store.belongs(r,category));
 assert.equal(feed.revision,info.revision);assert.equal(feed.count,info.count);
 assert.deepEqual(store.validate(store.unpack(feed)),expected,'Lossless '+category+' feed');
 assert.deepEqual(feed.season_archives,archives,'Source archive parity');
 assert.equal(info.eligible_count,expected.filter(r=>r.rating_eligible).length);
}

// Profile presentation tests: run pure helpers without loading browser data.
const profileSource=fs.readFileSync('assets/profile.js','utf8');
const profileBoundary=profileSource.indexOf("\nconst host=document.getElementById('clubProfile'),slug=");
assert(profileBoundary>0);
const identity=vm.runInNewContext(profileSource.slice(0,profileBoundary)+'\n({crestColors,clubPalette,clubContrast,clubHero,clubProfileNav,clubLocation,chart})');
// A league/cup/league sequence is one line, and stale pool histories must not be joined.
const interleaved=[{"date":"2026-01-01","competition":"League","elo":1510,"before_elo":1500,"wcr_rating":51.4},{"date":"2026-01-02","competition":"Cup","elo":1520,"before_elo":1510,"wcr_rating":52.9},{"date":"2026-01-03","competition":"League","elo":1540,"before_elo":1520,"wcr_rating":55.7}];
const eloMarkup=identity.chart(interleaved);
assert.equal((eloMarkup.match(/<polyline/g)||[]).length,1);
assert(eloMarkup.includes('rating-chart-plot')&&eloMarkup.includes('viewBox="0 0 760 420"'));
const tall=identity.chart(interleaved,700,550);
assert(tall.includes('viewBox="0 0 700 550"')&&tall.includes('y1="518"')&&tall.includes('y="542"'));
const compact=identity.chart(interleaved,300,280);
assert(compact.includes('viewBox="0 0 300 280"')&&compact.includes('y1="248"')&&compact.includes('y="272"'));
assert(!/NaN|Infinity/.test(tall+compact));

assert.equal((eloMarkup.match(/<circle/g)||[]).length,0);
assert.equal((eloMarkup.match(/<rect /g)||[]).length,3);
assert.equal((eloMarkup.match(/>2026<\/text>/g)||[]).length,1);
assert(!/>2026-01-0[13]<\/text>/.test(eloMarkup));
const longHistory=interleaved.map((p,i)=>({...p,date:['2018-03-17','2022-07-01','2026-07-04'][i]}));
const years=identity.chart(longHistory,700,550);
assert(years.includes('>2018</text>')&&years.includes('>2026</text>')&&years.includes('>2022</text>'));
assert(!/>\d{4}-\d{2}-\d{2}<\/text>/.test(years));
assert(years.includes('2018-03-17 · League'));

assert(!/NaN|Infinity/.test(eloMarkup));
assert(eloMarkup.includes('League')&&eloMarkup.includes('Cup')&&eloMarkup.includes('>100</text>')&&eloMarkup.includes('>0</text>'));
assert(identity.chart([{date:'2026-01-01',pool:'old',elo:1500}]).includes('awaiting'));
assert(identity.chart([{elo:null},{elo:''}]).includes('Not enough'));
for(const {history:points} of Object.values(history.by_team)){
 const markup=identity.chart(points);
 assert.equal((markup.match(/<circle/g)||[]).length,0);
 assert.equal((markup.match(/<rect /g)||[]).length,points.length);
 assert.equal((markup.match(/<polyline/g)||[]).length,points.length>1?1:0);
 assert(!/NaN|Infinity/.test(markup));
}
const pixels=[];for(let i=0;i<180;i++)pixels.push(255,255,255,255);for(let i=0;i<100;i++)pixels.push(0,39,76,255);for(let i=0;i<65;i++)pixels.push(255,203,5,255);for(let i=0;i<100;i++)pixels.push(255,0,0,0);
const inferred=identity.crestColors(pixels);
assert.equal(inferred.primary,'#00274C');assert.equal(inferred.secondary,'#FFCB05');
assert.equal(identity.crestColors([255,255,255,255,255,0,0,0]).primary,'');
for(const primary_color of ['#fff','#000000','#FFCB05','#C8102E','#00274C','#00FF00','invalid']){
 const palette=identity.clubPalette({primary_color},inferred);
 assert(identity.clubContrast(palette.end,'#FFFFFF')>=5.5);
 assert(identity.clubContrast(palette.start,'#FFFFFF')>=4.5);
 assert(identity.clubContrast(palette.ink,'#FFFFFF')>=5);
 assert(identity.clubContrast(palette.accent,palette.end)>=3);
}
assert.equal(identity.clubPalette({primary_color:'#c10'},inferred).primary,'#CC1100');
assert.equal(identity.clubPalette({primary_color:'invalid'},{}).primary,'#334155');
const proHero=identity.clubHero({name:'Test <club>',country:'France',founded_date:'1900'}, {level:'pro',rank:3},null,'France','assets/logo.png');
assert(proHero.includes('Test &lt;club&gt;')&&proHero.includes('Professional rugby')&&proHero.includes('#3 professional rank')&&proHero.includes('Est. 1900'));
const uniHero=identity.clubHero({name:'University',country:'USA'}, {rugby_category:'collegiate',rank:null},null,'USA','');
assert(uniHero.includes('Collegiate rugby')&&uniHero.includes('Not globally ranked')&&!uniHero.includes('<img'));
const area=identity.clubLocation({name:'Example',city:'Hamilton',country:'New Zealand'});
assert(area.includes('area map')&&!area.includes('marker=')&&!area.includes('Get directions'));
const ground=identity.clubLocation({name:'Example',city:'Hamilton',country:'New Zealand',latitude:-37.8,longitude:175.28});
assert(ground.includes('home ground map')&&ground.includes('marker='));
for(const id of ['club-overview','club-story','club-rankings','club-results','club-information','club-location'])assert(identity.clubProfileNav().includes('href="#'+id+'"')&&profileSource.includes('id="'+id+'"'));

const calls=[];
const sandbox={window:{},console,URL,document:{baseURI:'https://test.invalid/'},fetch:async url=>{
 const p=String(url).replace(/^\.\.\//,'');
 assert(['data/summary.json','data/matches.json','data/ranking-history.json',...Object.values(feeds)].includes(p),'Unexpected fetch '+p);
 calls.push(p);return {ok:true,json:async()=>read(p)};
}};
for(const f of ['assets/match-store.js','assets/team-data.js','assets/pro-data.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),sandbox);
(async()=>{
 const {XVN,WCRPro}=sandbox.window;
 await require('./test-ncr-championship.cjs').run();
 await require('./test-usa-club.cjs').run();
 const fiji=records.filter(m=>m.competition_id==='fiji-skipper-cup'&&String(m.season)==='2026');
 const fijiRegular=fiji.filter(m=>m.stage==='regular');
 const fijiTeams=new Set(summary.metadata.memberships.filter(m=>m.competition_id==='fiji-skipper-cup'&&String(m.season)==='2026').map(m=>m.team_id));
 assert.equal(fijiTeams.size,12);assert.equal(fiji.length,73);assert.equal(fijiRegular.length,66);
 assert.equal(new Set(fijiRegular.map(m=>[m.home_team_id,m.away_team_id].sort().join('|'))).size,66);
 for(const round of Array.from({length:11},(_,i)=>'Round '+(i+1))){
  const games=fijiRegular.filter(m=>m.source_round===round);
  assert.equal(games.length,6);assert.equal(new Set(games.flatMap(m=>[m.home_team_id,m.away_team_id])).size,12);
 }
 const fijiTable=sandbox.window.WCRMatchStore.seasonTables(fiji,'fiji-skipper-cup');
 assert.equal(fijiTable.length,1);assert.equal(fijiTable[0].rows.length,12);assert(fijiTable[0].rows.every(t=>t.p===11));
 assert.equal(fijiTable[0].complete,false);
 const fijiFinal=fiji.filter(m=>m.is_grand_final);assert.equal(fijiFinal.length,1);
 assert.equal(fijiFinal[0].home_team_id,'nadroga_prem');assert.equal(fijiFinal[0].home_score,24);assert.equal(fijiFinal[0].away_score,22);
 for(const id of fijiTeams)assert(summary.teams.some(t=>t.team_id===id&&t.rugby_category==='club'&&t.rank>0));
 assert(XVN.premierDivision('D1',{rugby_category:'club',country:'Fiji'}));
 assert(XVN.conferences.some(c=>c.parent_conference_id==='northwest-collegiate-rugby'));
 const inherited=XVN.inheritTeamLogos([
  {team_id:'first',team_role:'flagship',rugby_category:'club',country:'USA',logo:'first.png'},
  {team_id:'second',parent_team_id:'first',team_role:'additional',rugby_category:'club',country:'USA',logo:''},
  {team_id:'third',parent_team_id:'first',team_role:'development',rugby_category:'club',country:'USA',logo:'old.png'},
  {team_id:'other',parent_team_id:'first',team_role:'additional',rugby_category:'collegiate',country:'USA',logo:'other.png'},
  {team_id:'orphan',parent_team_id:'missing',team_role:'additional',rugby_category:'club',country:'USA',logo:'own.png'}
 ]);
 assert.deepEqual(Array.from(inherited,t=>t.logo),['first.png','first.png','first.png','other.png','own.png']);
 const crestRows=XVN.inheritTeamLogos(summary.metadata.teams), crestById=new Map(crestRows.map(t=>[t.team_id,t]));
 for(const row of crestRows){
  const parent=crestById.get(row.parent_team_id);
  if(['additional','development'].includes(row.team_role)&&parent&&parent!==row&&parent.rugby_category===row.rugby_category&&parent.country===row.country&&parent.logo)assert.equal(row.logo,parent.logo,'Reserve crest '+row.team_id);
 }

 for(const [old,id] of Object.entries({"Midwest D1A":"craa-d1a-midwest","Rugby East D1A":"craa-d1a-rugby-east","Northern California D1AA":"craa-d1aa-northern-california","Southwest D1AA":"craa-d1aa-southwest","Northwest D1AA":"craa-d1aa-northwest","Heart of America D1AA":"craa-d1aa-heart-of-america","Gateway Rugby D2":"ncr-gateway-d2","Allegheny Rugby Union D2":"ncr-allegheny-d2","Red River D1A":"craa-d1a-red-river"}))assert.equal(XVN.sourceLeagueIds[old],id,'Historical competition label lookup');
 const named=summary.metadata.competitions.filter(c=>Object.values({"Midwest D1A":"craa-d1a-midwest","Rugby East D1A":"craa-d1a-rugby-east","Northern California D1AA":"craa-d1aa-northern-california","Southwest D1AA":"craa-d1aa-southwest","Northwest D1AA":"craa-d1aa-northwest","Heart of America D1AA":"craa-d1aa-heart-of-america","Gateway Rugby D2":"ncr-gateway-d2","Allegheny Rugby Union D2":"ncr-allegheny-d2","Red River D1A":"craa-d1a-red-river"}).includes(c.competition_id));assert.equal(named.length,9);assert(named.every(c=>! /\sD[123]A{0,2}$/i.test(c.competition_name)),'Public collegiate competition names omit division suffixes');
 assert.equal(XVN.competitionKey('craa-d1aa-national-championship'),'craa-d1a-national-championship');
 const bracketSandbox={};vm.runInNewContext(fs.readFileSync('assets/championship-divisions.js','utf8'),bracketSandbox);
 const partial=records.filter(m=>['CRAA-ADD-2026-0008','RX-CRAA-20261209-0056'].includes(m.match_id));const d1aa=bracketSandbox.WCRD1AABracket.seasonBracket(partial,'2026');assert.equal(d1aa.rows.length,2);assert.equal(d1aa.champion,'');assert.equal(d1aa.next.size,0);
 for(const id of ['french-first-division','top-16','top-14'])assert.equal(WCRPro.family(id),'top-14');
 assert.equal(WCRPro.family('super-rugby-12'),'super-rugby-pacific');
 assert.equal(WCRPro.family('prem-rugby'),'prem-rugby');
 const french=eligible.filter(r=>r.rugby_category==='professional'&&WCRPro.family(r.competition_id)==='top-14');
 const fc=summary.professional.coverage['top-14'];
 assert.equal(fc.matches,french.length,'French lineage coverage');
 for(const season of new Set(french.map(r=>String(r.season))))assert.equal(fc.seasons[season].matches,french.filter(r=>String(r.season)===season).length);
 assert(!summary.professional.coverage['top-16']&&!summary.professional.coverage['french-first-division'],'No separate historical French pools');
 for(const id of ['top-16','french-first-division'])assert(french.some(r=>r.competition_id===id),'Historical source IDs preserved');
 const [c,p]=await Promise.all([XVN.load('',{includeMatches:false}),WCRPro.loadSummary()]);
 const n=summary.match_counts.club+summary.match_counts.collegiate;
 assert.equal(c.teams.length,summary.teams.filter(t=>t.rugby_category!=='professional').length);
 assert.equal(p.teams.length,summary.teams.filter(t=>t.rugby_category==='professional').length);
 for(const team of [c.teams.find(t=>t.team_id==='michigan_uni'),p.teams.find(t=>t.team_id==='pro_crusaders')]){assert(team?.story_title);assert(team?.story_text);assert(team?.story_sources?.startsWith('https://'));}
 for(const t of summary.metadata.teams.filter(t=>t.story_text)){assert(t.story_title&&t.story_sources&&t.story_sources.split(/\s*;\s*/).every(u=>/^https:\/\//.test(u)));assert(t.story_text.trim().split(/\s+/).length<=65);}
 for(const [id,date] of [['michigan_uni','1959'],['california_uni','1882'],['waiuku_prem','1956-03-05']]){const t=c.teams.find(t=>t.team_id===id);assert.equal(t?.founded_date,date);assert(t?.founded_source?.startsWith('https://'));}
 const bath=p.teams.find(t=>t.team_id==='pro_bath');assert.equal(bath?.founded_date,'1865');assert(bath?.founded_source?.startsWith('https://'));
 for(const t of summary.metadata.teams){assert(!t.founded_date||(/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(t.founded_date)&&/^https:\/\//.test(t.founded_source)),'Sourced founding date '+t.team_id);}

 // SRA: verify the same generated professional feed used by both competition and directory maps.
 {
  const ctx={};
  vm.runInNewContext(fs.readFileSync('assets/pro-competition-map.js','utf8'),ctx);
  const map=ctx.WCRProMap,id='sra',coverage=p.coverage[id];
  const expected2026=['pro_sra_capibaras','pro_sra_cobras','pro_sra_dogos','pro_sra_pampas','pro_sra_penarol','pro_sra_selknam','pro_sra_tarucas','pro_sra_yacare'];
  const historical=['pro_sra_cafeteros','pro_sra_jaguares_xv','pro_mlr_colorado_raptors'];
  const directory=p.teams.filter(t=>WCRPro.family(t.competition_id)===id||(p.membership[t.team_id]||[]).includes(id));
  assert.deepEqual(Array.from(coverage.seasons['2026'].teams).sort(),expected2026.slice().sort(),'SRA 2026 competition membership');
  const required=[...expected2026,...historical];
  for(const teamId of required){
   const team=directory.find(t=>t.team_id===teamId);
   assert(team?.stadium&&team.street_address&&/^https:\/\//.test(team.location_source),teamId+' sourced professional ground/complex address');
   assert(map.locations([team]).groups.length===1,teamId+' professional directory map pin');
  }
  for(const teamId of ['pro_sra_cafeteros','pro_sra_jaguares_xv']){
   const team=directory.find(t=>t.team_id===teamId);
   assert.equal(team.status,'historical');
   assert(/historical training base/i.test(team.stadium),teamId+' training base clearly distinguished');
   const el={},note={},list={};
   map.render(el,[team],note,list);
   assert(list.innerHTML.includes('historical training base'),teamId+' training label in map fallback');
  }
  for(const [season,stats] of Object.entries(coverage.seasons)){
   const ids=new Set(stats.teams);
   const teams=directory.filter(t=>ids.has(t.team_id));
   assert.equal(teams.length,ids.size,'SRA '+season+' teams available to the map');
   // Guard the recorded 2020–2026 archive without assuming later seasons use the same venues.
   if(Number(season)<=2026){
    const points=map.locations(teams);
    assert.equal(points.missing.length,0,'SRA '+season+' missing map locations');
    assert.equal(points.groups.flatMap(g=>g.teams).length,teams.length);
   }
  }
  for(const path of ['pro-clubs.html','pro-league-sra.html']){
   const html=fs.readFileSync(path,'utf8');
   assert(html.includes('leaflet.css')&&html.includes('leaflet.js')&&html.indexOf('pro-competition-map.js')<html.indexOf('assets/levels.js'),path+' shared professional map');
  }
 }
 assert.equal(c.matchCount,n);assert.equal(p.match_count,summary.match_counts.professional);
 assert.deepEqual(calls,['data/summary.json']);
 const [full,fullPro]=await Promise.all([XVN.load('',{includeHistory:true}),WCRPro.load()]);
 for(const category of ['club','collegiate']){
  const view=await XVN.load('',{category,includeHistory:true});
  assert.equal(view.matches.length,summary.match_counts[category]);
  assert.equal(view.matchCount,view.matches.length);
  for(const rows of [view.matches,view.teams,view.metaRows,view.competitions,view.sourceCompetitions])
   assert(rows.length&&rows.every(r=>r.rugby_category===category),'Scoped '+category+' feed');
  assert(view.teamCompetitions.every(m=>teamCategory.get(m.team_id)===category&&view.competitionsById.has(m.competition_id)));
  if(category==='club'){
   assert(!view.competitions.some(c=>c.competition_id==='usa-michigan-historical-xvs'),'Michigan archive is not a public competition');
   assert(view.competitionsById.has('usa-michigan-historical-xvs'),'Michigan archive source metadata remains available');
  }
  assert.equal(view.byId.has('life_uni'),category==='collegiate');
  assert.equal(view.byId.has('life_university_prem'),category==='club');
  assert(view.profileReference(category==='club'?'life_uni':'life_university_prem').slug);
 }
 assert.equal(full.matches.length,n);assert.equal(fullPro.matches.length,summary.match_counts.professional);
 // International club tour exhibitions are comparison-only. Opt-in pages can display
 // scored exhibitions without admitting unrelated unrated records or altering Elo.
 {
  const view=await XVN.load('',{category:'club',includeExhibitions:true});
  const id='club-international-exhibitions',ex=view.matches.filter(m=>m.competition_id===id);
  const target=ex.filter(m=>['EXH-CLUB-2026-0001','EXH-CLUB-2026-0002'].includes(m.match_id));
  assert.equal(target.length,2);
  assert(target.every(m=>m.stage==='exhibition'&&!m.rating_eligible&&m.match_status==='played'));
  assert(!full.matches.some(m=>m.competition_id===id));
  assert(!view.competitions.some(c=>c.competition_id===id)&&view.competitionsById.has(id));
  assert(!view.teamCompetitions.some(m=>m.competition_id===id));
  assert.equal(view.matchCount,summary.match_counts.club);
  assert.equal(view.matches.length,view.matchCount+ex.length);
  assert(ex.every(m=>store.resultStages(ex)(m)==='Exhibition'));
  assert.equal(store.seasonTables(ex,id).length,0);
  const first=target.find(m=>m.match_id==='EXH-CLUB-2026-0001'),second=target.find(m=>m.match_id==='EXH-CLUB-2026-0002');
  assert.equal(first.date_utc,'2026-09-12');assert.equal(first.home_score,19);assert.equal(first.away_score,66);
  assert.equal(second.date_utc,null);assert.equal(second.home_score,3);assert.equal(second.away_score,27);
  assert.equal(store.formatResultDate(second.date_source),'September 2026 (day unconfirmed)');
  const souths=XVN.matchesForTeam(view,'sa_southern_suburbs_prem').filter(m=>m.exhibition);
  assert.equal(souths.filter(m=>['66–19','27–3'].includes(m.score)).length,2);
  assert(souths.every(m=>m.match_label.includes('Unrated')));
  for(const team of [first.home_team_id,first.away_team_id,second.home_team_id])
   assert(!history.by_team[team].history.some(m=>m.competition_id===id));
 }
 assert.equal(full.matchCompetitions.length,eligible.filter(r=>r.rugby_category!=='professional').reduce((n,r)=>n+(r.competition_associations||[]).length,0));
 assert.equal(full.seasonArchives['2020'].status,'abandoned');
 assert.equal(full.seasonArchives['2022'].defaults.length,4);
 assert(fullPro.teams.some(t=>t.history?.length));
 assert.equal(calls.filter(p=>p==='data/matches.json').length,0,'Normal pages must not fetch full master');
 for(const path of Object.values(feeds))assert.equal(calls.filter(p=>p===path).length,1);
 const plain=x=>JSON.parse(JSON.stringify(x));
 const order=(a,b)=>String(b.date_utc||b.date_source||'').localeCompare(String(a.date_utc||a.date_source||''))||a.match_id.localeCompare(b.match_id);
 assert.deepEqual(plain(full.matches),eligible.filter(r=>r.rugby_category!=='professional').sort(order));
 assert.deepEqual(plain(fullPro.matches),eligible.filter(r=>r.rugby_category==='professional').sort(order));
 assert.deepEqual(plain(full.seasonArchives),archives);
 // Check fallback against an older summary, an absent feed, and a mismatched revision.
 for(const category of categories)for(const mode of ['old-summary','missing-feed','stale-feed']){
  const seen=[],fallback={window:{},console:{warn(){}},URL,document:{baseURI:'https://test.invalid/'},fetch:async p=>{
   seen.push(p);
   if(p===feeds[category]&&mode==='missing-feed')return {ok:false};
   return {ok:true,json:async()=>{
    const data=read(p);
    if(p==='data/summary.json'&&mode==='old-summary')delete data.match_views;
    if(p===feeds[category]&&mode==='stale-feed')data.revision='stale';
    return data;
   }};
  }};
  vm.runInNewContext(fs.readFileSync('assets/match-store.js','utf8'),fallback);
  const result=await fallback.window.WCRMatchStore.view('',{category,includeMatches:true});
  assert.deepEqual(plain(result.matches),eligible.filter(m=>m.rugby_category===category).sort(order));
  assert.deepEqual(plain(result.seasonArchives),archives);
  assert.equal(seen.filter(p=>p==='data/matches.json').length,1,'Fallback '+mode);
 }
 assert.equal(calls.filter(p=>p==='data/ranking-history.json').length,1);
 console.log('PASS: unified record schema, ranking snapshots, eligibility, source season data and category feeds, cache and compatibility fallback');
})().catch(e=>{console.error(e);process.exitCode=1;});


// Collegiate competition maps distinguish sourced grounds and campus references.
{
 const mapContext={};
 vm.runInNewContext(fs.readFileSync('assets/pro-competition-map.js','utf8'),mapContext);
 const map=mapContext.WCRProMap;
 const field={team_id:'field',name:'Field team',stadium:'Ground',latitude:'40',longitude:'-80'};
 const campus={team_id:'campus',name:'Campus team',stadium:'Known venue',campus_latitude:'40',campus_longitude:'-80',campus_location_source:'https://example.org/campus'};
 const invalid={team_id:'invalid',name:'Invalid',stadium:'Invalid',latitude:'',longitude:'-80',campus_latitude:'40',campus_longitude:'-80'};
 const standard=map.locations([field,campus,invalid]);
 assert.equal(standard.groups.length,1);assert.equal(standard.missing.length,2);
 const collegiate=map.locations([field,campus,invalid],{includeCampus:true});
 assert.equal(collegiate.groups.length,2);assert.equal(collegiate.missing.length,1);
 assert.equal(collegiate.groups.find(g=>g.kind==='campus').teams[0].team_id,'campus');
 const el={},note={},list={};map.render(el,[field,campus,invalid],note,list,{includeCampus:true,profile:t=>'../clubs/'+t.team_id+'.html'});
 assert(note.textContent.includes('2 of 3 teams mapped')&&note.textContent.includes('1 campus reference.'));
 assert(list.innerHTML.includes('Campus reference (not a rugby ground)')&&list.innerHTML.includes('Invalid'));
 // Scope remains the public pages, with all historical competition aliases preserved.
 const target=['ncr-allegheny-d2','ncr-arc-d1','ncr-big-ten-d1','ncr-big-rivers-d1','craa-d1a-california','ncr-gateway-d2','ncr-great-lakes','ncr-great-midwest-d2','ncr-gprc-d1aa','craa-d1aa-heart-of-america','ncr-high-peaks','ncr-lake-effect','ncr-liberty-d1'];
 for(const id of target){
  const html=fs.readFileSync('leagues/'+id+'.html','utf8');
  assert(html.includes('data-campus-references="true"')&&html.includes('competitionMapNote')&&html.includes('competitionMapMissing')&&html.includes('leaflet.css')&&html.includes('leaflet.js')&&html.indexOf('pro-competition-map.js')<html.indexOf('assets/league.js'),id+' shared map assets');
 }
 // Great Plains 2026: all seven requested teams have sourced ground/complex coordinates.
 const greatPlainsIds=['oklahoma_uni','kansas_state_uni','missouri_uni','arkansas_uni','kansas_uni','oklahoma_state_uni','nebraska_uni'];
 const greatPlainsMembers=new Set(summary.metadata.memberships.filter(m=>m.competition_id==='ncr-gprc-d1aa'&&String(m.season)==='2026').map(m=>m.team_id));
 const greatPlainsTeams=greatPlainsIds.map(id=>{
  assert(greatPlainsMembers.has(id),id+' Great Plains 2026 membership');
  const team=summary.metadata.teams.find(t=>t.team_id===id);
  assert(team?.street_address&&team.location_source,id+' sourced Great Plains ground address');
  return {...team,name:team.team_name};
 });
 const greatPlainsLocations=map.locations(greatPlainsTeams,{includeCampus:true});
 assert.equal(greatPlainsLocations.missing.length,0);
 assert.equal(greatPlainsLocations.groups.length,7);
 assert(greatPlainsLocations.groups.every(g=>g.kind==='ground'),'Great Plains pins use actual ground or sports-complex coordinates');
 // Heart of America 2026: prefer sourced rugby facilities; allow a future UHSP ground upgrade.
 const hoaIds=['iowa_state_uni','principia_uni','iowa_uni','minnesota_uni','wayne_state_college_uni','kansas_state_uni','nebraska_uni','kansas_uni','arkansas_uni','oklahoma_uni','missouri_uni','oklahoma_state_uni','uhsp_uni'];
 const hoaMembers=new Set(summary.metadata.memberships.filter(m=>m.competition_id==='craa-d1aa-heart-of-america'&&String(m.season)==='2026').map(m=>m.team_id));
 const hoaTeams=hoaIds.map(id=>{
  assert(hoaMembers.has(id),id+' Heart of America 2026 membership');
  const team=summary.metadata.teams.find(t=>t.team_id===id);
  assert(team?.street_address&&team.location_source,id+' sourced Heart of America address');
  return {...team,name:team.team_name};
 });
 const hoaLocations=map.locations(hoaTeams,{includeCampus:true});
 assert.equal(hoaLocations.missing.length,0);
 assert.equal(hoaLocations.groups.flatMap(g=>g.teams).length,13);
 assert(hoaLocations.groups.filter(g=>g.kind==='campus').flatMap(g=>g.teams).every(t=>t.team_id==='uhsp_uni'),'Only UHSP may use a campus reference');
 // High Peaks: every historically recorded membership is mapped using a sourced ground or explicit campus reference.
 const hpMembers=summary.metadata.memberships.filter(m=>m.competition_id==='ncr-high-peaks');
 const hpIds=[...new Set(hpMembers.map(m=>m.team_id))];
 assert.equal(hpIds.length,13,'High Peaks distinct recorded programmes');
 for(const [season,count] of [['2023',2],['2024',12],['2025',10],['2026',9]]){
  const ids=[...new Set(hpMembers.filter(m=>String(m.season)===season).map(m=>m.team_id))];
  assert.equal(ids.length,count,'High Peaks '+season+' membership');
  const teams=ids.map(id=>{
   const team=summary.metadata.teams.find(t=>t.team_id===id);
   assert(team?.street_address&&team.location_source,id+' sourced High Peaks address');
   return {...team,name:team.team_name};
  });
  const locations=map.locations(teams,{includeCampus:true});
  assert.equal(locations.missing.length,0,'High Peaks '+season+' unmapped teams');
  assert.equal(locations.groups.flatMap(g=>g.teams).length,count);
  for(const g of locations.groups.filter(g=>g.kind==='campus')){
   for(const t of g.teams)assert(!String(t.latitude??'').trim()&&!String(t.longitude??'').trim()&&t.campus_location_source,t.team_id+' campus coordinate not misrepresented as ground');
  }
 }
 // Lake Effect 2026: every recorded programme maps with a sourced ground or campus point.
 const lakeIds=['alfred_uni','colgate_uni','rochester_uni','ithaca_uni','suny_brockport_uni','suny_geneseo_uni','buffalo_state_uni','le_moyne_uni'];
 const lakeMembers=new Set(summary.metadata.memberships.filter(m=>m.competition_id==='ncr-lake-effect'&&String(m.season)==='2026').map(m=>m.team_id));
 assert.equal(lakeMembers.size,lakeIds.length,'Lake Effect 2026 recorded membership');
 const lakeTeams=lakeIds.map(id=>{
  assert(lakeMembers.has(id),id+' Lake Effect membership');
  const team=summary.metadata.teams.find(t=>t.team_id===id);
  assert(team?.street_address&&team.location_source,id+' sourced Lake Effect address');
  return {...team,name:team.team_name};
 });
 const lakeLocations=map.locations(lakeTeams,{includeCampus:true});
 assert.equal(lakeLocations.missing.length,0,'Lake Effect 2026 unmapped teams');
 assert.equal(lakeLocations.groups.flatMap(g=>g.teams).length,lakeIds.length);
 for(const id of ['alfred_uni','suny_geneseo_uni','le_moyne_uni'])assert(lakeLocations.groups.some(g=>g.kind==='ground'&&g.teams.some(t=>t.team_id===id)),id+' sourced rugby ground or sports complex');
 for(const g of lakeLocations.groups.filter(g=>g.kind==='campus')){
  for(const t of g.teams)assert(!String(t.latitude??'').trim()&&!String(t.longitude??'').trim()&&t.campus_location_source,t.team_id+' campus coordinate not misrepresented as ground');
 }
 // Liberty: all recorded seasons, including the 29 current programmes.
 const libertyMembers=summary.metadata.memberships.filter(m=>m.competition_id==='ncr-liberty-d1');
 const libertyIds=[...new Set(libertyMembers.map(m=>m.team_id))];
 assert.equal(libertyIds.length,35,'Liberty distinct recorded programmes');
 for(const [season,count] of [['2017',17],['2018',20],['2019',20],['2023',4],['2024',1],['2026',29]]){
  const ids=[...new Set(libertyMembers.filter(m=>String(m.season)===season).map(m=>m.team_id))];
  assert.equal(ids.length,count,'Liberty '+season+' membership');
  const teams=ids.map(id=>{
   const team=summary.metadata.teams.find(t=>t.team_id===id);
   assert(team?.street_address&&team.location_source,id+' sourced Liberty address');
   return {...team,name:team.team_name};
  });
  const locations=map.locations(teams,{includeCampus:true});
  assert.equal(locations.missing.length,0,'Liberty '+season+' unmapped teams');
  assert.equal(locations.groups.flatMap(g=>g.teams).length,count);
  for(const g of locations.groups.filter(g=>g.kind==='campus')){
   for(const t of g.teams)assert(!String(t.latitude??'').trim()&&!String(t.longitude??'').trim()&&t.campus_location_source,t.team_id+' campus coordinate not misrepresented as ground');
  }
 }
 for(const id of ['delaware_uni','tufts_uni','nazareth_uni','syracuse_uni','suny_cortland_uni']){
  const t=summary.metadata.teams.find(t=>t.team_id===id);
  assert(map.locations([t],{includeCampus:true}).groups.some(g=>g.kind==='ground'),id+' sourced rugby ground or sports complex');
 }
 const actual=summary.metadata.teams.filter(t=>t.campus_location_source);
 for(const t of actual){
  assert.equal(t.rugby_category,'collegiate');
  assert(Number.isFinite(Number(t.campus_latitude))&&Number.isFinite(Number(t.campus_longitude))&&String(t.campus_latitude).trim()&&String(t.campus_longitude).trim(),t.team_id+' valid campus reference');
 }
}
