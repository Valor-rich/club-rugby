// Build navigation from the same public profiles and season memberships as the directory.
window.WCRDivisions=({data,entries,memberships,host,status,draw,countryFilter,divisionFilter,affiliation})=>{
 const e=XVN.escape, key=XVN.key, query=new URLSearchParams(location.search);
 const search=document.getElementById('competitionSearch');
 const home='collegiate-competitions.html';
 const national=c=>/national-championship|xvs-nationals/.test(c.competition_id);
 const event=c=>national(c)||c.competition_id.endsWith('cup')||c.competition_id.includes('-cup-');
 const groups=new Map(),special=[];
 const ids=rows=>new Set(rows.map(m=>key(m.team_id)));
 const latest=rows=>Math.max(0,...rows.map(m=>+m.season));
 const countryName=c=>c==='USA'?'🇺🇸 United States':c==='United Kingdom'?'🇬🇧 United Kingdom':c;
 const profile=c=>'leagues/'+encodeURIComponent(c.competition_id)+'.html';
 // Keep each division's artwork independent; NCR Division I uses the uploaded D1A filename.
 const fallbackLogo='assets/wcr-collegiate.png';
 const divisionLogos={
  'CRAA D1A':'CRAA D1A.png',
  'CRAA D1AA':'CRAA D1AA.png',
  'CRAA D2':'CRAA D2.png',
  'NCR D1':'NCR D1A.png',
  'NCR D1AA':'NCR D1AA.png',
  'NCR D2':'NCR D2.png',
  'NCR D3':'NCR D3.png',
  'NCR D4':'NCR D4.png'
 };
 const divisionLogo=g=>{
  const logo=divisionLogos[g.body+' '+g.code];
  return logo?'assets/competitions/'+encodeURIComponent(logo):fallbackLogo;
 };
 const crest=(src,cls='col-logo')=>`<img class="${cls}" src="${e(src||fallbackLogo)}" alt=""${src&&src!==fallbackLogo?' onerror="this.onerror=null;this.src=\''+fallbackLogo+'\'"':''}>`;
 const card=(href,title,logo,info,action,body,division)=>`<a class="card col-card" style="--accent:${body==='NCR'?'#be384a':body==='CRAA'?'#146eaa':'#167969'}" href="${e(href)}">
 ${crest(division?divisionLogo(division):logo)}<strong>${e(title)}</strong><span>${e(info)}</span><b>${e(action)} →</b></a>`;
 for(const {c} of entries){
  const rows=memberships(c);
  if(event(c)||c.governing_body==='BUCS'||!rows.length){special.push({c,rows});continue;}
  for(const m of rows){
   const body=m.governing_body||c.governing_body;
   for(const code of m.division.split('/')){
    if(!/^D\d+A*$/.test(code)||!body)continue;
    const slug=[c.country,body,code].join('-');
    if(!groups.has(slug))groups.set(slug,{country:c.country,body,code,slug,confs:new Map()});
    const g=groups.get(slug);
    if(!g.confs.has(c))g.confs.set(c,[]);
    g.confs.get(c).push(m);
   }
  }
 }
 // California uses the spring end year. Other US conferences can still
 // publish by autumn year, so a new California season must not hide them.
 const california='craa-d1a-california';
 const yearNow=new Date().getUTCFullYear();
 const browseYear=m=>m.competition_id===california?Math.min(+m.season,yearNow):+m.season;
 const currentYears=new Map();
 for(const g of groups.values())currentYears.set(g.country,Math.max(currentYears.get(g.country)||0,Math.max(...[...g.confs.values()].flat().map(browseYear))));
 const url=g=>home+'?division='+encodeURIComponent(g.slug);
 const title=g=>g.body+' Division '+g.code.slice(1);
 const champ=g=>special.find(({c,rows})=>national(c)&&c.country===g.country&&c.governing_body===g.body&&rows.some(m=>m.division===g.code));
 function roster(g){
  const rows=[...g.confs.values()].flat(),season=Math.max(...rows.map(browseYear));
  return {season,teams:ids([...g.confs.values()].flatMap(rs=>{
   const year=latest(rs);
   return rs.filter(m=>+m.season===year&&browseYear(m)===season);
  }))};
 }
 function destination(c,g,season){
  if(national(c))return profile(c)+'#'+g.code.toLowerCase();
  const params=new URLSearchParams({season,division:g.code,body:g.body});
  if(c.children)params.set('group',g.body+' '+g.code);
  return profile(c)+'?'+params;
 }
 const selected=groups.get(query.get('division'));
 if(selected){
  showDivision(selected).catch(error=>{
   console.error(error);
   document.querySelector('main').insertAdjacentHTML('beforeend','<p>Some division information could not be loaded. <a href="'+home+'">Return to competitions</a></p>');
  });
  return ()=>true;
 }
 const tabs=document.createElement('div'),browse=document.createElement('div');
 tabs.className='col-tabs';
 tabs.innerHTML='<button type="button">Divisions</button><button type="button">All conferences</button>';
 document.querySelector('.competition-filters').before(tabs);
 host.before(browse);
 let all=query.get('view')==='all';
 if([...countryFilter.options].some(o=>o.value===query.get('country')))countryFilter.value=query.get('country');
 [...tabs.children].forEach((button,i)=>button.onclick=()=>{
  all=!!i;search.value='';
  const u=new URL(location.href);
  if(all)u.searchParams.set('view','all');else u.searchParams.delete('view');
  history.replaceState(null,'',u);draw();
 });
 return ()=>{
  const directory=all||!!search.value.trim();
  [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===directory)));
  host.style.display=directory?'':'none';browse.hidden=directory;
  if(directory)return false;
  const blocks=new Map();
  let count=0;
  function add(country,body,codes,html,aff=body){
   if(countryFilter.value&&countryFilter.value!==country||affiliation.value&&affiliation.value!==aff||
     divisionFilter.value&&!codes.includes(divisionFilter.value))return;
   if(!blocks.has(country))blocks.set(country,new Map());
   const section=blocks.get(country);
   if(!section.has(body))section.set(body,[]);
   section.get(body).push(html);count++;
  }
  for(const g of [...groups.values()].sort((a,b)=>a.code.localeCompare(b.code,'en',{numeric:true}))){
   const {teams,season}=roster(g);
   if(season<currentYears.get(g.country))continue;
   add(g.country,g.body,[g.code],card(url(g),title(g),'assets/wcr-collegiate.png',
    season+' · '+teams.size+' teams · '+[...g.confs.values()].filter(r=>r.some(m=>browseYear(m)>=season)).length+' conferences','Explore division',g.body,g));
  }
  for(const {c,rows} of special){
   const body=c.governing_body;
   if(body==='BUCS'){
    for(const [name,codes,value] of [['Super Rugby',['D1A'],'D1A'],['Premier',['D1AA','D2'],'Premier'],['National Championships',['D1A'],'Finals']]){
     if(rows.some(m=>codes.includes(m.division)))add(c.country,body,codes,card(profile(c)+'?division='+value,'BUCS '+name,c.logo,
      value==='Premier'?'North and South · Premier 1 and 2':value==='Finals'?'Quarter-finals through to the final':'League table and results','View competition',body));
    }
   }else add(c.country,national(c)?body:'Other competitions',rows.map(m=>m.division),
    card(profile(c),national(c)?body+' National Championships':c.competition_name,c.logo,c.format||body,'View competition',body),body);
  }
  browse.innerHTML=[...blocks].sort(([a],[b])=>a==='USA'?-1:b==='USA'?1:a.localeCompare(b)).map(([country,bodies])=>
   '<h2 class="col-country">'+e(countryName(country))+'</h2><div class="col-bodies">'+[...bodies].sort(([a],[b])=>a.localeCompare(b)).map(([body,cards])=>
    '<section class="'+(body==='Other competitions'?'col-other':'')+'"><h3>'+e(body)+'</h3><div class="col-grid">'+cards.join('')+'</div></section>').join('')+'</div>').join('')||'<p>No divisions match these filters.</p>';
  status.textContent=count+' competition links';
  return true;
 };
 async function showDivision(g){
  const {season,teams}=roster(g),cup=champ(g);
  const main=document.querySelector('main');
  const paths=new Map();
  for(const group of XVN.clubGroups(data.teams))for(const t of group.teams)
   if(group.club.slug)paths.set(key(t.team_id),'clubs/'+XVN.clubProfilePath(group,t));
  const link=id=>paths.get(key(id))||'';
  const team=id=>link(id)?'<a href="'+e(link(id))+'">'+e(XVN.teamName(data,id))+'</a>':e(XVN.teamName(data,id));
  const ranked=data.teams.filter(t=>teams.has(key(t.team_id))&&t.rank!=null).sort((a,b)=>a.rank-b.rank);
  function conferences(archive){
   const cards=[];
   for(const [c,rows] of g.confs){
    const year=latest(rows);
    if((!rows.some(m=>browseYear(m)>=season))!==archive)continue;
    const names=[...ids(rows.filter(m=>+m.season===year))].map(id=>XVN.teamName(data,id)).sort();
    cards.push(card(destination(c,g,year),c.competition_name,c.logo,(c.competition_id===california?String(year-1)+'–'+String(year).slice(-2):year)+' · '+names.length+' teams · '+names.join(', '),'View competition',g.body));
   }
   return cards.length?'<h2>'+(archive?'Past conferences':'Conferences')+'</h2><div class="col-grid">'+cards.join('')+'</div>':'';
  }
  document.title=title(g)+' | World Club Rugby';
  main.classList.add('col-hub');
  main.innerHTML=`<nav aria-label="Breadcrumb"><a href="${home}">Collegiate</a> › <a href="${home}?country=${encodeURIComponent(g.country)}">${e(g.country)}</a> › ${e(g.body+' '+g.code)}</nav>
   <section class="competition-intro"><div class="competition-intro-content"><div class="eyebrow">${season} · ${teams.size} teams</div><h1>${e(title(g))}</h1>
   <p>University XVs compete in regional conferences, with independent programmes listed separately where recorded. Select a conference for its season table, results and playoffs.</p></div>
   <div class="competition-intro-art">${crest(divisionLogo(g),'col-hero-logo')}</div></section>
   ${cup?'<h2>Road to nationals</h2><p>Conference results and postseason selections determine the field. Qualification rules vary by season. Follow the qualifying teams through the national knockout rounds.</p><a class="text-link" href="'+e(destination(cup.c,g,latest(cup.rows.filter(m=>m.division===g.code))))+'">'+e(g.body+' '+g.code)+' national championship →</a>':''}
   ${conferences(false)}
   <h2>University map</h2><div class="competition-map wcr-interactive-map" id="divisionMap"></div><p id="mapNote" class="small"></p><div id="missing"></div>
   <div class="col-columns"><section><h2>WCR power rankings</h2><div class="card" style="max-height:490px"><table><thead><tr><th>Pos</th><th>Team</th><th>Collegiate rank</th></tr></thead><tbody>
   ${ranked.map((t,i)=>'<tr><td>'+(i+1)+'</td><td>'+team(t.team_id)+'</td><td>#'+t.rank+'</td></tr>').join('')}</tbody></table>${ranked.length?'':'No ranked teams yet.'}</div></section>
   <section><h2>Latest results</h2><div class="card" id="recent">Loading results…</div></section></div>${conferences(true)}`;
  const recent=document.getElementById('recent');
  const map=document.getElementById('divisionMap');
  if(window.WCRProMap)WCRProMap.render(map,[...teams].map(id=>({...data.metaById.get(id),team_id:id,name:XVN.teamName(data,id)})),document.getElementById('mapNote'),document.getElementById('missing'),{includeCampus:true,profile:t=>link(t.team_id)});
  else map.textContent='Map unavailable.';
  try{
   const records=await WCRMatchStore.view('',{category:'collegiate',includeMatches:true});
   const compIds=new Set([...g.confs.keys(),...(cup?[cup.c]:[])].flatMap(c=>c.children||[c.competition_id]));
   const games=records.matches.filter(m=>+m.season>=season&&compIds.has(XVN.competitionKey(m.competition_id))&&
    String(m.level).split('/').includes(g.code)&&m.match_type!=='NON_CONFERENCE'&&m.home_score!=null&&m.away_score!=null)
    .sort((a,b)=>String(b.date_utc||'').localeCompare(String(a.date_utc||''))).slice(0,8);
   recent.innerHTML=games.length?'<table><tbody>'+games.map(m=>'<tr><td>'+team(m.home_team_id)+'</td><td>'+e(m.home_score+'–'+m.away_score)+'<br><small>'+e(WCRMatchStore.formatResultDate(m.date_utc))+'</small></td><td>'+team(m.away_team_id)+'</td></tr>').join('')+'</tbody></table>':'No scores recorded this season.';
  }catch{recent.textContent='Results unavailable. Open a conference to see its results.';}

 }
};
