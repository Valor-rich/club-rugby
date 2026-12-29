(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const smallLogoAttrs=src=>window.WCRLogo?.attrs(src)||'src="'+esc(src)+'" loading="lazy" decoding="async"';
const scoreCrest=(src)=>src?'<span class="score-crest"><img '+smallLogoAttrs(src)+' alt="" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.remove()"></span>':'<span class="score-crest" aria-hidden="true"></span>';
const scoreWithCrests=(score,home,away)=>'<span class="match-score">'+scoreCrest(home)+'<strong>'+esc(score)+'</strong>'+scoreCrest(away)+'</span>';
const initials=s=>String(s||'WCR').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const logo=t=>'<span class="badge" data-initials="'+esc(initials(t.name))+'">'+(t.logo&&!t.logo.endsWith('/')?'<img '+smallLogoAttrs(t.logo)+' alt="" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.parentElement.textContent=this.parentElement.dataset.initials" style="background:white">':esc(initials(t.name)))+'</span>';
const resultTeamLink=(id,name)=>'<a href="'+WCRPro.teamPath(id)+'">'+esc(name)+'</a>';
const teamCell=(t,pro,showCompetition=true)=>{const name=esc(t.name),inner=logo(t)+'<span>'+name+(showCompetition?'<small>'+esc(t.league||t.competition_name||t.country||'')+'</small>':'')+'</span>';return !pro&&t.slug?'<a class="teamcell" href="clubs/'+encodeURIComponent(t.slug)+'.html">'+inner+'</a>' :pro?'<a class="teamcell" href="'+WCRPro.teamPath(t.team_id)+'">'+inner+'</a>':'<span class="teamcell">'+inner+'</span>';};
const row=(t,pro)=>'<tr><td class="rank">'+esc(t.rank)+'</td><td>'+teamCell(t,pro)+'</td><td>'+Number(pro?WCRPro.rating(t.global_rating):t.wcr_rating).toFixed(1)+'</td></tr>';
const pending=()=>Array.from({length:25},(_,i)=>'<tr class="pending"><td class="rank">'+(i+1)+'</td><td><span class="teamcell"><span class="badge">—</span>Awaiting rankings</span></td><td>—</td></tr>').join('');
const empty=(n,s)=>'<tr><td colspan="'+n+'" class="empty">'+esc(s)+'</td></tr>';
const options=(el,vals,compare)=>{if(!el)return;for(const v of [...new Set(vals)].filter(Boolean).sort(compare))el.add(new Option(v,v));};
const value=id=>$(id)?.value||'';
const match=(q,...v)=>v.join(' ').toLowerCase().includes(q.toLowerCase());
const compName=(d,id)=>d.competitions.find(c=>c.competition_id===id)?.name||id;
const labelTeam=(d,id)=>d.teams.find(t=>t.team_id===id)?.name||id;
const family=id=>WCRPro.family(id);
const sameCompetition=(a,b)=>family(a)===family(b);
const publicCompetitions=d=>d.competitions.filter(c=>!c.profile_hidden&&family(c.competition_id)===c.competition_id).map(c=>c.competition_id==='super-rugby-pacific'?{...c,name:'Super Rugby',region:'International'}:c);
const competitionUrl=id=>WCRPro.competitionPath(id);
const inCompetition=(d,t,id)=>sameCompetition(t.competition_id,id)||(d.membership?(d.membership[t.team_id]||[]).includes(family(id)):d.matches.some(m=>sameCompetition(m.competition_id,id)&&(m.home_team_id===t.team_id||m.away_team_id===t.team_id)));
const coverage=(d,id)=>d.coverage?.[family(id)]||{matches:0,seasons:{},teams:[]};
const teamLeague=(d,t)=>({...t,competition_name:compName(d,t.competition_id)});
function bind(ids,draw){ids.forEach(id=>$(id)?.addEventListener('input',draw));draw();}
function proCompetitionCard(d,c,i,ranked){
 const cv=coverage(d,c.competition_id),season=Object.keys(cv.seasons).sort().at(-1);
 const ids=new Set(cv.seasons[season]?.teams||[]);
 const leader=ranked.find(t=>ids.has(t.team_id));
 const path=String(c.logo||'').trim();
 const mark='<span class="pro-competition-placeholder" aria-hidden="true">'+esc(initials(c.name))+'</span>'+(path&&!path.endsWith('/')?'<img class="competition-logo" src="'+esc(path)+'" alt="'+esc(c.name)+' logo" loading="lazy" decoding="async" onerror="this.remove()">':'');
 const status=cv.matches?'Results available':c.status==='planned'?'Planned coverage':'Historical competition';
 return '<a class="card competition-feature-card" href="'+competitionUrl(c.competition_id)+'"><div class="competition-card-top"><span class="competition-number">'+String(i+1).padStart(2,'0')+'</span><span class="competition-country">'+esc(c.region||'International')+'</span></div><div class="competition-card-main"><div class="competition-logo-area pro-competition-logo-area">'+mark+'</div><div class="competition-title-row"><div><h3>'+esc(c.name)+'</h3><div class="competition-card-union">'+esc(status)+'</div></div></div><div class="competition-card-rule"></div><div class="competition-card-stats"><span><strong>'+(season?ids.size:'—')+'</strong> clubs</span><span><strong>'+esc(season||'—')+'</strong> season</span></div></div><div class="competition-card-bottom"><div><span class="competition-leading-label">CURRENT WCR RANKING LEADER</span><strong>'+esc(leader?.name||'No ranked club yet')+'</strong></div><span class="competition-card-arrow" aria-hidden="true">↗</span></div></a>';
}
async function loadLeague(){
 const full=()=>WCRPro.load({includeHistory:false});
 const store=window.WCRMatchStore;
 if(!store?.profile)return full();
 const data=await store.profile('proLeague',full);
 return data.ladders||data.matches?data:full();
}
function proPages(d){
 const stage=$('proResultRows')?window.WCRMatchStore.resultStages(d.matches):null;
 if($('homeProCompetitionGrid')&&window.WCRHomeCompetitions){
  window.WCRHomeCompetitions.render('homeProCompetitionGrid',publicCompetitions(d).map(c=>({name:c.name,logo:c.logo,subtitle:[c.region,c.status==='planned'?'Planned coverage':c.status==='historical'?'Historical':'Professional'].filter(Boolean).join(' · '),href:competitionUrl(c.competition_id)})));
 }

 const ranked=WCRPro.ranked(d);
 if($('proTop25')){$('proTop25').innerHTML=ranked.length?ranked.slice(0,25).map(t=>row(teamLeague(d,t),true)).join(''):pending();$('proLadderNote').textContent=ranked.length?ranked.length+' ranked professional teams · provisional':'Professional results are being collected; global rankings await verification and calibration.';}
 if($('proCompetitionGrid')){
 const old=new URLSearchParams(location.search).get('competition');
 if(old&&publicCompetitions(d).some(c=>c.competition_id===family(old))){location.replace(competitionUrl(old));return;}
 $('proCompetitionGrid').innerHTML=publicCompetitions(d).map((c,i)=>proCompetitionCard(d,c,i,ranked)).join('')||'<p class="empty">No professional competitions available.</p>';
 }
 if($('proCompetitionHome')){
 const id=family($('proCompetitionHome').dataset.competition||new URLSearchParams(location.search).get('competition')||''),c=publicCompetitions(d).find(c=>c.competition_id===id),el=$('proCompetitionHome');
 if(!c){el.innerHTML='<h1>Competition not found</h1><p><a href="pro-competitions.html">Browse competitions</a></p>';return;}
 if(!el.dataset.competition&&WCRPro.routes()){location.replace(competitionUrl(id)+location.hash);return;}
 if(!el.dataset.competition)document.title=c.name+' | World Club Rugby';
 const cv=coverage(d,id),ts=d.teams.filter(t=>inCompetition(d,t,id)),seasons=Object.keys(cv.seasons).sort().reverse(),q=encodeURIComponent(id);
 const variants=d.competitions.filter(v=>sameCompetition(v.competition_id,id));
 const eraLabel=s=>id==='top-14'?variants.find(v=>(v.imported_seasons||[]).map(String).includes(s))?.name||c.name:'';

 const region=c.region||'International';
 const description=c.description||'Explore the professional rugby competition, participating clubs and historical results recorded by WCR.';
 const fields=[['Region',region],['Format','Professional club rugby'],['Recorded teams',ts.length],['Recorded matches',cv.matches],['Recorded seasons',seasons.length]];
 const website=String(c.website||'').trim();
 if(/^https?:\/\//i.test(website))fields.push(['Official website',website]);
 el.innerHTML='<section class="section pro-competition-profile"><a class="text-link" href="pro-competitions.html">← All professional competitions</a><div class="eyebrow">World Club Rugby competition profile</div><div class="competition-hero pro-profile-hero"><div><div class="eyebrow">'+esc(region)+'</div><h2>'+esc(c.name)+'</h2><p>'+esc(description)+'</p></div>'+(c.logo?'<img class="pro-profile-logo" src="'+esc(c.logo)+'" alt="'+esc(c.name)+' logo" decoding="async" onerror="this.remove()">':'')+'</div><section class="competition-map-section"><h2>Competition map</h2><div id="proCompetitionMap" class="competition-map wcr-interactive-map" aria-label="Map of recorded home grounds"></div><p id="proCompetitionMapNote" class="small" role="status"></p><div id="proCompetitionMapMissing" class="small"></div></section>'+'<div class="competition-facts">'+fields.map(([k,v])=>'<div class="competition-fact"><span>'+esc(k)+'</span><strong>'+(k==='Official website'?'<a href="'+esc(v)+'" target="_blank" rel="noopener noreferrer">Visit website ↗</a>':esc(v))+'</strong></div>').join('')+'</div>'+(c.coverage_status&&['major-league-rugby','top-14'].includes(id)?'<p class="small">'+esc(c.coverage_status)+'</p>':'')+'<div class="section-head"><div><h2>Participating clubs</h2><p>View recorded teams by season and their current WCR professional rankings.</p></div><label>Season <select id="proProfileSeason" class="select">'+seasons.map(s=>'<option value="'+esc(s)+'">'+esc(s+(eraLabel(s)?' · '+eraLabel(s):''))+' season</option>').join('')+'<option value="">All recorded seasons</option></select></label></div><p id="proProfileNote" class="small"></p><div class="table-wrap"><table><thead><tr><th>Pro rank</th><th>Club</th><th>Country</th><th>WCR rating</th></tr></thead><tbody id="proProfileRows"></tbody></table></div><div class="grid section"><a class="card wcr-pro-card" href="pro-clubs.html?competition='+q+'"><h3>Teams</h3><p>Explore participating teams</p></a><a class="card wcr-pro-card" href="pro-results.html?competition='+q+'"><h3>Results</h3><p>Browse match history</p></a><a class="card wcr-pro-card" href="pro-rankings.html?competition='+q+'"><h3>Rankings</h3><p>WCR professional ratings</p></a></div><div class="competition-history"><h2>Season archive</h2><div class="competition-history-list">'+(seasons.map(s=>'<a class="competition-history-item" href="pro-results.html?competition='+q+'&amp;season='+encodeURIComponent(s)+'"><strong>'+esc(s)+'</strong>'+(eraLabel(s)?' · '+esc(eraLabel(s)):'')+' · '+cv.seasons[s].matches+' recorded matches</a>').join('')||'<p>Results coverage is planned.</p>')+'</div></div>'+(variants.length>1?'<div class="competition-history"><h2>Competition history</h2><div class="competition-history-list">'+variants.map(v=>'<span class="competition-history-item">'+esc(v.name)+(id==='top-14'&&v.coverage_status?'<br><small>'+esc(v.coverage_status)+'</small>':'')+'</span>').join('')+'</div></div>':'')+'</section>';
 const select=$('proProfileSeason');
 const store=window.WCRMatchStore;
 const ladderRows=d.ladders||store?.seasonTables?.((d.matches||[]).filter(m=>sameCompetition(m.competition_id,id)),id)||[];
 const byTeam=new Map(d.teams.map(t=>[t.team_id,t]));
 function drawProfile(){
  const season=select.value,ids=new Set(cv.seasons[season]?.teams||[]);
  const teams=ts.filter(t=>!season||ids.has(t.team_id)).sort((a,b)=>(a.rank??Infinity)-(b.rank??Infinity)||a.name.localeCompare(b.name));
  $('proProfileRows').innerHTML=teams.map(t=>'<tr><td class="rank">'+esc(t.rank??'—')+'</td><td>'+teamCell(t,true,false)+'</td><td>'+esc(t.country||'—')+'</td><td>'+(t.rank!=null&&Number.isFinite(Number(t.global_rating))?WCRPro.rating(t.global_rating).toFixed(1):'—')+'</td></tr>').join('')||empty(4,'No teams recorded for this selection.');
  window.WCRProMap?.render($('proCompetitionMap'),teams,$('proCompetitionMapNote'),$('proCompetitionMapMissing'));
  store?.showTables?.($('proProfileRows'),ladderRows,season,season,
   key=>byTeam.has(key)?teamCell(byTeam.get(key),true,false):esc(key),
   (g,list)=>list.length>1?(variants.find(v=>v.competition_id===g.edition)?.name||g.edition):'',esc);
  $('proProfileNote').textContent='Showing '+teams.length+' recorded teams'+(season?' for '+season:' across all seasons')+'. Rankings are current, not historical season standings.';
 }
 select.addEventListener('change',drawProfile);drawProfile();
 }
 if(!$('proStatus'))return;
 // Use the latest season per competition, including for clubs that changed leagues.
 const rosters=new Map(),currentIds=new Set();
 let historical=false;
 if($('proClubGrid')){
  for(const c of publicCompetitions(d)){
   const seasons=d.coverage?.[c.competition_id]?.seasons||{};
   const latest=Object.keys(seasons).sort((a,b)=>b.localeCompare(a,'en',{numeric:true}))[0];
   if(!latest)continue;
   const ids=new Set(seasons[latest].teams);
   rosters.set(c.competition_id,{latest,ids});
   for(const id of ids)currentIds.add(id);
  }
  for(const id of ['proCurrent','proHistorical']){
   $(id)?.addEventListener('click',()=>{historical=id==='proHistorical';draw();});
  }
 }
 const select=$('proCompetition'),selectable=$('proResultRows')?[...publicCompetitions(d),...d.competitions.filter(c=>c.profile_hidden)]:publicCompetitions(d);for(const c of selectable)select.add(new Option(c.name,c.competition_id));
 const chosen=new URLSearchParams(location.search).get('competition');if(chosen&&selectable.some(c=>c.competition_id===family(chosen)))select.value=family(chosen);
 options($('proCountry'),d.teams.map(t=>t.country));options($('proSeason'),(d.matches||[]).map(m=>String(m.season||m.date_utc.slice(0,4))),(a,b)=>b.localeCompare(a,'en',{numeric:true}));
 if($('proSeason'))$('proSeason').value=new URLSearchParams(location.search).get('season')||'';
 let resultPage=0;const PAGE=100;const prev=$('proPrev'),next=$('proNext');
 const draw=()=>{
 const q=value('proSearch'),cid=value('proCompetition'),country=value('proCountry'),season=value('proSeason');
 let teams=( $('proRankRows')?ranked:d.teams.slice().sort((a,b)=>a.name.localeCompare(b.name))).filter(t=>(!cid||inCompetition(d,t,cid))&&(!country||t.country===country)&&match(q,t.name,t.city,t.state,t.country,compName(d,t.competition_id)));
 if($('proRankRows')){$('proRankRows').innerHTML=teams.map(t=>'<tr><td class="rank">'+esc(t.rank)+'</td><td>'+teamCell(t,true,false)+'</td><td>'+esc(compName(d,t.competition_id))+'</td><td>'+esc(t.country)+'</td>'+['played','won','drawn','lost','form'].map(k=>'<td>'+esc(t[k]??'—')+'</td>').join('')+'<td><strong>'+WCRPro.rating(t.global_rating).toFixed(1)+'</strong></td></tr>').join('')||empty(10,d.ranking_status==='pre-launch'?'Professional rankings coming soon — no calibrated rankings published.':'No matching professional teams.');$('proStatus').textContent=teams.length+' ranked teams · provisional';}
 if($('proClubGrid')){
  const roster=rosters.get(cid);
  if($('proCurrent')){
   const active=roster?.ids||currentIds;
   const current=[],past=[];
   for(const team of teams)(active.has(team.team_id)?current:past).push(team);
   $('proCurrentCount').textContent=current.length;
   $('proHistoricalCount').textContent=past.length;
   $('proCurrent').setAttribute('aria-pressed',String(!historical));
   $('proHistorical').setAttribute('aria-pressed',String(historical));
   teams=historical?past:current;
  }
  window.WCRProMap?.render($('proDirectoryMap'),teams,$('proDirectoryMapNote'),$('proDirectoryMapMissing'));$('proClubGrid').innerHTML=teams.map(t=>'<a class="card" href="'+WCRPro.teamPath(t.team_id)+'"><div class="teamcell">'+logo(t)+'<h3>'+esc(t.name)+'</h3></div><p>'+esc([t.city,t.state,t.country].filter(Boolean).join(', '))+'</p><p>'+esc(compName(d,t.competition_id))+'</p><p>'+esc(t.stadium||'Venue not recorded')+'</p><div class="eyebrow">'+(t.rank==null?'Not yet globally ranked':'#'+esc(t.rank)+' · '+WCRPro.rating(t.global_rating).toFixed(1)+' WCR rating')+'</div></a>').join('')||'<p class="empty">No professional teams available for this selection.</p>';$('proStatus').textContent=teams.length+(teams.length===1?' team':' teams')+' · '+
   (roster?(historical?'Previous participants outside the ':'Participants in the ')+roster.latest+' season':
    historical?'Absent from the latest season of every listed competition':'In the latest season of at least one listed competition');
 }
 if($('proResultRows')){const logos=new Map(d.teams.map(t=>[t.team_id,t.logo]));const ms=d.matches.filter(m=>(!cid||sameCompetition(m.competition_id,cid))&&(!season||String(m.season||m.date_utc.slice(0,4))===season)&&match(q,labelTeam(d,m.home_team_id),labelTeam(d,m.away_team_id),m.home_team_source,m.away_team_source,m.venue_name,compName(d,m.competition_id))).sort((a,b)=>b.date_utc.localeCompare(a.date_utc));resultPage=Math.min(resultPage,Math.max(0,Math.ceil(ms.length/PAGE)-1));const start=resultPage*PAGE;$('proResultRows').innerHTML=ms.slice(start,start+PAGE).map(m=>'<tr><td>'+esc(window.WCRMatchStore.formatResultDate(m.date_utc))+'</td><td>'+esc(compName(d,m.competition_id))+'</td><td class="result-stage">'+esc(stage(m))+'</td><td>'+resultTeamLink(m.home_team_id,m.home_team_source||labelTeam(d,m.home_team_id))+'</td><td>'+scoreWithCrests(m.home_score+' – '+m.away_score,logos.get(m.home_team_id),logos.get(m.away_team_id))+'</td><td>'+resultTeamLink(m.away_team_id,m.away_team_source||labelTeam(d,m.away_team_id))+'</td><td>'+esc(m.venue_name||'')+'</td></tr>').join('')||empty(7,'No professional matches recorded for this selection.');$('proStatus').textContent=ms.length?'Showing '+(start+1)+'–'+Math.min(start+PAGE,ms.length)+' of '+ms.length+' matches':'0 matches';if(prev)prev.disabled=resultPage===0;if(next)next.disabled=start+PAGE>=ms.length;}
 };
 if(prev)prev.onclick=()=>{resultPage--;draw();};if(next)next.onclick=()=>{resultPage++;draw();};
 bind(['proSearch','proCompetition','proCountry','proSeason'],()=>{resultPage=0;draw();});
}
function groupVenues(rows){const groups=new Map();let missing=0;for(const t of rows){if(!String(t.stadium||'').trim()){missing++;continue;}const k=[t.stadium,t.city,t.country].map(v=>String(v||'').trim().toLowerCase()).join('|');if(!groups.has(k))groups.set(k,{key:k,name:t.stadium,city:t.city,country:t.country,teams:[],levels:new Set()});const g=groups.get(k);g.teams.push(t);g.levels.add(t.level);}return {venues:[...groups.values()].sort((a,b)=>a.name.localeCompare(b.name)),missing};}
function venuePage(club,pro,photos){
 const rows=[...club.metaRows.map(t=>({...t,name:t.team_name,level:t.rugby_category,slug:club.byId.get(XVN.key(t.team_id))?.slug})),...pro.teams.map(t=>({...t,level:'pro'}))];
 const {venues,missing}=groupVenues(rows);$('venueTotal').textContent=venues.length;$('venueCountries').textContent=new Set(venues.map(v=>v.country).filter(Boolean)).size;$('venueMissing').textContent=missing;options($('venueCountry'),venues.map(v=>v.country));
 const map=new Map(photos.filter(p=>p.key&&p.image).map(p=>[p.key,p]));let limit=12;
 function draw(){const q=value('venueSearch'),country=value('venueCountry'),level=value('venueLevel'),a=venues.filter(v=>(!country||v.country===country)&&(!level||v.levels.has(level))&&match(q,v.name,v.city,v.country,...v.teams.filter(t=>!level||level===t.level).map(t=>t.name)));$('venueGrid').innerHTML=a.slice(0,limit).map(v=>{const p=map.get(v.key),photo=p?'<img src="'+esc(p.image)+'" alt="'+esc(v.name)+'" loading="lazy" onerror="this.src=\'assets/venue-placeholder.svg\';this.onerror=null;this.nextElementSibling.hidden=false"><span hidden>Photo unavailable</span>':'<img src="assets/venue-placeholder.svg" alt="" loading="lazy"><span>Photo to be sourced</span>';return '<article class="card wcr-venue"><div class="wcr-venue-photo">'+photo+'</div><div class="wcr-venue-body"><div class="eyebrow">'+esc(v.country)+'</div><h3>'+esc(v.name)+'</h3><p>'+esc(v.city)+'</p><p>'+v.teams.filter(t=>!level||level===t.level).map(t=>t.level==='pro'?'<a href="'+WCRPro.teamPath(t.team_id)+'">'+esc(t.name)+'</a>':t.slug?'<a href="clubs/'+encodeURIComponent(t.slug)+'.html">'+esc(t.name)+'</a>':esc(t.name)).join(' · ')+'</p>'+(p&&(p.credit||p.license)?'<p class="small">'+[p.credit,p.license].filter(Boolean).map(esc).join(' · ')+'</p>':'')+'</div></article>';}).join('')||'<p class="empty">No recorded venues match these filters.</p>';$('venueStatus').textContent='Showing '+Math.min(limit,a.length)+' of '+a.length+' venue groups';$('venueMore').hidden=a.length<=limit;}
 $('venueMore').addEventListener('click',()=>{limit+=24;draw();});['venueSearch','venueCountry','venueLevel'].forEach(id=>$(id).addEventListener('input',()=>{limit=12;draw();}));draw();
}
window.WCRLevels={groupVenues,pending};
if($('clubTop25')){
 XVN.load('',{includeMatches:false}).then(data=>{
  for(const category of ['club','collegiate']){
   const teams=data.teams.filter(t=>t.rugby_category===category&&t.rank!=null).sort((a,b)=>a.rank-b.rank);
   $(category+'Top25').innerHTML=teams.slice(0,25).map((t,i)=>row({...t,rank:i+1},false)).join('')||empty(3,'No ranked teams.');
   $(category+'LadderNote').textContent=teams.length+' ranked '+category+' teams';
  }
 }).catch(e=>{for(const id of ['clubTop25','collegiateTop25'])$(id).innerHTML=empty(3,e.message);});
}
if($('venueGrid'))Promise.all([XVN.load('',{includeMatches:false}),WCRPro.loadSummary(),fetch('data/venue_photos.json').then(r=>r.ok?r.json():[]).catch(()=>[])]).then(([c,p,photos])=>venuePage(c,p,Array.isArray(photos)?photos:[])).catch(e=>{$('venueStatus').textContent=e.message;});
else if($('proTop25')||$('proStatus')||$('proCompetitionGrid')||$('proCompetitionHome'))($('proResultRows')?WCRPro.load({includeHistory:false}):$('proCompetitionHome')?loadLeague():WCRPro.loadSummary()).then(proPages).catch(e=>{if($('homeProCompetitionGrid'))window.WCRHomeCompetitions?.error('homeProCompetitionGrid');if($('proTop25'))$('proTop25').innerHTML=empty(3,e.message);if($('proStatus'))$('proStatus').textContent=e.message;if($('proCompetitionGrid'))$('proCompetitionGrid').textContent=e.message;if($('proCompetitionHome')){const h=$('proCompetitionHome');if(h.querySelector('[data-wcr-seo]'))h.insertAdjacentHTML('beforeend','<p class="empty">'+esc(e.message)+'</p>');else h.textContent=e.message;}});
})();
