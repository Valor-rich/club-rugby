const esc=s=>XVN.escape(s);
const resultTeamLink=(data,id,links)=>{const t=data.byId.get(XVN.key(id)),name=esc(XVN.teamName(data,id));const path=links?.get(XVN.key(id));if(path)return '<a href="'+esc(path)+'">'+name+'</a>';return t?.slug?'<a href="../clubs/'+encodeURIComponent(t.slug)+'.html">'+name+'</a>':name;};
const smallLogoAttrs=src=>window.WCRLogo?.attrs(src)||'src="'+esc(src)+'" loading="lazy" decoding="async"';
const initials=s=>String(s||'XV').trim().split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const safeUrl=v=>{const s=String(v||'').trim();if(!s)return '';try{const u=new URL(s.startsWith('http://')||s.startsWith('https://')?s:'https://'+s);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}};
const divisionLabel=v=>{if(v==='Provincial')return 'Provincial qualifiers';const n=String(v||'').replace(/^D/i,'');return n?'Division '+n:'—';};
const usaPage=!!document.getElementById('usaCompetition');
const leagueData=()=>XVN.load('../');
(window.WCRMatchStore?.profile?window.WCRMatchStore.profile('league',leagueData):leagueData()).then(async data=>{
 const body=document.getElementById('leagueRows'),id=XVN.competitionKey(body?.dataset.competition);if(!body||!id)return;
 const archives=id==='aru-gallaher-shield'?data.seasonArchives:{};
 const comp=data.competitionsById.get(id);if(!comp)throw Error('Competition not found in competitions_meta.csv');
 document.title=comp.competition_name+' | World Club Rugby';
 const heading=document.getElementById('competitionName');
 if(heading)heading.textContent=comp.competition_name; const conf=heading?.parentNode.querySelector('.eyebrow'); if(conf&&!usaPage)conf.textContent=[comp.city,comp.country].filter(Boolean).join(', ');
 const description=document.getElementById('competitionDescription');if(description){description.textContent=comp.description||'Competition information will be added soon.';if(['craa-d1a-california','craa-d1a-rocky-mountain'].includes(id)){const a=document.createElement('a');a.href='craa-d1a-pac.html';a.textContent=' Historical PAC Rugby archive';description.append(a);}}
 const website=safeUrl(comp.website);
 const fields=[['Union',comp.union],['City',comp.city],['Region',comp.region],['State',comp.state],['Country',comp.country],['Format',comp.format],['Official website',website?'<a href="'+esc(website)+'" target="_blank" rel="noopener noreferrer">Visit website ↗</a>':'']];
 const map=document.getElementById('competitionMap');const interactive=map?.classList.contains('wcr-interactive-map'),includeCampus=map?.dataset.campusReferences==='true';if(map&&!interactive){const query=[comp.city,comp.country].filter(Boolean).join(', ');map.innerHTML='<iframe loading="lazy" title="Map of '+esc(query)+'" src="https://www.google.com/maps?q='+encodeURIComponent(query)+'&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';} const facts=document.getElementById('competitionFacts');if(facts)facts.innerHTML=fields.filter(([,v])=>String(v||'').trim()).map(([k,v])=>'<div class="competition-fact"><span>'+esc(k)+'</span><strong>'+(k==='Official website'?v:esc(v))+'</strong></div>').join('');
 const bucs=id==='bucs-super-rugby';
 const splitSeason=bucs||id==='all-ireland-league-d1a';
 const gradeLabel=d=>XVN.premierDivision(d,comp)?'Premier':bucs&&d==='D1AA'?'Promotion play-off':bucs&&d==='D1A'?'Super Rugby':divisionLabel(d);
 const filtered=usaPage||splitSeason;
 const seasonLabel=s=>splitSeason?(Number(s)-1)+'–'+String(s).slice(-2):s;
 if(splitSeason){
  const label=document.getElementById('competitionSeason').closest('label');
  const noun=bucs?'Team':'Club';
  label.insertAdjacentHTML('afterend','<label>Division <select id="competitionDivision" class="select"></select></label><label>'+noun+' <input id="competitionSearch"  class="select" type="search" placeholder="Search '+noun.toLowerCase()+'s"></label>');
 }
 const seasons=[...new Set(data.teamCompetitions.filter(m=>m.competition_id===id).map(m=>String(m.season)))].sort((a,b)=>Number(b)-Number(a));
 const select=document.getElementById('competitionSeason');if(select){select.innerHTML=seasons.map(s=>'<option value="'+esc(s)+'">'+esc(seasonLabel(s))+' season</option>').join('');const requested=filtered&&window.location?.href?new URL(window.location.href).searchParams.get('season'):null;
 select.value=seasons.includes(requested)?requested:seasons[0]||"";}
 const division=document.getElementById('competitionDivision'),search=document.getElementById('competitionSearch');
 const members=data.teamCompetitions.filter(m=>m.competition_id===id);
 const metaFor=m=>data.metaById.get(XVN.key(m.team_id))||{};
 const matchesSearch=m=>{
  const t=metaFor(m),q=search?.value.trim().toLowerCase();
  return !q||[t.team_name,t.city,t.state,t.stadium,t.geographic_union,t.local_area_union].join(' ').toLowerCase().includes(q);
 };
 function setDivisions(){
  if(!filtered)return;
  const previous=division.value;
  const codes=[...new Set(members.filter(m=>String(m.season)===select.value).map(m=>m.division).filter(Boolean))].sort();
  division.replaceChildren(new Option('All divisions',''),...codes.map(d=>new Option(XVN.divisionFilterLabel(d,gradeLabel(d)),d)));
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
 const resultsUrl=year=>'../'+resultsPage+'?competition='+encodeURIComponent(id)+'&amp;season='+encodeURIComponent(year);
 const historyLink=year=>'<a class="competition-history-item" href="'+resultsUrl(year)+'" title="View '+esc(year)+' results"><strong>'+esc(year)+'</strong> · ';
 if(history){history.innerHTML=seasons.map(s=>{const rows=data.teamCompetitions.filter(m=>m.competition_id===id&&String(m.season)===s);const divisions=[...new Set(rows.map(m=>m.division).filter(Boolean))].sort();return historyLink(s)+new Set(rows.map(m=>XVN.key(m.team_id))).size+(usaPage?' teams · ':' clubs · ')+esc(divisions.map(gradeLabel).join(', ')||'Division not set')+'</a>';}).join('');}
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
 const leagueGames=data.matches.filter(m=>XVN.competitionKey(m.competition_id||XVN.sourceLeagueIds[m.league_id])===id);
 const ladders=store?.seasonTables?.(leagueGames,id,XVN.key)||[];
 function draw(season){
  const choice=filtered?division.value:'';
  store?.showTables?.(body,ladders.filter(t=>!choice||t.division===choice),season,seasonLabel(season),
   key=>resultTeamLink(data,key,links),g=>g.pool||(XVN.premierDivision(g.division,comp)?'Premier':g.division),esc);
 const aucklandArchive=archives[season];const rows=members.filter(m=>String(m.season)===String(season)&&
  (!filtered||((!division.value||m.division===division.value)&&matchesSearch(m)))).sort((a,b)=>{const rank=m=>{const r=data.byId.get(XVN.key(m.team_id))?.rank;return r!=null&&Number.isFinite(Number(r))&&Number(r)>0?Number(r):Infinity;};return rank(a)-rank(b)||String(data.metaById.get(XVN.key(a.team_id))?.team_name||a.team_id).localeCompare(String(data.metaById.get(XVN.key(b.team_id))?.team_name||b.team_id));});
  if(interactive){
   const teams=[...new Set(rows.map(m=>XVN.key(m.team_id)))].map(team_id=>{const t=data.byId.get(team_id),meta=data.metaById.get(team_id)||{};return {...meta,team_id,name:meta.team_name||t?.name||team_id};});
   const note=document.getElementById('competitionMapNote'),missing=document.getElementById('competitionMapMissing');
   if(window.WCRProMap){
    if(!map.dataset.initialized){map.replaceChildren();map.dataset.initialized='true';}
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
   }else{map.textContent='Interactive map unavailable.';}
  }
  body.innerHTML=rows.map(m=>{const t=data.byId.get(XVN.key(m.team_id)),meta=data.metaById.get(XVN.key(m.team_id))||{},name=meta.team_name||m.team_id,rank=t?.rank??'—';let logo=String(meta.logo||'');if(logo.startsWith('./'))logo=logo.slice(2);if(logo.startsWith('/'))logo=logo.slice(1);logo=logo?'../'+logo:'';const url=usaPage&&links.get(XVN.key(m.team_id))||t&&'../clubs/'+encodeURIComponent(t.slug)+'.html';const club=t?'<a class="teamcell" href="'+esc(url)+'"><span class="badge">'+(logo?'<img '+smallLogoAttrs(logo)+' alt="" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.parentElement.textContent=\''+esc(initials(name))+'\'">':initials(name))+'</span>'+esc(name)+'</a>':'<span class="teamcell"><span class="badge">'+(logo?'<img '+smallLogoAttrs(logo)+' alt="" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.parentElement.textContent=\''+esc(initials(name))+'\'">':initials(name))+'</span>'+esc(name)+'</span>';return '<tr><td>'+rank+'</td><td>'+club+'</td><td>'+esc(gradeLabel(m.division))+'</td><td>'+unionCell(t,meta,m)+'</td><td>'+(t?.rank!=null?Number(t.wcr_rating).toFixed(1):'—')+'</td></tr>';}).join('')||'<tr><td colspan="5" class="empty">'+(usaPage?'No teams match these filters.':'No team membership recorded for this season.')+'</td></tr>';
  const old=document.getElementById('conferenceResults');if(old)old.remove();
  if(australian){
   const m=data.matches.find(x=>x.competition_id===id&&String(x.season)===String(season));
   if(m){
    const winner=m.home_score>m.away_score?m.home_team_name:m.away_team_name;
    document.getElementById('seasonNote').textContent=season+' champion · '+winner+' · '+Math.max(m.home_score,m.away_score)+'–'+Math.min(m.home_score,m.away_score)+(m.source_values?.extra_time?' after extra time':'')+' · '+m.venue_name;
   }
   return;
  }
  if(filtered){
   const teamIds=new Set(rows.map(m=>XVN.key(m.team_id)));
   const fixtures=data.matches.filter(m=>m.competition_id===id&&String(m.season)===String(season)&&
    (!division.value||[m.level,m.home_source_division,m.away_source_division].some(d=>String(d||'').split('/').includes(division.value)))&&
    (!search.value.trim()||teamIds.has(XVN.key(m.home_team_id))||teamIds.has(XVN.key(m.away_team_id))));
   document.getElementById('seasonNote').textContent=teamIds.size+(teamIds.size===1?' team · ':' teams · ')+seasonLabel(season)+' season. Rankings and ratings are current.';
   const section=document.createElement('section');section.id='conferenceResults';section.className='section';
   if(splitSeason)fixtures.sort((a,b)=>b.date_utc.localeCompare(a.date_utc)||a.match_id.localeCompare(b.match_id));
   const results=fixtures.map(m=>{
    const stage=m.is_grand_final?'Final':m.source_round||m.round||(splitSeason&&m.match_type!=='Regular Season'?m.match_type:'');
    const label=[bucs?(m.level==='D1AA'?'':'Super Rugby'):m.level==='UNVERIFIED'?'':m.level,stage].filter(Boolean).join(' · ');
    return '<tr><td>'+esc(window.WCRMatchStore.formatResultDate(m.date_utc))+'<small>'+esc(label)+'</small></td><td>'+resultTeamLink(data,m.home_team_id,links)+'</td><td><strong>'+esc(m.home_score+'–'+m.away_score)+'</strong>'+(m.match_status==='scored-forfeit'?'<small>Forfeit</small>':'')+'</td><td>'+resultTeamLink(data,m.away_team_id,links)+'</td></tr>';
   }).join('');
   section.innerHTML='<div class="section-head"><h2>Results</h2><span class="small">'+fixtures.length+(fixtures.length===1?' match':' matches')+' included in WCR ratings</span></div>'+
    (results?'<div class="table-wrap"><table><thead><tr><th>Date</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+results+'</tbody></table></div>':'<p class="small">No rated results for this selection.</p>');
   body.closest('.table-wrap').after(section);
   return;
  }
  const isConference=type=>['CONFERENCE','CONFERENCE_PLAYOFF','CONFERENCE_FINAL'].includes(type);
  const assoc=new Set(data.matchCompetitions.filter(x=>x.competition_id===id&&isConference(x.match_type)).map(x=>x.match_id));
  const fixtures=data.matches.filter(m=>String(m.season)===String(season)&&(assoc.has(m.match_id)||(isConference(m.match_type)&&(m.league_id===comp.competition_name||XVN.competitionKey(XVN.sourceLeagueIds[m.league_id])===id))));if(fixtures.length){const section=document.createElement('section');section.id='conferenceResults';section.className='section panel';section.innerHTML='<h2>'+(id==='aru-gallaher-shield'&&!!aucklandArchive?'Premier · Gallaher Shield results':'Conference results')+'</h2>'+(aucklandArchive?.status_note?'<p>'+esc(aucklandArchive.status_note)+'</p>':'')+'<div style="overflow-x:auto"><table><thead><tr><th>Date</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+fixtures.map(m=>'<tr><td>'+esc(window.WCRMatchStore.formatResultDate(m.date_utc))+(aucklandArchive?.rounds?.[m.match_id]?'<div class="small">Round '+esc(aucklandArchive.rounds[m.match_id])+(aucklandArchive.pools?.[m.match_id]?' · '+esc(aucklandArchive.pools[m.match_id]):'')+'</div>':'')+(aucklandArchive?.trophy_rounds?.[m.match_id]?'<div class="small">Trophy round '+esc(aucklandArchive.trophy_rounds[m.match_id])+' · '+esc(aucklandArchive.pools[m.match_id])+'</div>':'')+(XVN.competitionHistoryLabel(XVN.sourceLeagueIds[m.league_id])?'<div class="small">'+esc(XVN.competitionHistoryLabel(XVN.sourceLeagueIds[m.league_id]))+'</div>':'')+'</td><td>'+(m.home_team_id?resultTeamLink(data,m.home_team_id):esc(m.home_name||'Unknown'))+'</td><td>'+esc(m.home_score+'–'+m.away_score)+'</td><td>'+(m.away_team_id?resultTeamLink(data,m.away_team_id):esc(m.away_name||'Unknown'))+'</td></tr>').join('')+'</tbody></table></div>';body.closest('table').parentElement.after(section);}
  document.getElementById('arCupResults')?.remove();
  if(id==='aru-gallaher-shield'){const cup=data.matches.filter(m=>String(m.season)===String(season)&&String(m.match_type||'').startsWith('AR_CUP_'));if(cup.length){const section=document.createElement('section');section.id='arCupResults';section.className='section panel';section.innerHTML='<h2>AR Cup results</h2><p>Premier Elo matches — not towards Gallaher Shield standings.</p><div style="overflow-x:auto"><table><thead><tr><th>Date</th><th>Home</th><th>Score</th><th>Away</th><th>Notes</th></tr></thead><tbody>'+cup.map(m=>'<tr><td>'+esc(window.WCRMatchStore.formatResultDate(m.date_utc))+'</td><td>'+(m.home_team_id?resultTeamLink(data,m.home_team_id):esc(m.home_name||'Unknown'))+'</td><td>'+esc(m.home_score+'–'+m.away_score)+'</td><td>'+(m.away_team_id?resultTeamLink(data,m.away_team_id):esc(m.away_name||'Unknown'))+'</td><td>AR Cup · '+esc(m.match_type.slice(7).replaceAll('_',' ').toLowerCase())+' — not towards Gallaher Shield standings</td></tr>').join('')+'</tbody></table></div>';body.closest('table').parentElement.after(section);}}
  document.getElementById('aucklandPreseasonResults')?.remove();
  if(id==='aru-gallaher-shield'){
   const played=data.matches.filter(m=>String(m.season)===String(season)&&String(m.match_type||'').startsWith('AKL_KNOCKOUT_')&&(m.league_id==='ARU Gallaher Shield'||XVN.sourceLeagueIds[m.league_id]===id));
   const defaults=(aucklandArchive?.defaults||[]).filter(m=>m.match_type.startsWith('AKL_KNOCKOUT_'));
   const entries=[...played,...defaults].sort((a,b)=>String(a.date_utc).localeCompare(String(b.date_utc))||String(a.match_id).localeCompare(String(b.match_id)));
   if(entries.length){
    const label=m=>String(m.match_type).slice('AKL_KNOCKOUT_'.length).replace('WAKA_NATHAN','Waka Nathan').replace('POLLARD','Pollard').replace('PRESEASON','Preseason').replace('QUARTER_FINAL','quarterfinal').replace('SEMI_FINAL','semifinal').replaceAll('_',' ');
    const section=document.createElement('section');
    section.id='aucklandPreseasonResults';section.className='section panel';
    section.innerHTML='<h2>Preseason knockout results</h2><p>Separate from Gallaher Shield league standings. LBD / WBD = loss / win by default; no numerical score recorded.</p><div style="overflow-x:auto"><table><thead><tr><th>Date</th><th>Event</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+entries.map(m=>'<tr><td>'+esc(window.WCRMatchStore.formatResultDate(m.date_utc))+'</td><td>'+esc(label(m))+'</td><td>'+(m.home_team_id?resultTeamLink(data,m.home_team_id):esc(m.home_name||'Unknown'))+'</td><td>'+esc(m.home_outcome?m.home_outcome+' – '+m.away_outcome:m.home_score+'–'+m.away_score)+'</td><td>'+(m.away_team_id?resultTeamLink(data,m.away_team_id):esc(m.away_name||'Unknown'))+'</td></tr>').join('')+'</tbody></table></div>';
    (document.getElementById('conferenceResults')||body.closest('table').parentElement).after(section);
   }
  }
  document.getElementById('aucklandTrophyResults')?.remove();
  if(id==='aru-gallaher-shield'&&String(season)==='2022'){
   const trophy=m=>/^(JUBILEE|PORTOLA|PRESIDENTS)_/.test(m.match_type||'')||['CONFERENCE_PLAYOFF','CONFERENCE_FINAL'].includes(m.match_type);
   const games=[...data.matches.filter(m=>String(m.season)===String(season)&&aucklandArchive?.stages?.[m.match_id]&&trophy(m)),...(aucklandArchive?.defaults||[]).filter(trophy)].sort((a,b)=>String(a.date_utc).localeCompare(String(b.date_utc)));
   if(games.length){const section=document.createElement('section');section.id='aucklandTrophyResults';section.className='section panel';const label=m=>m.match_type.startsWith('CONFERENCE')?'Gallaher Shield · '+(m.match_type==='CONFERENCE_FINAL'?'final':'semifinal'):m.match_type.replace('JUBILEE','Jubilee Trophy').replace('PORTOLA','Portola Trophy').replace('PRESIDENTS',"President's Cup").replace('_SEMI_FINAL',' · semifinal').replace('_FINAL',' · final');section.innerHTML='<h2>'+esc(String(season))+' trophy playoffs</h2><div style="overflow-x:auto"><table><thead><tr><th>Date</th><th>Event</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+games.map(m=>'<tr><td>'+esc(window.WCRMatchStore.formatResultDate(m.date_utc))+'</td><td>'+esc(label(m))+'</td><td>'+(m.home_team_id?resultTeamLink(data,m.home_team_id):esc(m.home_name||'Unknown'))+'</td><td>'+esc(m.home_outcome?m.home_outcome+' – '+m.away_outcome:m.home_score+'–'+m.away_score)+'</td><td>'+(m.away_team_id?resultTeamLink(data,m.away_team_id):esc(m.away_name||'Unknown'))+'</td></tr>').join('')+'</tbody></table></div>'; (document.getElementById('conferenceResults')||body.closest('table').parentElement).after(section);}
  }
  const note=document.getElementById('seasonNote');if(note)note.textContent='Showing '+rows.length+' team memberships for the '+season+' season.';
 }
 if(filtered){
  setDivisions();
  division.addEventListener('change',()=>draw(select.value));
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