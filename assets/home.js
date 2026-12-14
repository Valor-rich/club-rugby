const esc = s => XVN.escape(s);
const initials = s => String(s||'XV').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const smallLogoAttrs=src=>window.WCRLogo?.attrs(src)||'src="'+esc(src)+'" loading="lazy" decoding="async"';
const badge = t => `<span class="badge">${t.logo ? `<img ${smallLogoAttrs(t.logo)} alt="${esc(t.name)} badge" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.remove();this.parentElement.textContent='${initials(t.name)}'">` : initials(t.name)}</span>`;
const profile = t => `clubs/${encodeURIComponent(t.slug)}.html`;
const formDots = value => `<span class="form" role="img" aria-label="Recent form: ${esc(value || 'not available')}">${[...(value || '')].map(v=>`<i class="${v}" title="${v==='W'?'Win':v==='L'?'Loss':v==='D'?'Draw':'Draw'}"></i>`).join('')}</span>`;


(function(){
 const pageSize=()=>window.matchMedia('(max-width: 850px)').matches?8:9;
 function card(c){
  const path=String(c.logo||'').trim(),hasLogo=path&&!path.endsWith('/');
  const logo='<div class="home-competition-logo" aria-hidden="true"><span>'+esc(initials(c.name))+'</span>'+(hasLogo?'<img src="'+esc(path)+'" alt="" loading="lazy" decoding="async" onerror="this.remove()">':'')+'</div>';
  return '<a class="card home-competition-card" href="'+esc(c.href)+'">'+logo+'<div class="home-competition-copy"><div class="eyebrow home-competition-meta" title="'+esc(c.title||c.subtitle)+'">'+esc(c.subtitle)+'</div><h3>'+esc(c.name)+'</h3></div></a>';
 }
 function render(id,items){
  const grid=document.getElementById(id),more=document.getElementById(id+'More');if(!grid)return;
  let count=0;grid.innerHTML='';
  function next(){
   const PAGE_SIZE=pageSize();
   grid.insertAdjacentHTML('beforeend',items.slice(count,count+PAGE_SIZE).map(card).join(''));
   count=Math.min(count+PAGE_SIZE,items.length);
   if(more){more.hidden=count>=items.length;more.textContent='Show more ('+(items.length-count)+' remaining)';}
  }
  if(!items.length)grid.innerHTML='<p class="empty">No competitions available.</p>';
  next();if(more)more.onclick=next;
 }
 function error(id){const grid=document.getElementById(id);if(grid)grid.innerHTML='<p class="empty">Competitions could not be loaded. Please try again or view all competitions.</p>';}
 window.WCRHomeCompetitions={render,error};
})();

XVN.load('',{includeMatches:false}).then(data=>{
 const teams=data.teams.filter(t=>t.rank!=null);
 for(const [id,value] of Object.entries({rankedClubCount:teams.length,competitionCount:data.competitions.length,matchCount:data.matchCount})){
  const el=document.getElementById(id);if(el)el.textContent=value.toLocaleString('en-US');
 }
 const ranked=[...teams].sort((a,b)=>a.rank-b.rank);
 const topClub=document.getElementById('topRankedClub');
 if(topClub && ranked.length) topClub.textContent=ranked[0].name;
 const cards=data.competitions.slice().sort((a,b)=>String(a.city||'').localeCompare(String(b.city||''))).map(c=>{
  const union=String(c.union||c.governing_body||'').trim();
  const shortUnion=union.match(/\(([A-Z][A-Z0-9&-]{1,11})\)\s*$/)?.[1] || union;
  return {name:c.competition_name,logo:c.logo,subtitle:[c.country,shortUnion].filter(Boolean).join(' · '),title:[c.country,union].filter(Boolean).join(' · '),href:'leagues/'+encodeURIComponent(c.competition_id)+'.html'};
 });
 window.WCRHomeCompetitions.render('homeCompetitionGrid',cards);
 const body=document.getElementById('homeRankingRows');if(!body)return;
 body.innerHTML=ranked.slice(0,20).map(t=>`<tr><td class="rank">${String(t.rank).padStart(2,'0')}</td><td><a class="teamcell" href="${profile(t)}">${badge(t)}${esc(t.name)}</a></td><td>${esc(t.league)}</td><td>${esc(t.country || '—')}</td><td>${t.played}</td><td>${t.won}</td><td>${t.drawn}</td><td>${t.lost}</td><td>${formDots(t.form)}</td><td><strong>${Number(t.wcr_rating).toFixed(1)}</strong></td></tr>`).join('');
}).catch(()=>window.WCRHomeCompetitions.error('homeCompetitionGrid'));
