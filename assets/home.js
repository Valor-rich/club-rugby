const esc = s => XVN.escape(s);
const initials = s => String(s||'XV').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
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

window.WCRMatchStore.view().then(({summary})=>{
 for(const category of ['professional','club','collegiate']){
  const teams=summary.teams.filter(t=>t.rugby_category===category&&t.rank!=null);
  document.getElementById(category+'Count').textContent=teams.length.toLocaleString('en-US');
 }
 const total=Object.values(summary.match_counts).reduce((a,b)=>a+b,0);
 document.getElementById('matchCount').textContent=total.toLocaleString('en-US');
}).catch(()=>{document.getElementById('homeStats').hidden=true;});

XVN.load('',{includeMatches:false}).then(data=>{
 const cards=data.competitions.slice().sort((a,b)=>String(a.city||'').localeCompare(String(b.city||''))).map(c=>{
  const union=String(c.union||c.governing_body||'').trim();
  const shortUnion=union.match(/\(([A-Z][A-Z0-9&-]{1,11})\)\s*$/)?.[1] || union;
  return {category:c.rugby_category,name:c.competition_name,logo:c.logo,subtitle:[c.country,shortUnion].filter(Boolean).join(' · '),title:[c.country,union].filter(Boolean).join(' · '),href:'leagues/'+encodeURIComponent(c.competition_id)+'.html'};
 });
 window.WCRHomeCompetitions.render('homeCompetitionGrid',cards.filter(c=>c.category==='club'));
 window.WCRHomeCompetitions.render('homeCollegiateCompetitionGrid',cards.filter(c=>c.category==='collegiate'));
}).catch(()=>['homeCompetitionGrid','homeCollegiateCompetitionGrid'].forEach(window.WCRHomeCompetitions.error));
