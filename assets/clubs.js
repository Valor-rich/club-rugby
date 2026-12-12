const esc = s => XVN.escape(s);
const initials = s => String(s||'XV').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const smallLogoAttrs=src=>window.WCRLogo?.attrs(src)||'src="'+esc(src)+'" loading="lazy" decoding="async"';
const badge = t => `<span class="badge">${t.logo ? `<img ${smallLogoAttrs(t.logo)} alt="${esc(t.name)} badge" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.remove();this.parentElement.textContent='${initials(t.name)}'">` : initials(t.name)}</span>`;
function clubCard(group){
 const t=group.club, multi=group.teams.length>1;
 const rank=team=>team.rank==null?'Not globally ranked':'#'+esc(team.rank)+' · '+(team.wcr_rating==null?'—':Number(team.wcr_rating).toFixed(1))+' WCR rating';
 const competition=team=>esc([team.league,team.division].filter(Boolean).join(' · '));
 const teams=multi?'<div class="club-card-teams"><span class="eyebrow">'+group.teams.length+' teams</span>'+group.teams.map(team=>'<div class="club-card-team"><strong>'+esc(team.name)+'</strong><span>'+competition(team)+'</span><small>'+rank(team)+'</small></div>').join('')+'</div>':'<p style="margin-top:12px">'+competition(t)+'</p><div class="eyebrow" style="margin-top:10px">'+rank(t)+'</div>';
 return '<a class="card" href="clubs/'+XVN.clubProfilePath(group)+'"><div style="display:flex;align-items:center;gap:12px">'+badge(t)+'<div><h3>'+esc(t.name)+'</h3><p>'+esc([t.city,t.state,t.country].filter(Boolean).join(', '))+'</p></div></div>'+teams+'</a>';
}
XVN.load('',{includeMatches:false}).then(({teams})=>{
 const grid=document.getElementById('clubGrid'),search=document.getElementById('clubSearch');
 const groups=XVN.clubGroups(teams);
 const summary=document.getElementById('clubDirectorySummary');
 function draw(){
  const q=search.value.trim().toLowerCase();
  const filtered=groups.filter(g=>g.teams.some(t=>[t.name,t.city,t.state,t.country,t.league,t.division].join(' ').toLowerCase().includes(q)));
  if(summary)summary.textContent='Showing '+filtered.length+' of '+groups.length+' clubs · '+filtered.reduce((n,g)=>n+g.teams.length,0)+' teams';
  grid.innerHTML=filtered.map(clubCard).join('')||'<p class="empty">No clubs match your search.</p>';
 }
 search.addEventListener('input',draw);draw();
}).catch(e=>{document.getElementById('clubGrid').innerHTML='<p class="empty">'+esc(e.message)+'</p>';});
