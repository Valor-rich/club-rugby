const esc=s=>XVN.escape(s);
const resultTeamLink=(data,id,links,label)=>{const t=data.byId.get(XVN.key(id)),name=esc(label||XVN.teamName(data,id));const path=links?.get(XVN.key(id));if(path)return '<a href="'+esc(path)+'">'+name+'</a>';return t?.slug?'<a href="../clubs/'+encodeURIComponent(t.slug)+'.html">'+name+'</a>':name;};
const smallLogoAttrs=src=>window.WCRLogo?.attrs(src)||'src="'+esc(src)+'" loading="lazy" decoding="async"';
const initials=s=>String(s||'XV').trim().split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const safeUrl=v=>{const s=String(v||'').trim();if(!s)return '';try{const u=new URL(s.startsWith('http://')||s.startsWith('https://')?s:'https://'+s);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}};
const divisionLabel=v=>{if(v==='Provincial')return 'Provincial qualifiers';const n=String(v||'').replace(/^D/i,'');return n?'Division '+n:'—';};
const usaPage=!!document.getElementById('usaCompetition');
// RugbyArchive supplied aggregate ladders only. Preserve points and order independently of Elo.
const tooheysArchiveTables={
 2004:[
  ["randwick_prem","Randwick",63,12,0,0,624,176,11],
  ["eastwood_prem","Eastwood",51,9,0,3,465,244,11],
  ["manly_prem","Manly",44,8,0,4,391,265,8],
  ["canberra_vikings_prem","Canberra Vikings",42,7,0,5,415,260,10],
  ["sydney_university_prem","Sydney University",42,7,0,5,420,278,10],
  ["westharbour_prem","West Harbour",39,7,0,5,428,323,7],
  ["warringah_prem","Warringah",39,7,0,5,341,259,7],
  ["eastern_suburbs_prem","Eastern Suburbs",36,6,0,6,338,296,8],
  ["northern_suburbs_prem","Northern Suburbs",27,4,0,8,268,426,7],
  ["gordon_prem","Gordon",25,4,0,8,298,377,5],
  ["two_blues_prem","Parramatta",24,4,0,8,261,477,4],
  ["southern_districts_prem","Southern Districts",18,3,0,9,229,453,2],
  ["penrith_emus_prem","Penrith",6,0,0,12,122,766,2]
 ],
 2005:[
  ["sydney_university_prem","Sydney University",57,11,0,1,470,193,9],
  ["manly_prem","Manly",47,8,1,3,380,272,9],
  ["eastwood_prem","Eastwood",47,8,0,4,458,313,11],
  ["warringah_prem","Warringah",45,8,1,3,358,215,7],
  ["eastern_suburbs_prem","Eastern Suburbs",45,8,1,3,339,308,7],
  ["canberra_vikings_prem","Canberra Vikings",42,7,1,4,353,243,8],
  ["randwick_prem","Randwick",41,7,0,5,318,305,9],
  ["westharbour_prem","West Harbour",37,5,0,7,365,371,13],
  ["two_blues_prem","Parramatta",29,5,0,7,248,344,5],
  ["southern_districts_prem","Southern Districts",26,3,1,8,267,302,8],
  ["northern_suburbs_prem","Northern Suburbs",17,2,1,9,239,445,3],
  ["gordon_prem","Gordon",17,2,0,10,231,408,5],
  ["penrith_emus_prem","Penrith",11,1,0,11,201,508,3]
 ]
};
function showTooheysArchive(panel,season,team){
 const rows=tooheysArchiveTables[season];
 if(!panel||!rows)return;
 panel.hidden=false;
 panel.innerHTML='<h2>'+esc(season)+' regular-season ladder</h2><p class="small">RugbyArchive standings. Only finals series matches are available for individual results and ratings.</p>'+
 '<div class="table-wrap" tabindex="0" style="overflow-x:auto"><table><thead><tr>'+
 ['Pos','Club','Pts','P','W','D','L','F','A','+/−','TB','LB'].map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
 rows.map(([key,name,pts,w,d,l,pf,pa,tb],i)=>'<tr><td>'+(i+1)+'</td><td>'+team(key,name)+'</td>'+
 [pts,w+d+l,w,d,l,pf,pa,pf-pa,tb,0].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
// Shared profiles need matches from both source competitions.
const sydneyId='sru-shute-shield',tooheysId='sru-tooheys-new-cup';
const leagueData=()=>XVN.load('../');
const profileId=document.getElementById('leagueRows')?.dataset.competition;
if(profileId==='aru-gallaher-shield'){
 const target=new URL('auckland-club-rugby.html',location.href);
 target.search=location.search;target.hash=location.hash;target.searchParams.set('division','D1');
 location.replace(target.href);
}else{
(profileId!==sydneyId&&profileId!=='auckland-club-rugby'&&window.WCRMatchStore?.profile?window.WCRMatchStore.profile('league',leagueData):leagueData()).then(async data=>{
 const body=document.getElementById('leagueRows'),id=XVN.competitionKey(body?.dataset.competition);if(!body||!id)return;
 const parent=XVN.conferences?.find(p=>p.children.includes(id));
 if(parent){
  const query=new URLSearchParams(location.search);
  query.set('body',data.competitionsById.get(id).governing_body);
  return location.replace(parent.parent_conference_id+'.html?'+query+location.hash);
 }
 const acr=id==='auckland-club-rugby',canterbury=id==='crfu-bascik-transport-cup';
 const sydney=id===sydneyId;
 const belongs=m=>(sydney&&m.competition_id===tooheysId)||XVN.competitionKey(m.competition_id||XVN.sourceLeagueIds[m.league_id])===id||(acr&&m.competition_id==='aru-gallaher-shield');
 const archives=acr?data.seasonArchives||{}:{};
 let comp=data.competitionsById.get(id);
 if(!comp)throw Error('Competition not found in competitions_meta.csv');
 if(sydney)comp={...comp,description:comp.description+' The Tooheys New Cup was a separate premiership from 2002 to 2006. Select its tab for the recorded 2004–2006 seasons.'};
 if(acr)comp={...comp,description:'Auckland senior club rugby, including the Premier Gallaher Shield, lower divisions, AR Cup and preseason knockouts.',format:'Premier, lower divisions and knockout competitions'};
 if(canterbury)comp={...comp,description:'Canterbury senior club rugby. Select Metro or Country to explore recorded seasons.',format:'Metro and Country club rugby'};
 document.title=comp.competition_name+' | World Club Rugby';
 const heading=document.getElementById('competitionName');
 if(heading)heading.textContent=comp.competition_name; const conf=heading?.parentNode.querySelector('.eyebrow'); if(conf&&!usaPage)conf.textContent=[comp.city,comp.country].filter(Boolean).join(', ');
 const description=document.getElementById('competitionDescription');if(description){description.textContent=comp.description||'Competition information will be added soon.';if(['craa-d1a-california','craa-d1a-rocky-mountain'].includes(id)){const a=document.createElement('a');a.href='craa-d1a-pac.html';a.textContent=' Historical PAC Rugby archive';description.append(a);}}
 // Collegiate competition profiles use the same standalone crest as their directory cards.
 if(comp.rugby_category==='collegiate'&&heading){
  const hero=heading.closest('.competition-hero');
  if(hero){
   const logo=document.createElement('img');
   const path=String(comp.logo||'').trim().replace(/^(?:\.\/|\/)/,'');
   const fallback='../assets/wcr-collegiate.png';
   logo.className='collegiate-profile-crest';
   logo.alt='';
   logo.width=176;logo.height=176;
   logo.onerror=()=>{logo.onerror=null;logo.src=fallback;};
   logo.src=path?'../'+path:fallback;
   hero.classList.add('collegiate-profile-hero');
   hero.prepend(logo);
  }
 }
 const website=safeUrl(comp.website);
 const fields=[['Union',comp.union],['City',comp.city],['Region',comp.region],['State',comp.state],['Country',comp.country],['Format',comp.format],['Official website',website?'<a href="'+esc(website)+'" target="_blank" rel="noopener noreferrer">Visit website ↗</a>':'']];
 const map=document.getElementById('competitionMap');const interactive=map?.classList.contains('wcr-interactive-map'),includeCampus=map?.dataset.campusReferences==='true';const cityMap=interactive?document.getElementById('cityMap'):map;
 if(cityMap){const query=[comp.city,comp.country].filter(Boolean).join(', ');cityMap.innerHTML='<iframe loading="lazy" title="Map of '+esc(query)+'" src="https://www.google.com/maps?q='+encodeURIComponent(query)+'&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';} const facts=document.getElementById('competitionFacts');if(facts)facts.innerHTML=fields.filter(([,v])=>String(v||'').trim()).map(([k,v])=>'<div class="competition-fact"><span>'+esc(k)+'</span><strong>'+(k==='Official website'?v:esc(v))+'</strong></div>').join('');
 const bucs=id==='bucs-super-rugby';
 const splitSeason=bucs||id==='all-ireland-league-d1a';
 const gradeLabel=d=>sydney&&d==='D1'?'Shute Shield':sydney&&d==='Tooheys'?'Tooheys New Cup':d==='UNVERIFIED'?'Unconfirmed division':acr&&d==='D1'?'Premier Gallaher Shield':canterbury&&d==='D1'?'Canterbury Metro Premier':canterbury&&d==='Country'?'Canterbury Country Premier':d==='AR-Cup'?'AR Cup':d==='Preseason'?'Preseason':XVN.premierDivision(d,comp)?'Premier':bucs&&d==='D1AA'?'Premier 1':bucs&&d==='D2'?'Premier 2':bucs&&d==='D1A'?'Super Rugby':divisionLabel(d);
 const college=comp.rugby_category==='collegiate';
 const club=comp.rugby_category==='club';
 const requestedGrade=new URLSearchParams(location.search).get('division');
 const filtered=club||college;
 const crumbs=college?document.createElement('nav'):null;
 if(crumbs){
  crumbs.setAttribute('aria-label','Breadcrumb');
  crumbs.style.padding='18px 0';
  document.querySelector('main').prepend(crumbs);
 }
 // The compact profile collapses overlapping BIG 10 memberships. Recover both
 // pathways for a division link without changing the default profile or ratings.
 if(id==='ncr-big-ten-d1'&&requestedGrade){
  try{
  const {summary}=await WCRMatchStore.view('../',{category:'collegiate'});
  for(const row of summary.metadata.memberships.filter(m=>m.competition_id==='craa-d1a-big-ten')){
   if(!data.teamCompetitions.some(m=>m.competition_id===id&&m.team_id===row.team_id&&m.division===row.division&&m.season===row.season))
    data.teamCompetitions.push({...row,competition_id:id,source_competition_id:row.competition_id});
  }
  }catch(error){console.warn('Using compact BIG 10 membership data',error);}
 }
 const seasonLabel=s=>splitSeason||(id==='craa-d1a-california'&&+s>=2019)?(Number(s)-1)+'–'+String(s).slice(-2):s;
 if(college&&!document.getElementById("competitionDivision")){
  const label=document.getElementById('competitionSeason').closest('label');
  const noun=college?'Team':'Club';
  label.insertAdjacentHTML('afterend','<label>Division <select id="competitionDivision" class="select"></select></label><label>'+noun+' <input id="competitionSearch"  class="select" type="search" placeholder="Search '+noun.toLowerCase()+'s"></label>');
 }
 const members=data.teamCompetitions.filter(belongs);
 const leagueGames=data.matches.filter(belongs);
 const yearOrder=(a,b)=>b.localeCompare(a,'en',{numeric:true});
 const seasons=[...new Set([...members,...(club?leagueGames:[])].map(m=>String(m.season)))].sort(yearOrder);
 const select=document.getElementById('competitionSeason');
 const requested=new URLSearchParams(location.search).get('season');
 function years(values,preferred){
  select.replaceChildren(...values.map(s=>new Option(seasonLabel(s)+' season',s)));
  select.value=values.includes(preferred)?preferred:values[0]||'';
  select.disabled=!values.length;
 }
 years(seasons,requested);
 const division=document.getElementById('competitionDivision');
 let search=document.getElementById('competitionSearch');
 let active='',tabs;
 // Keep games in their own grade even when a cup shares a team's regular-season division.
 function grade(m){
  if(sydney&&m.competition_id===tooheysId)return 'Tooheys';
  if(acr&&/^AR_CUP_/.test(m.match_type))return 'AR-Cup';
  if(acr&&/^AKL_KNOCKOUT_/.test(m.match_type))return 'Preseason';
  const code=m.division||m.level||'';
  if(canterbury&&code==='D1'&&/country/i.test([m.conference,m.league_id,m.source_values?.division].join(' ')))return 'Country';
  return code;
 }
 const codesFor=m=>[...new Set([grade(m),...(!acr&&!canterbury&&!sydney?[m.home_source_division,m.away_source_division]:[])].flatMap(d=>String(d||'').split('/')).filter(Boolean))];
 const cup=d=>d==='AR-Cup'||d==='Preseason';
 const inGrade=(m,d)=>!d||codesFor(m).includes(d);
 const clubMembers=members.filter(m=>!acr||m.competition_id==='aru-gallaher-shield'||m.division!=='D1');
 if(club){
  division?.closest('label')?.remove();
  if(!search){
   select.closest('label').insertAdjacentHTML('afterend','<label>Club <input id="competitionSearch" class="select" type="search" placeholder="Search clubs"></label>');
   search=document.getElementById('competitionSearch');
  }
  const grades=new Set([...clubMembers,...leagueGames].flatMap(codesFor));
  if(canterbury){grades.add('D1');grades.add('Country');}
  const order=d=>d==='D1'?0:d==='Country'||d==='Tooheys'?1:cup(d)?3:2;
  const codes=[...grades].sort((a,b)=>order(a)-order(b)||a.localeCompare(b,'en',{numeric:true}));
  // Ungraded memberships must remain visible even if only one named grade exists.
  if(!sydney&&!acr&&!canterbury&&(codes.length>1||clubMembers.some(m=>!m.division)))codes.unshift('');
  active=codes.includes(requestedGrade)?requestedGrade:codes[0]||'';
  tabs=document.createElement('div');tabs.className='club-grade-tabs';
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Competition division');
  const style=document.createElement('style');
  style.textContent='.club-grade-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0}.club-grade-tabs button{font:inherit;font-size:15px;font-weight:700;cursor:pointer;padding:10px 16px;background:white;color:#075653;border:1px solid #b9d3d1;border-radius:10px}.club-grade-tabs button:hover{border-color:#007f7f}.club-grade-tabs button[aria-pressed=true]{background:#075653;color:white;border-color:#075653}.club-grade-tabs button:focus-visible{outline:3px solid #00a79d;outline-offset:3px}';
  document.head.append(style);
  heading.closest('.competition-hero').after(tabs);
  for(const d of codes){
   const button=document.createElement('button');button.type='button';button.dataset.grade=d;
   button.textContent=d?gradeLabel(d):'All divisions';
   button.onclick=()=>{active=d;search.value='';setDivisions();draw(select.value);};
   tabs.append(button);
  }
 }
 const metaFor=m=>data.metaById.get(XVN.key(m.team_id))||{};
 const matchesSearch=m=>{
  const t=metaFor(m),q=search?.value.trim().toLowerCase();
  return !q||[t.team_name,t.city,t.state,t.stadium,t.geographic_union,t.local_area_union].join(' ').toLowerCase().includes(q);
 };
 function setDivisions(){
  if(club){
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.grade===active));
   const available=[...new Set([...clubMembers,...leagueGames].filter(m=>inGrade(m,active)).map(m=>String(m.season)))].sort(yearOrder);
   years(available,select.value);
   if(!available.length)select.add(new Option('No seasons recorded',''));
   const url=new URL(location.href);
   if(active)url.searchParams.set('division',active);else url.searchParams.delete('division');
   if(select.value)url.searchParams.set('season',select.value);else url.searchParams.delete('season');
   window.history.replaceState(null,'',url);
   return;
  }
  if(!filtered)return;
  const previous=division.value||(!division.dataset.ready?requestedGrade:'');
  division.dataset.ready='1';
  const codes=[...new Set(members.filter(m=>String(m.season)===select.value).map(m=>m.division).filter(Boolean))].sort();
  division.replaceChildren(new Option('All divisions',''),...codes.map(d=>new Option(XVN.divisionFilterLabel(d,gradeLabel(d)),d)));
  if(college)for(const d of ['D2','D3'])if(!codes.includes(d)&&codes.includes('D2/D3')){
   codes.push(d);division.add(new Option(gradeLabel(d),d));
  }
  if(bucs)for(const [value,name] of [['Premier','Premier 1 and 2'],['Finals','National Championships']]){
   codes.push(value);division.add(new Option(name,value));
  }
  division.value=codes.includes(previous)?previous:'';
 }
 const links=new Map();
 if(interactive)for(const group of XVN.clubGroups(data.teams)){
  for(const team of group.teams)if(group.club.slug)links.set(XVN.key(team.team_id),'../clubs/'+XVN.clubProfilePath(group,team));
 }
 function unionCell(team,meta,m){
  if(!usaPage)return esc([m.movement,XVN.competitionHistoryLabel(m.source_competition_id)].filter(Boolean).join(' · ')||'—');
  const label=team?.geographic_union||meta.geographic_union||'—';
  const home=team?.home_union_id;
  if(home&&home!==id)return '<a class="home-union" href="'+encodeURIComponent(home)+'.html">'+esc(label)+'</a>';
  return esc(id==='mwru-mens-premiership'&&meta.local_area_union||label);
 }
 const australian=id==='australian-club-championship';
 const history=document.getElementById('competitionHistory');
 const resultsPage=comp.rugby_category==='collegiate'?'collegiate-results.html':'club-results.html';
 const selectedId=()=>sydney&&active==='Tooheys'?tooheysId:id;
 const resultsUrl=year=>'../'+resultsPage+'?competition='+encodeURIComponent(acr&&active==='D1'?'aru-gallaher-shield':selectedId())+'&amp;season='+encodeURIComponent(year);
 const historyLink=year=>'<a class="competition-history-item" href="'+resultsUrl(year)+'" title="View '+esc(year)+' results"><strong>'+esc(id==='craa-d1a-california'?seasonLabel(year):year)+'</strong> · ';
 if(history&&!club){history.innerHTML=seasons.map(s=>{const rows=members.filter(m=>String(m.season)===s);const divisions=[...new Set(rows.map(m=>m.division).filter(Boolean))].sort();return historyLink(s)+new Set(rows.map(m=>XVN.key(m.team_id))).size+(usaPage?' teams · ':' clubs · ')+esc(divisions.map(gradeLabel).join(', ')||'Division not set')+'</a>';}).join('');}
 if(id==='act-john-i-dent-cup' && history){
  const finals=new Map(data.matches.filter(m=>m.competition_id===id && m.is_grand_final).map(m=>[String(m.season),m]));
  const label=(m,side)=>{
   const key=XVN.key(m[side+'_team_id']);
   if(key==='gungahlin_prem' && m.season<=1995)return 'Daramalan Eagles';
   return esc(m[side+'_team_name'] || data.metaById.get(key)?.team_name || key);
  };
  history.innerHTML=seasons.map(year=>{
   const m=finals.get(year);
   const start=historyLink(year);
   if(!m)return start+'No final recorded</a>';
   const [a,b]=m.home_score>=m.away_score?['home','away']:['away','home'];
   const shared=m.home_score===m.away_score;
   return start+(shared?'Shared title · ':'')+label(m,a)+' '+m[a+'_score']+'–'+m[b+'_score']+' '+label(m,b)+(year==='1951'?' (score disputed)':'')+'</a>';
  }).join('');
 }
 if(australian&&history){
  const finals=data.matches.filter(m=>m.competition_id===id).sort((a,b)=>b.season-a.season);
  const club=(m,side)=>{
   const team=data.byId.get(XVN.key(m[side+'_team_id']));
   const label=esc(m[side+'_team_name']);
   return team?.slug?'<a href="../clubs/'+encodeURIComponent(team.slug)+'.html">'+label+'</a>':label;
  };
  const cells=finals.map(m=>{
   const home=m.home_score>m.away_score;
   const date=m.date_precision==='year'?m.season:window.WCRMatchStore.formatResultDate(m.date_utc);
   const score=Math.max(m.home_score,m.away_score)+'–'+Math.min(m.home_score,m.away_score);
   return '<tr><td><a class="text-link" href="'+resultsUrl(m.season)+'">'+esc(date)+'</a></td><td><strong>'+club(m,home?'home':'away')+'</strong></td><td>'+score+(m.source_values?.extra_time?' (AET)':'')+'</td><td>'+club(m,home?'away':'home')+'</td><td>'+esc(m.venue_name)+'</td></tr>';
  });
  history.className='table-wrap';
  history.innerHTML='<table><thead><tr><th>Date</th><th>Champion</th><th>Score</th><th>Runner-up</th><th>Venue</th></tr></thead><tbody>'+cells.join('')+'</tbody></table><p class="small">The 1987 final was tied 10–10 after 80 minutes. The unions did not sanction the 1997 match. The championship was not contested in 2012 or 2022.</p>';
 }
 const store=window.WCRMatchStore;
 let guide;
 if(acr){
  guide=document.createElement('section');
  guide.className='panel section';
  guide.innerHTML=
   '<h2>How the Premier finals work</h2>'+
   '<p>The round robin determines which trophy each club can contest. In a four-team section, the two semifinal winners meet in the final. Only the top section can win the Auckland Premier championship.</p>'+
   '<p><strong>Gallaher Shield · 1st overall</strong><br>The winner of the top section is Auckland’s Premier champion.</p>'+
   '<p><strong>Jubilee Trophy · 5th overall</strong><br>The second section plays for fifth place. Auckland Rugby introduced the trophy in 1933 to mark its 50th anniversary.</p>'+
   '<p><strong>Portola Trophy · 9th overall</strong><br>The winner of the third section finishes ninth. First awarded in 1955, it was originally called the Portola Festival Trophy.</p>'+
   '<p>Formats vary by season. In 2019, teams played in two pools before splitting into a top eight and a bottom eight. The fourth section played for the President’s Cup.</p>';
  document.getElementById('competitionFacts')?.after(guide);
 }
 const allegheny=id==='ncr-allegheny-d2';
 // League profiles normally omit unrated results. Include reported administrative scores here.
 const conferenceMatches=allegheny?(await WCRMatchStore.view('../',{category:'collegiate',includeMatches:true,includeUnratedMatches:true})).matches.filter(m=>m.competition_id===id):data.matches;

 const ladders=sydney?[]:store?.seasonTables?.(leagueGames,id,XVN.key)||[];
 function draw(season){
  const choice=club?active:filtered?division.value:'';
  const shield=acr&&choice==='D1';
  if(guide)guide.hidden=!shield;
  if(club&&history&&!australian&&id!=='act-john-i-dent-cup'){
   history.innerHTML=Array.from(select.options).filter(o=>o.value).map(o=>{
    const year=o.value;
    const ids=new Set(clubMembers.filter(m=>String(m.season)===year&&inGrade(m,choice)).map(m=>XVN.key(m.team_id)));
    const games=leagueGames.filter(m=>String(m.season)===year&&inGrade(m,choice));
    if(!ids.size)for(const game of games)for(const team of [game.home_team_id,game.away_team_id])if(team)ids.add(XVN.key(team));
    return historyLink(year)+ids.size+' clubs · '+games.length+' matches</a>';
   }).join('')||'<p>No recorded seasons.</p>';
  }
  const selectedGames=club?leagueGames.filter(m=>String(m.season)===String(season)&&inGrade(m,choice)):leagueGames;
  const visibleTables=club&&choice?store.seasonTables(selectedGames,selectedId(),XVN.key):ladders;
  const fits=d=>!choice||choice===d||(college&&String(d).split('/').includes(choice))||
   (bucs&&(choice==='Premier'?['D1AA','D2'].includes(d):choice==='Finals'&&d==='D1A'));
  if(crumbs){
   const home='../collegiate-competitions.html';
   const paths=[...new Set(members.filter(m=>String(m.season)===String(season)&&fits(m.division))
    .flatMap(m=>m.division.split('/').filter(d=>/^D[0-9]+A*$/.test(d)&&(!choice||d===choice)).map(d=>m.governing_body+' '+d)))];
   const trail=bucs||/cup|national/.test(id)?'':paths.map(p=>'<a href="'+home+'?division='+encodeURIComponent(comp.country+'-'+p.replace(' ','-'))+'">'+esc(p)+'</a>').join(' / ');
   crumbs.innerHTML='<a href="'+home+'">Collegiate</a> › <a href="'+home+'?country='+encodeURIComponent(comp.country)+'">'+esc(comp.country)+'</a> › '+(trail?trail+' › ':'')+esc(comp.competition_name)+(bucs&&choice?' · '+esc(division.selectedOptions[0].textContent):'');
  }
  store?.showTables?.(body,club?visibleTables:ladders.filter(t=>choice!=='Finals'&&fits(t.division)),season,seasonLabel(season),
   key=>resultTeamLink(data,key,links),g=>g.pool||(XVN.premierDivision(g.division,comp)?'Premier':g.division),esc);
 if(selectedId()===tooheysId)showTooheysArchive(document.getElementById('seasonLadder'),season,
  (key,name)=>resultTeamLink(data,key,links,name));
 if(allegheny&&String(season)==='2026'){
  // Published totals include postseason games and one Division IV standings credit.
  const standings={
 "D2": [
  ["iup_uni",32,6,1,0,182,284,102],
  ["dayton_uni",19,3,2,1,74,225,151],
  ["ohio_university_uni",14,2,2,1,21,153,132],
  ["kent_state_uni",10,2,4,0,-68,175,243],
  ["west_virginia_uni",1,0,4,0,-164,53,217]
 ],
 "D3": [
  ["slippery_rock_uni",30,6,0,0,298,352,54],
  ["franciscan_uni",20,4,2,0,164,260,96],
  ["xavier_uni",20,4,3,0,-96,173,269],
  ["robert_morris_uni",16,3,4,0,-131,141,272],
  ["hillsdale_uni",4,1,3,0,-121,36,157],
  ["john_carroll_uni",1,0,5,0,-152,35,187]
 ],
 "D4": [
  ["slippery_rock_xv2_uni",24,5,0,0,300,350,50],
  ["cedarville_uni",22,4,1,0,152,218,66],
  ["grove_city_uni",17,3,3,0,20,137,117],
  ["geneva_uni",10,2,3,0,18,171,153],
  ["suny_fredonia_uni",5,1,4,0,-327,33,360],
  ["pitt_johnstown_uni",3,0,4,0,-142,43,185]
 ]
};
  const panel=document.getElementById('seasonLadder');
  if(panel){
   panel.hidden=false;
   panel.innerHTML='<h2>2026/27 conference standings</h2><p class="small">Includes postseason results. Non-standings games are excluded. Slippery Rock XV 2 received a 28–0 standings credit. Reported 28–0 scores are unrated pending confirmation.</p>'+
    Object.entries(standings).filter(([d])=>fits(d)).map(([d,teams])=>
     '<h3>'+esc(d)+'</h3><div class="table-wrap" style="overflow-x:auto"><table><thead><tr>'+
     ['Pos','Team','Pts','W','L','T','PD','PS','PA'].map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
     teams.map(([key,...values],i)=>'<tr><td>'+(i+1)+'</td><td>'+resultTeamLink(data,key,links)+'</td>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>').join('');
  }
 }
 const finalists=bucs&&choice==='Finals'?new Set(leagueGames.filter(m=>String(m.season)===season&&/quarter|semi|national championship/i.test(m.match_type)).flatMap(m=>[m.home_team_id,m.away_team_id])):null;
 const aucklandArchive=archives[season];
 const roster=club?clubMembers.filter(m=>String(m.season)===String(season)&&inGrade(m,choice)):members;
 if(club&&(!roster.length||cup(choice))){
  const seen=new Set(roster.map(m=>XVN.key(m.team_id)));
  for(const m of selectedGames)for(const team_id of [m.home_team_id,m.away_team_id]){
   if(!team_id||seen.has(XVN.key(team_id)))continue;
   seen.add(XVN.key(team_id));roster.push({team_id,season,division:choice||grade(m),competition_id:id});
  }
 }
 const rows=roster.filter(m=>String(m.season)===String(season)&&
  (!filtered||((club||fits(m.division))&&(!finalists||finalists.has(m.team_id))&&matchesSearch(m)))).sort((a,b)=>{const rank=m=>{const r=data.byId.get(XVN.key(m.team_id))?.rank;return r!=null&&Number.isFinite(Number(r))&&Number(r)>0?Number(r):Infinity;};return rank(a)-rank(b)||String(data.metaById.get(XVN.key(a.team_id))?.team_name||a.team_id).localeCompare(String(data.metaById.get(XVN.key(b.team_id))?.team_name||b.team_id));});
  if(interactive){
   const teams=[...new Set(rows.map(m=>XVN.key(m.team_id)))].map(team_id=>{const t=data.byId.get(team_id),meta=data.metaById.get(team_id)||{};return {...meta,team_id,name:meta.team_name||t?.name||team_id};});
   const note=document.getElementById('competitionMapNote'),missing=document.getElementById('competitionMapMissing');
   if(window.WCRProMap){
    if(!map.dataset.initialized){map.replaceChildren();map.dataset.initialized='true';}
    if(cityMap){
     const hasPins=window.WCRProMap.locations(teams,{includeCampus}).groups.length>0;
     map.hidden=!hasPins;
     cityMap.closest('details').open=!hasPins;
    }
    if(usaPage)map.hidden=false;
    window.WCRProMap.render(map,teams,note,missing,{
     profile:t=>links.get(t.team_id)||'',
     includeCampus,
     locationNote:usaPage?'Pins show recorded grounds or sports complexes. Venues can change between seasons.':'Representative recorded home grounds and sports-complex locations, not necessarily the grounds used in the selected season.'
    });
    if(usaPage&&!window.WCRProMap.locations(teams).groups.length){
     map.hidden=true;
     note.textContent=teams.length?'No mapped grounds for this selection.':'No teams match these filters.';
    }
   }else{map.textContent='Interactive map unavailable.';if(cityMap)cityMap.closest('details').open=true;}
  }
  body.innerHTML=rows.map(m=>{const t=data.byId.get(XVN.key(m.team_id)),meta=data.metaById.get(XVN.key(m.team_id))||{},name=meta.team_name||m.team_id,rank=t?.rank??'—';let logo=String(meta.logo||'');if(logo.startsWith('./'))logo=logo.slice(2);if(logo.startsWith('/'))logo=logo.slice(1);logo=logo?'../'+logo:'';const url=usaPage&&links.get(XVN.key(m.team_id))||t&&'../clubs/'+encodeURIComponent(t.slug)+'.html';const teamCell=t?'<a class="teamcell" href="'+esc(url)+'"><span class="badge">'+(logo?'<img '+smallLogoAttrs(logo)+' alt="" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.parentElement.textContent=\''+esc(initials(name))+'\'">':initials(name))+'</span>'+esc(name)+'</a>':'<span class="teamcell"><span class="badge">'+(logo?'<img '+smallLogoAttrs(logo)+' alt="" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.parentElement.textContent=\''+esc(initials(name))+'\'">':initials(name))+'</span>'+esc(name)+'</span>';return '<tr><td>'+rank+'</td><td>'+teamCell+'</td><td>'+esc(gradeLabel(club&&choice?choice:m.division))+'</td><td>'+unionCell(t,meta,m)+'</td><td>'+(t?.rank!=null?Number(t.wcr_rating).toFixed(1):'—')+'</td></tr>';}).join('')||'<tr><td colspan="5" class="empty">'+(usaPage?'No teams match these filters.':'No team membership recorded for this season.')+'</td></tr>';
  const old=document.getElementById('conferenceResults');if(old)old.remove();
  const afterLadder=section=>(document.getElementById('seasonLadder')||body.closest('.table-wrap')).after(section);
  if(club&&!season){
   document.getElementById('seasonNote').textContent='No seasons or results recorded yet for '+gradeLabel(choice)+'.';
   return;
  }
  if(australian){
   const m=data.matches.find(x=>x.competition_id===id&&String(x.season)===String(season));
   if(m){
    const winner=m.home_score>m.away_score?m.home_team_name:m.away_team_name;
    document.getElementById('seasonNote').textContent=season+' champion · '+winner+' · '+Math.max(m.home_score,m.away_score)+'–'+Math.min(m.home_score,m.away_score)+(m.source_values?.extra_time?' after extra time':'')+' · '+m.venue_name;
   }
  }
  const teamSet=new Set(rows.map(m=>XVN.key(m.team_id)));
  const searched=m=>!search?.value.trim()||teamSet.has(XVN.key(m.home_team_id))||teamSet.has(XVN.key(m.away_team_id));
  if((club&&!acr&&id!=='fiji-skipper-cup')||bucs){
   const teamIds=new Set(rows.map(m=>XVN.key(m.team_id)));
   const fixtures=club?selectedGames.filter(searched):leagueGames.filter(m=>String(m.season)===String(season)&&
    fits(m.level)&&(choice!=='Finals'||/quarter|semi|national championship/i.test(m.match_type))&&searched(m));
   if(!australian)document.getElementById('seasonNote').textContent=teamIds.size+(teamIds.size===1?' team · ':' teams · ')+seasonLabel(season)+' season. Rankings and ratings are current.';
   const section=document.createElement('section');section.id='conferenceResults';section.className='section';
   fixtures.sort((a,b)=>String(b.date_utc||'').localeCompare(String(a.date_utc||''))||String(a.match_id).localeCompare(String(b.match_id)));
   const stageFor=store.resultStages(selectedGames);
   const results=fixtures.map(m=>{
    const stage=club?(m.is_grand_final?'Final':m.source_round||m.round||stageFor(m)):m.is_grand_final?'Final':m.source_round||m.round||(splitSeason&&m.match_type!=='Regular Season'?m.match_type:'');
    const label=[bucs?gradeLabel(m.level):m.level==='UNVERIFIED'?'':m.level,stage].filter(Boolean).join(' · ');
    return '<tr><td>'+esc(window.WCRMatchStore.formatResultDate(m.date_utc))+'<small>'+esc(label)+'</small></td><td>'+resultTeamLink(data,m.home_team_id,links)+'</td><td><strong>'+esc(m.home_score+'–'+m.away_score)+'</strong>'+(m.match_status==='scored-forfeit'?'<small>Forfeit</small>':'')+'</td><td>'+resultTeamLink(data,m.away_team_id,links)+'</td></tr>';
   }).join('');
   section.innerHTML='<div class="section-head"><h2>Results</h2><span class="small">'+fixtures.length+(fixtures.length===1?' match':' matches')+' included in WCR ratings</span></div>'+
    (results?'<div class="table-wrap"><table><thead><tr><th>Date</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+results+'</tbody></table></div>':'<p class="small">No rated results for this selection.</p>');
   afterLadder(section);
   return;
  }
  if(id==='fiji-skipper-cup'){
   const fixtures=selectedGames.filter(searched).sort((a,b)=>b.date_utc.localeCompare(a.date_utc)||a.match_id.localeCompare(b.match_id));
   const final=fixtures.find(m=>m.is_grand_final);
   if(final){
    const winner=final.home_score>final.away_score?final.home_team_id:final.away_team_id;
    document.getElementById('seasonNote').textContent=season+' champion · '+XVN.teamName(data,winner)+' · '+Math.max(final.home_score,final.away_score)+'–'+Math.min(final.home_score,final.away_score);
   }
   const section=document.createElement('section');section.id='conferenceResults';section.className='section panel';
   section.innerHTML='<div class="section-head"><h2>Results</h2><span class="small">'+fixtures.length+' matches</span></div><div class="table-wrap"><table><thead><tr><th>Date</th><th>Stage</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+
    fixtures.map(m=>'<tr><td>'+esc(store.formatResultDate(m.date_utc))+'</td><td>'+esc(m.source_round||store.resultStages(fixtures)(m))+'</td><td>'+resultTeamLink(data,m.home_team_id,links)+'</td><td><strong>'+esc(m.home_score+'–'+m.away_score)+'</strong></td><td>'+resultTeamLink(data,m.away_team_id,links)+'</td></tr>').join('')+'</tbody></table></div><p class="small">Senior men’s results only. Some dates use the reported round weekend; official bonus points are not available for every match.</p>';
   afterLadder(section);
   return;
  }
  if(acr){
   const seasonRows=selectedGames.filter(searched);
   const defaults=(aucklandArchive?.defaults||[]).filter(m=>searched(m)&&(cup(choice)?grade(m)===choice:shield&&!cup(grade(m))));
   const games=[...new Map([...defaults,...seasonRows].map(m=>[m.match_id||[m.date_utc,m.home_team_id,m.away_team_id].join('/'),m])).values()]
    .sort((a,b)=>b.date_utc.localeCompare(a.date_utc));
   const section=document.createElement('section');
   section.id='conferenceResults';section.className='section panel';
   const stage=store.resultStages(games);
   const group=m=>/^AR_CUP_/.test(m.match_type)?'AR Cup':/^AKL_KNOCKOUT_/.test(m.match_type)?'Preseason':shield?'Premier Gallaher Shield':gradeLabel(choice);
   const event=m=>{
    const trophy=(m.match_type||'').match(/(?:^|_)(JUBILEE|PORTOLA|PRESIDENTS|PLATE|BOWL|POLLARD|WAKA_NATHAN)(?:_|$)/)?.[1];
    const names={JUBILEE:'Jubilee Trophy',PORTOLA:'Portola Trophy',PRESIDENTS:'President’s Cup',PLATE:'Plate',BOWL:'Bowl',POLLARD:'Pollard',WAKA_NATHAN:'Waka Nathan'};
    const round=shield&&aucklandArchive?.rounds?.[m.match_id];
    const pool=shield&&aucklandArchive?.pools?.[m.match_id];
    const trophyRound=shield&&aucklandArchive?.trophy_rounds?.[m.match_id];
    return [acr&&m.level,names[trophy],pool,trophyRound?'Trophy round '+trophyRound:round?'Round '+round:stage(m)].filter(Boolean).join(' · ');
   };
   const score=m=>m.home_outcome?m.home_outcome+' – '+m.away_outcome:Number.isInteger(m.home_score)?m.home_score+'–'+m.away_score:m.match_status||'Unscored';
   section.innerHTML=(shield&&aucklandArchive?.status_note?'<p>'+esc(aucklandArchive.status_note)+'</p>':'')+
    [gradeLabel(choice)].map(title=>{
     const entries=games.filter(m=>group(m)===title);
     if(!entries.length)return '';
     return '<h2>'+title+' results</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>Stage</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+
      entries.map(m=>'<tr><td>'+esc(store.formatResultDate(m.date_utc))+'</td><td>'+esc(event(m))+'</td><td>'+(m.home_team_id?resultTeamLink(data,m.home_team_id):esc(m.home_name))+'</td><td>'+esc(score(m))+'</td><td>'+(m.away_team_id?resultTeamLink(data,m.away_team_id):esc(m.away_name))+'</td></tr>').join('')+'</tbody></table></div>';
    }).join('')+(defaults.length?'<p class="small">LBD and WBD indicate a loss or win by default.</p>':'');
   if(!section.innerHTML)section.innerHTML='<h2>Results</h2><p>No recorded results for this selection.</p>';
   afterLadder(section);
  }else{
  const isConference=type=>['CONFERENCE','CONFERENCE_PLAYOFF','CONFERENCE_FINAL'].includes(type);
  const assoc=new Set(data.matchCompetitions.filter(x=>x.competition_id===id&&isConference(x.match_type)).map(x=>x.match_id));
  const fixtures=conferenceMatches.filter(m=>String(m.season)===String(season)&&
   (!college||((fits(m.level)||(allegheny&&[m.home_source_division,m.away_source_division].some(fits)))&&(!search.value.trim()||rows.some(r=>[m.home_team_id,m.away_team_id].includes(r.team_id)))))&&
   ((college&&XVN.competitionKey(m.competition_id)===id&&(allegheny||/national|cup/.test(id)||isConference(m.match_type)))||assoc.has(m.match_id)||(isConference(m.match_type)&&(m.league_id===comp.competition_name||XVN.competitionKey(XVN.sourceLeagueIds[m.league_id])===id))));if(fixtures.length){const section=document.createElement('section');section.id='conferenceResults';section.className='section panel';section.innerHTML='<h2>'+(/national|cup/.test(id)?'Results':'Conference results')+'</h2>'+(aucklandArchive?.status_note?'<p>'+esc(aucklandArchive.status_note)+'</p>':'')+'<div style="overflow-x:auto"><table><thead><tr><th>Date</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+fixtures.map(m=>'<tr><td>'+esc(window.WCRMatchStore.formatResultDate(m.date_utc))+(allegheny?'<div class="small">'+esc(m.source_round)+(m.rating_eligible?'':' · Unrated')+'</div>':'')+(aucklandArchive?.rounds?.[m.match_id]?'<div class="small">Round '+esc(aucklandArchive.rounds[m.match_id])+(aucklandArchive.pools?.[m.match_id]?' · '+esc(aucklandArchive.pools[m.match_id]):'')+'</div>':'')+(aucklandArchive?.trophy_rounds?.[m.match_id]?'<div class="small">Trophy round '+esc(aucklandArchive.trophy_rounds[m.match_id])+' · '+esc(aucklandArchive.pools[m.match_id])+'</div>':'')+(XVN.competitionHistoryLabel(XVN.sourceLeagueIds[m.league_id])?'<div class="small">'+esc(XVN.competitionHistoryLabel(XVN.sourceLeagueIds[m.league_id]))+'</div>':'')+'</td><td>'+(m.home_team_id?resultTeamLink(data,m.home_team_id):esc(m.home_name||'Unknown'))+'</td><td>'+esc(m.home_score+'–'+m.away_score)+'</td><td>'+(m.away_team_id?resultTeamLink(data,m.away_team_id):esc(m.away_name||'Unknown'))+'</td></tr>').join('')+'</tbody></table></div>';body.closest('table').parentElement.after(section);}
  }
  const note=document.getElementById('seasonNote');if(note)note.textContent=club?rows.length+' teams · '+seasonLabel(season)+' season. Rankings and ratings are current.':'Showing '+rows.length+' team memberships for the '+seasonLabel(season)+' season.';
 }
 if(filtered){
  setDivisions();
  if(!club)division.addEventListener('change',()=>draw(select.value));
  search.addEventListener('input',()=>draw(select.value));
 }
 select?.addEventListener('change',()=>{setDivisions();draw(select.value);});draw(select?.value||data.currentSeason);
 // The static directory is a fallback. Keep it visible if rendering fails.
 if(!usaPage && heading && comp.competition_name){
  const fallback=document.querySelector?.('main > section[data-wcr-seo="true"]');
  if(fallback){
   fallback.hidden=true;
   heading.setAttribute('aria-level','1');
   const label=heading.closest('.competition-hero')?.previousElementSibling;
   if(label?.classList.contains('eyebrow') && label.textContent.trim()==='World Club Rugby competition profile')label.hidden=true;
  }
 }
}).catch(e=>{if(usaPage){document.getElementById('competitionMap').hidden=true;document.getElementById('competitionMapNote').textContent='Club grounds unavailable. See the recorded teams below.';}const b=document.getElementById('leagueRows');if(b)b.innerHTML='<tr><td colspan="5" class="empty">'+esc(e.message)+'</td></tr>';});
}
