const esc = s => XVN.escape(s);
const initials = s => String(s||'XV').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const smallLogoAttrs=src=>window.WCRLogo?.attrs(src)||'src="'+esc(src)+'" loading="lazy" decoding="async"';
const badge = t => `<span class="badge" data-initials="${esc(initials(t.name))}">${t.logo ? `<img ${smallLogoAttrs(t.logo)} alt="${esc(t.name)} badge" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.parentElement.textContent=this.parentElement.dataset.initials">` : esc(initials(t.name))}</span>`;
function clubCard(group){
 const t=group.club, multi=group.teams.length>1;
 const rank=team=>team.status==='historical'?'Historical programme':team.rank==null?'Not globally ranked':'#'+esc(team.rank)+' · '+(team.wcr_rating==null?'—':Number(team.wcr_rating).toFixed(1))+' WCR rating';
 const competition=team=>esc([team.league,team.division].filter(Boolean).join(' · '));
 const teams=multi?'<div class="club-card-teams"><span class="eyebrow">'+group.teams.length+' teams</span>'+group.teams.map(team=>'<div class="club-card-team"><strong>'+esc(team.name)+'</strong><span>'+competition(team)+'</span><small>'+rank(team)+'</small></div>').join('')+'</div>':'<p style="margin-top:12px">'+competition(t)+'</p><div class="eyebrow" style="margin-top:10px">'+rank(t)+'</div>';
 return '<a class="card" href="clubs/'+XVN.clubProfilePath(group)+'"><div style="display:flex;align-items:center;gap:12px">'+badge(t)+'<div><h3>'+esc(t.name)+'</h3><p>'+esc([t.city,t.state,t.country].filter(Boolean).join(', '))+'</p></div></div>'+teams+'</a>';
}
XVN.load('',{includeMatches:false}).then(({teams,category})=>{
 const noun=category==='collegiate'?'programmes':'clubs';
 const grid=document.getElementById('clubGrid'), search=document.getElementById('clubSearch');
 const competition=document.getElementById('clubCompetition'), country=document.getElementById('clubCountry');
 const summary=document.getElementById('clubDirectorySummary');
 const section=document.getElementById('clubMapSection'), map=document.getElementById('clubDirectoryMap');
 const groups=XVN.clubGroups(teams);
 const leagues=t=>t.affiliations?.length?t.affiliations:[t.league];
 function options(select,values){
  for(const value of [...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b))){
   select.add(new Option(value,value));
  }
 }
 options(competition,teams.filter(t=>t.competition_id!=='usa-collegiate-pending').flatMap(leagues));
 options(country,teams.map(t=>t.country));
 function draw(){
  const q=search.value.trim().toLowerCase();
  const filtered=[], matches=[];
  for(const group of groups){
   const selected=group.teams.filter(t=>
    (!country.value||t.country===country.value)&&
    (!competition.value||leagues(t).includes(competition.value))&&
    [group.club.name,t.name,t.city,t.state,t.country,t.league,t.division,t.stadium,...leagues(t)].join(' ').toLowerCase().includes(q)
   );
   if(!selected.length)continue;
   filtered.push(group);
   for(const t of selected)matches.push({...t,path:'clubs/'+XVN.clubProfilePath(group,t)});
  }
  summary.textContent='Showing '+filtered.length+' of '+groups.length+' '+noun+' · '+matches.length+' matching '+(matches.length===1?'team':'teams');
  grid.innerHTML=filtered.map(clubCard).join('')||'<p class="empty">No teams match your search.</p>';
  // Historical profiles remain searchable, but not on the active map.
  const mapTeams=matches.filter(t=>t.status!=='historical').map(t=>t.predecessor_team_id?t:{...t,campus_location_source:''});
  section.hidden=!mapTeams.length||!window.WCRProMap;
  if(section.hidden)return;
  map.hidden=!WCRProMap.locations(mapTeams,{includeCampus:true}).groups.length;
  WCRProMap.render(map,mapTeams,document.getElementById('clubDirectoryMapNote'),document.getElementById('clubDirectoryMapMissing'),{
   profile:t=>t.path,includeCampus:true,locationNote:'Active teams only. Recorded grounds and explicitly labelled successor campus references.'
  });
 }
 search.addEventListener('input',draw);
 competition.addEventListener('change',draw);
 country.addEventListener('change',draw);
 draw();
}).catch(e=>{document.getElementById('clubGrid').innerHTML='<p class="empty">'+esc(e.message)+'</p>';});
