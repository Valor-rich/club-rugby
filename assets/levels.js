(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials=s=>String(s||'WCR').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const logo=t=>'<span class="badge">'+esc(initials(t.name))+(t.logo&&!t.logo.endsWith('/')?'<img src="'+esc(t.logo)+'" alt="" loading="lazy" onerror="this.remove()" style="background:white">':'')+'</span>';
const teamCell=(t,pro)=>{const name=esc(t.name),inner=logo(t)+'<span>'+name+'<small>'+esc(t.league||t.competition_name||t.country||'')+'</small></span>';return !pro&&t.slug?'<a class="teamcell" href="clubs/'+encodeURIComponent(t.slug)+'.html">'+inner+'</a>':'<span class="teamcell">'+inner+'</span>';};
const row=(t,pro)=>'<tr><td class="rank">'+esc(t.rank)+'</td><td>'+teamCell(t,pro)+'</td><td>'+Number(pro?WCRPro.rating(t.global_rating):t.wcr_rating).toFixed(1)+'</td></tr>';
const pending=()=>Array.from({length:25},(_,i)=>'<tr class="pending"><td class="rank">'+(i+1)+'</td><td><span class="teamcell"><span class="badge">—</span>Awaiting rankings</span></td><td>—</td></tr>').join('');
const empty=(n,s)=>'<tr><td colspan="'+n+'" class="empty">'+esc(s)+'</td></tr>';
const options=(el,vals)=>{if(!el)return;for(const v of [...new Set(vals)].filter(Boolean).sort())el.add(new Option(v,v));};
const value=id=>$(id)?.value||'';
const match=(q,...v)=>v.join(' ').toLowerCase().includes(q.toLowerCase());
const compName=(d,id)=>d.competitions.find(c=>c.competition_id===id)?.name||id;
const labelTeam=(d,id)=>d.teams.find(t=>t.team_id===id)?.name||id;
const inCompetition=(d,t,id)=>t.competition_id===id||d.matches.some(m=>m.competition_id===id&&(m.home_team_id===t.team_id||m.away_team_id===t.team_id));
const teamLeague=(d,t)=>({...t,competition_name:compName(d,t.competition_id)});
function bind(ids,draw){ids.forEach(id=>$(id)?.addEventListener('input',draw));draw();}
function proPages(d){
 const ranked=WCRPro.ranked(d);
 if($('proTop25')){$('proTop25').innerHTML=ranked.length?ranked.slice(0,25).map(t=>row(teamLeague(d,t),true)).join(''):pending();$('proLadderNote').textContent=ranked.length?'Independent WCR Pro ratings.':'Professional results are being collected; global rankings await verification and calibration.';}
 if($('proCompetitionGrid')){
 $('proCompetitionGrid').innerHTML=d.competitions.map(c=>'<a class="card wcr-pro-card" href="pro-competitions.html?competition='+encodeURIComponent(c.competition_id)+'#proCompetitionDetail"><div class="eyebrow">'+esc(c.region)+'</div><h3>'+esc(c.name)+'</h3><p>'+esc(c.status==='planned'?'Planned coverage':c.status==='historical'?'Historical competition': 'Results available')+'</p><span class="text-link">Explore competition →</span></a>').join('');
 const id=new URLSearchParams(location.search).get('competition'),c=d.competitions.find(c=>c.competition_id===id);
 if(c){const detail=$('proCompetitionDetail');detail.hidden=false;const ts=d.teams.filter(t=>inCompetition(d,t,id)),ms=d.matches.filter(m=>m.competition_id===id);detail.innerHTML='<div class="card"><h2>'+esc(c.name)+'</h2><p>'+ts.length+' recorded teams · '+ms.length+' recorded matches</p><p><a class="text-link" href="pro-clubs.html?competition='+encodeURIComponent(id)+'">View teams →</a> · <a class="text-link" href="pro-results.html?competition='+encodeURIComponent(id)+'">View results →</a></p></div>';}
 }
 if(!$('proStatus'))return;
 const select=$('proCompetition');for(const c of d.competitions)select.add(new Option(c.name,c.competition_id));
 const chosen=new URLSearchParams(location.search).get('competition');if(d.competitions.some(c=>c.competition_id===chosen))select.value=chosen;
 options($('proCountry'),d.teams.map(t=>t.country));options($('proSeason'),d.matches.map(m=>String(m.season||m.date_utc.slice(0,4))));
 bind(['proSearch','proCompetition','proCountry','proSeason'],()=>{
 const q=value('proSearch'),cid=value('proCompetition'),country=value('proCountry'),season=value('proSeason');
 const teams=( $('proRankRows')?ranked:d.teams.slice().sort((a,b)=>a.name.localeCompare(b.name))).filter(t=>(!cid||inCompetition(d,t,cid))&&(!country||t.country===country)&&match(q,t.name,t.country,compName(d,t.competition_id)));
 if($('proRankRows')){$('proRankRows').innerHTML=teams.map(t=>'<tr><td class="rank">'+esc(t.rank)+'</td><td>'+teamCell(teamLeague(d,t),true)+'</td><td>'+esc(compName(d,t.competition_id))+'</td><td>'+esc(t.country)+'</td>'+['played','won','drawn','lost','form'].map(k=>'<td>'+esc(t[k]??'—')+'</td>').join('')+'<td><strong>'+WCRPro.rating(t.global_rating).toFixed(1)+'</strong></td></tr>').join('')||empty(10,d.ranking_status==='pre-launch'?'Professional rankings coming soon — no calibrated rankings published.':'No matching professional teams.');$('proStatus').textContent=teams.length+' ranked teams';}
 if($('proClubGrid')){$('proClubGrid').innerHTML=teams.map(t=>'<article class="card"><div class="teamcell">'+logo(t)+'<strong>'+esc(t.name)+'</strong></div><p>'+esc(compName(d,t.competition_id))+' · '+esc(t.country)+'</p><p>'+esc(t.stadium||'Venue not recorded')+(t.status==='historical'?' · Historical team':'')+'</p></article>').join('')||'<p class="empty">No professional teams available for this selection.</p>';$('proStatus').textContent=teams.length+' teams';}
 if($('proResultRows')){const ms=d.matches.filter(m=>(!cid||m.competition_id===cid)&&(!season||String(m.season||m.date_utc.slice(0,4))===season)&&match(q,labelTeam(d,m.home_team_id),labelTeam(d,m.away_team_id),m.home_team_source,m.away_team_source,m.venue_name)).sort((a,b)=>b.date_utc.localeCompare(a.date_utc));$('proResultRows').innerHTML=ms.map(m=>'<tr><td>'+esc(m.date_utc)+'</td><td>'+esc(compName(d,m.competition_id))+'</td><td>'+esc(m.home_team_source||labelTeam(d,m.home_team_id))+'</td><td><strong>'+m.home_score+' – '+m.away_score+'</strong></td><td>'+esc(m.away_team_source||labelTeam(d,m.away_team_id))+'</td><td>'+esc(m.venue_name||'')+'</td></tr>').join('')||empty(6,'No professional matches recorded for this selection.');$('proStatus').textContent=ms.length+' matches';}
 });
}
function groupVenues(rows){const groups=new Map();let missing=0;for(const t of rows){if(!String(t.stadium||'').trim()){missing++;continue;}const k=[t.stadium,t.city,t.country].map(v=>String(v||'').trim().toLowerCase()).join('|');if(!groups.has(k))groups.set(k,{key:k,name:t.stadium,city:t.city,country:t.country,teams:[],levels:new Set()});const g=groups.get(k);g.teams.push(t);g.levels.add(t.level);}return {venues:[...groups.values()].sort((a,b)=>a.name.localeCompare(b.name)),missing};}
function venuePage(club,pro,photos){
 const rows=[...club.metaRows.map(t=>({...t,name:t.team_name,level:'club',slug:club.byId.get(XVN.key(t.team_id))?.slug})),...pro.teams.map(t=>({...t,level:'pro'}))];
 const {venues,missing}=groupVenues(rows);$('venueTotal').textContent=venues.length;$('venueCountries').textContent=new Set(venues.map(v=>v.country).filter(Boolean)).size;$('venueMissing').textContent=missing;options($('venueCountry'),venues.map(v=>v.country));
 const map=new Map(photos.filter(p=>p.key&&p.image&&p.source_url&&p.credit&&p.license).map(p=>[p.key,p]));let limit=12;
 function draw(){const q=value('venueSearch'),country=value('venueCountry'),level=value('venueLevel'),a=venues.filter(v=>(!country||v.country===country)&&(!level||v.levels.has(level))&&match(q,v.name,v.city,v.country,...v.teams.map(t=>t.name)));$('venueGrid').innerHTML=a.slice(0,limit).map(v=>{const p=map.get(v.key),photo=p?'<img src="'+esc(p.image)+'" alt="'+esc(v.name)+'" loading="lazy" onerror="this.src=\'assets/venue-placeholder.svg\';this.onerror=null;this.nextElementSibling.hidden=false"><span hidden>Photo unavailable</span>':'<img src="assets/venue-placeholder.svg" alt="" loading="lazy"><span>Photo to be sourced</span>';return '<article class="card wcr-venue"><div class="wcr-venue-photo">'+photo+'</div><div class="wcr-venue-body"><div class="eyebrow">'+esc(v.country)+'</div><h3>'+esc(v.name)+'</h3><p>'+esc(v.city)+'</p><p>'+v.teams.map(t=>t.slug?'<a href="clubs/'+encodeURIComponent(t.slug)+'.html">'+esc(t.name)+'</a>':esc(t.name)).join(' · ')+'</p>'+(p?'<p class="small">'+esc(p.credit)+' · '+esc(p.license)+'</p>':'')+'</div></article>';}).join('')||'<p class="empty">No recorded venues match these filters.</p>';$('venueStatus').textContent='Showing '+Math.min(limit,a.length)+' of '+a.length+' venue groups';$('venueMore').hidden=a.length<=limit;}
 $('venueMore').addEventListener('click',()=>{limit+=24;draw();});['venueSearch','venueCountry','venueLevel'].forEach(id=>$(id).addEventListener('input',()=>{limit=12;draw();}));draw();
}
window.WCRLevels={groupVenues,pending};
if($('clubTop25'))XVN.load('').then(d=>{$('clubTop25').innerHTML=d.teams.filter(t=>t.rank!=null).sort((a,b)=>a.rank-b.rank).slice(0,25).map(t=>row(t,false)).join('')||empty(3,'No ranked teams.');}).catch(e=>{$('clubTop25').innerHTML=empty(3,e.message);});
if($('venueGrid'))Promise.all([XVN.load(''),WCRPro.load(),fetch('data/venue_photos.json').then(r=>r.ok?r.json():[]).catch(()=>[])]).then(([c,p,photos])=>venuePage(c,p,Array.isArray(photos)?photos:[])).catch(e=>{$('venueStatus').textContent=e.message;});
else if($('proTop25')||$('proStatus')||$('proCompetitionGrid'))WCRPro.load().then(proPages).catch(e=>{if($('proTop25'))$('proTop25').innerHTML=empty(3,e.message);if($('proStatus'))$('proStatus').textContent=e.message;if($('proCompetitionGrid'))$('proCompetitionGrid').textContent=e.message;});
})();