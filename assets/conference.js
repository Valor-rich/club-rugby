const el=id=>document.getElementById(id);
const esc=XVN.escape;
const year=el('year'), group=el('group'), panels=el('panels');
const nav=document.querySelector('#conference nav');
const parent=XVN.conferences.find(p=>p.parent_conference_id===el('conference').dataset.parent);
const query=new URLSearchParams(location.search);
const tabs=['Overview','Teams','Standings','Results','History'];
let tab=tabs.includes(query.get('tab'))?query.get('tab'):tabs[0];
const unique=values=>[...new Set(values)];
const label=m=>m.governing_body+' '+m.division;
const table=(headers,rows)=>'<div class="table-wrap"><table><thead><tr>'+
 headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
 rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const scored=m=>Number.isFinite(m.home_score)&&Number.isFinite(m.away_score)&&m.match_status==='played';

function standings(rows,games,team){
 const stats=new Map(rows.map(r=>[r.team_id,{id:r.team_id,w:0,d:0,l:0,pd:0}]));
 for(const m of games){
  const h=stats.get(m.home_team_id),a=stats.get(m.away_team_id);
  if(!h||!a||!scored(m)||m.match_type!=='CONFERENCE')continue;
  const diff=m.home_score-m.away_score;
  h.pd+=diff;a.pd-=diff;
  h[diff>0?'w':diff?'l':'d']++;
  a[diff<0?'w':diff?'l':'d']++;
 }
 if(![...stats.values()].some(s=>s.w+s.d+s.l))return '<p>No scored round-robin matches recorded.</p>';
 return '<p>WCR round-robin records by wins, then points difference. Official bonus points and tiebreakers are excluded.</p>'+
 table(['Team','P','W','D','L','PD'],[...stats.values()].sort((a,b)=>b.w-a.w||b.pd-a.pd)
 .map(s=>[team(s.id),s.w+s.d+s.l,s.w,s.d,s.l,s.pd]));
}

XVN.load('../',{includeUnratedMatches:true}).then(data=>{
 const members=data.teamCompetitions.filter(m=>parent.children.includes(m.competition_id));
 const fixtures=data.matches.filter(m=>parent.children.includes(m.competition_id)&&m.match_type.startsWith('CONFERENCE')).reverse();
 const seasons=unique(members.map(m=>String(m.season))).sort((a,b)=>b-a);
 const path=id=>{const slug=data.byId.get(XVN.key(id))?.slug;return slug?'../clubs/'+encodeURIComponent(slug)+'.html':'';};
 const team=id=>{const name=esc(XVN.teamName(data,id));return path(id)?'<a href="'+path(id)+'">'+name+'</a>':name;};
 for(const s of seasons)year.add(new Option(s,s));
 if(seasons.includes(query.get('season')))year.value=query.get('season');
 function options(value){
  const labels=unique(members.filter(m=>String(m.season)===year.value).map(label)).sort();
  group.replaceChildren(new Option('All divisions',''));
  for(const body of unique(labels.map(l=>l.split(' ')[0]))){
   const divisions=labels.filter(l=>l.startsWith(body+' '));
   if(divisions.length>1)group.add(new Option(body,body));
   for(const l of divisions)group.add(new Option(l,l));
  }
  group.value=labels.find(l=>l.startsWith(value+' ')&&labels.filter(x=>x.startsWith(value+' ')).length===1)||value||'';
  if(group.selectedIndex<0)group.selectedIndex=0;
 }
 const crumbs=document.createElement('nav');
 crumbs.setAttribute('aria-label','Breadcrumb');
 crumbs.style.padding='18px 0';
 document.querySelector('main').prepend(crumbs);
 function draw(){
  const home='../collegiate-competitions.html';
  const path=/^(CRAA|NCR) D[0-9]+A*$/.test(group.value)?'<a href="'+home+'?division=USA-'+encodeURIComponent(group.value.replace(' ','-'))+'">'+esc(group.value)+'</a> › ':'';
  crumbs.innerHTML='<a href="'+home+'">Collegiate</a> › <a href="'+home+'?country=USA">USA</a> › '+path+esc(parent.parent_conference_name);
  nav.replaceChildren(...tabs.map(t=>{
   const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',String(tab===t));
   b.onclick=()=>{tab=t;draw();};return b;
  }));
  const rows=members.filter(m=>(tab==='History'||String(m.season)===year.value)&&
   (!group.value||group.value===label(m)||group.value===m.governing_body));
  year.hidden=tab==='History';
  panels.innerHTML='';
  for(const season of seasons){
   for(const id of parent.children){
    const roster=rows.filter(m=>String(m.season)===season&&m.competition_id===id);
    if(!roster.length)continue;
    const games=fixtures.filter(m=>String(m.season)===season&&m.competition_id===id);
    const assigned=new Set();
    for(const l of unique(roster.map(label)).sort()){
     const division=roster.filter(m=>label(m)===l);
     const ids=new Set(division.map(m=>m.team_id));
     const matches=games.filter(m=>ids.has(m.home_team_id)&&ids.has(m.away_team_id));
     matches.forEach(m=>assigned.add(m));
     let html=division.length+' team'+(division.length===1?'':'s')+' · '+matches.filter(scored).length+' recorded results';
     if(tab==='Overview'&&parent.pathways[l])html+='<p><a href="'+parent.pathways[l]+'.html">'+esc(l)+' national championship pathway →</a></p>';
     if(tab==='Teams')html=table(['Team','Group','Current collegiate rank','WCR rating'],division.map(m=>{
      const t=data.byId.get(XVN.key(m.team_id));
      return [team(m.team_id),esc(m.conference||'—'),t?.rank??'—',t?.rank?Number(t.wcr_rating).toFixed(1):'—'];
     }));
     if(tab==='Standings')html=standings(division,matches,team);
     if(tab==='Results')html=results(matches);
     if(tab==='History')html+=' · <a href="?season='+season+'&amp;group='+encodeURIComponent(l)+'&amp;tab=Results">View results →</a>';
     panel(season+' · '+l,html);
    }
    const others=games.filter(m=>!assigned.has(m));
    if(tab==='Results'&&others.length&&(!group.value||group.value===roster[0].governing_body))
     panel(season+' · '+roster[0].governing_body+' · Cross-division or unconfirmed',results(others));
   }
  }
  el('grounds').hidden=!window.WCRProMap||!['Overview','Teams'].includes(tab);
  if(!el('grounds').hidden){
   const teams=unique(rows.map(m=>XVN.key(m.team_id))).map(team_id=>({...data.metaById.get(team_id),team_id,name:XVN.teamName(data,team_id)}));
   window.WCRProMap.render(el('competitionMap'),teams,el('competitionMapNote'),el('competitionMapMissing'),{includeCampus:true,profile:t=>path(t.team_id)});
  }
 }
 function panel(title,html){panels.insertAdjacentHTML('beforeend','<article><h2>'+esc(title)+'</h2>'+html+'</article>');}
 function results(games){
  return games.length?table(['Date','Home','Score','Away'],games.map(m=>[esc(WCRMatchStore.formatResultDate(m.date_utc)),
   m.home_team_id?team(m.home_team_id):esc(m.home_name||'Unknown'),scored(m)?m.home_score+'–'+m.away_score:'Unconfirmed',
   m.away_team_id?team(m.away_team_id):esc(m.away_name||'Unknown')])):'No fixtures recorded.';
 }
 options(query.get('group')||query.get('body'));
 year.onchange=()=>{options(group.value);draw();};
 group.onchange=draw;
 draw();
}).catch(e=>{panels.textContent=e.message;});
