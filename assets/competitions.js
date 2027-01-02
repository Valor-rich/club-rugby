const esc=s=>XVN.escape(s);
XVN.load('',{includeMatches:false,keepDivisions:!!window.WCRDivisions}).then(data=>{
 const directory=document.getElementById('usa-xvs');
 if(directory&&typeof location!=='undefined'&&location.hash==='#usa-xvs')directory.open=true;
 const host=document.getElementById('competitionGrid');if(!host)return;
 const parents=XVN.conferences||[];
 const grouped=new Map();
 for(const c of data.competitions){
  const parent=parents.find(p=>p.children.includes(c.competition_id));
  if(!parent){grouped.set(c.competition_id,c);continue;}
  const id=parent.parent_conference_id;
  if(!grouped.has(id))grouped.set(id,{...c,...parent,competition_id:id,competition_name:parent.parent_conference_name,union:''});
  const row=grouped.get(id);
  row.union=[row.union,c.governing_body].filter(Boolean).join(' & ');
 }
 // One public Auckland card. Retain separate competition IDs in the results store.
 const auckland=grouped.get('auckland-club-rugby');
 if(auckland&&grouped.has('aru-gallaher-shield')){
  grouped.delete('aru-gallaher-shield');
  grouped.set(auckland.competition_id,{...auckland,children:[auckland.competition_id,'aru-gallaher-shield']});
 }
 // Sydney's historical Cup is a tab within the same public profile.
 const sydney=grouped.get('sru-shute-shield');
 if(sydney){
  grouped.delete('sru-tooheys-new-cup');
  grouped.set(sydney.competition_id,{...sydney,children:[sydney.competition_id,'sru-tooheys-new-cup']});
 }
 const affiliation=document.getElementById('affiliation');
 const memberships=c=>data.teamCompetitions.filter(m=>(c.children||[c.competition_id]).includes(m.competition_id));
 const byCountry=host.dataset?.groupBy==='country';
 const countryOf=c=>c.country||'International';
 const competitions=[...grouped.values()].sort((a,b)=>
  (byCountry && countryOf(a).localeCompare(countryOf(b),'en')) ||
  String(a.competition_name||'').localeCompare(String(b.competition_name||''),'en',{sensitivity:'base'}) || String(a.competition_id||'').localeCompare(String(b.competition_id||'')));
 const heroCount=document.getElementById('heroCompetitionCount');
 if(heroCount)heroCount.textContent=competitions.length+' competitions';
 const clubCount=new Set(data.teamCompetitions.map(m=>m.team_id)).size;
 const countries=new Set(competitions.map(c=>c.country).filter(Boolean)).size;
 const summary=document.getElementById('competitionSummary');
 if(summary)summary.innerHTML='<strong>'+competitions.length+'</strong> competitions <span>·</span> <strong>'+clubCount+'</strong> teams <span>·</span> <strong>'+countries+'</strong> countries';
 const countryFilter=document.getElementById('competitionCountry'),divisionFilter=document.getElementById('competitionDivision'),reset=document.getElementById('competitionReset'),status=document.getElementById('competitionFilterStatus');
 const entries=competitions.map(c=>{
  const all=memberships(c);
  const season=Math.max(0,...all.map(m=>Number(m.season)||0));
  const divisions=new Set(all.filter(m=>Number(m.season)===season).flatMap(m=>String(m.division||'').trim().split('/').map(d=>d.trim()).filter(Boolean)));
  const usa=c.country==='USA'&&c.rugby_category==='club'&&c.status!=='historical';
  const terms=[c.competition_name,c.country,c.city,c.union,c.acronym,c.governing_body,...divisions];
  if(c.competition_id==='rugbysa-premier-grade')terms.push('SA Premier','Rugby SA','South Australia');
  if(c.competition_id==='rugbywa-premier-grade')terms.push('Fortescue Premier Grade','West Australian Rugby Union First Grade','Western Australia');
  if(c.competition_id==='sru-shute-shield')terms.push('Sydney Shute Shield','Sydney Rugby Premiership - Shute Shield','Tooheys New Cup','Tooheys Cup');
  if(c.competition_id==='auckland-club-rugby'){
   terms.push('ARU Gallaher Shield','AR Cup','Preseason');
   if(!all.some(m=>+m.season===season&&m.competition_id==='aru-gallaher-shield'))divisions.delete('D1');
  }
  if(c.competition_id==='crfu-bascik-transport-cup')terms.push('Canterbury Metro Premier','Canterbury Country Premier');
  if(divisions.has('D1')&&XVN.premierDivision('D1',c))terms.push('Premier rugby');
  if(usa){
   const former={'mwru-mens-premiership':'Midwest Premiership MWRU MWRFU','pnw-rugby-premiership':'PNW Rugby Premiership PNWRFU','scrfu-socal-d1':'SoCal Championship','usa-club-true-south':'True South Geographical Union TSGU','usa-club-empire':'Empire Rugby Football Union','usa-club-mid-america':'Mid-America Rugby Football Union MARFU'};
   terms.push(c.region,c.description,former[c.competition_id]);
   if(c.competition_id==='mwru-mens-premiership')terms.push(...all.map(m=>data.metaById.get(XVN.key(m.team_id))?.local_area_union));
  }
  return {c,divisions,terms:terms.join(' ').toLowerCase().replaceAll('’',"'")};
 });
 const label=d=>d==='D1'?XVN.divisionFilterLabel(d):/^D[0-9]+$/.test(d)?'Division '+d.slice(1):d==='D1A'?'Division 1A':d==='D1AA'?'Division 1AA':d;
 function options(select,values,format){for(const v of values){const o=document.createElement('option');o.value=v;o.textContent=format(v);select.append(o);}}
 options(countryFilter,[...new Set(competitions.map(c=>c.country).filter(Boolean))].sort(),v=>v);
 options(divisionFilter,[...new Set(entries.flatMap(e=>[...e.divisions]))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true})),label);
 const browser=window.WCRDivisions?.({data,entries,memberships,host,status,draw,countryFilter,divisionFilter,affiliation});
 function draw(){
 if(browser?.())return;
 const q=(document.getElementById('competitionSearch')?.value||'').trim().toLowerCase();const filtered=entries.filter(({c,divisions,terms})=>(!q||terms.includes(q.replaceAll('’',"'")))&&(!countryFilter.value||c.country===countryFilter.value)&&(!divisionFilter.value||divisions.has(divisionFilter.value))&&(!affiliation?.value||memberships(c).some(m=>m.governing_body===affiliation.value&&(!divisionFilter.value||m.division===divisionFilter.value))||(!c.children&&c.governing_body===affiliation.value)));
 status.textContent='Showing '+filtered.length+' of '+competitions.length+' competitions';
 host.innerHTML=filtered.map(({c},i)=>{
  const all=memberships(c); const season=Math.max(0,...all.map(m=>Number(m.season))); const members=all.filter(m=>Number(m.season)===season); const memberIds=new Set(members.map(m=>XVN.key(m.team_id)));
  const ranked=data.teams.filter(t=>memberIds.has(XVN.key(t.team_id))&&t.rank!=null).sort((a,b)=>a.rank-b.rank);
  const leading=ranked[0]?.name||'No ranked team yet';
  const logo=c.logo ? '<img class="competition-logo" src="'+esc(c.logo)+'" alt="'+esc(c.competition_name)+' logo" onerror="this.remove()">' : '';
  const union=c.union ? '<div class="competition-card-union">'+esc(c.union)+'</div>' : '';
  const heading=byCountry&&(!i||countryOf(filtered[i-1].c)!==countryOf(c))
   ? '<h2 style="grid-column:1/-1;margin:1rem 0 0;padding-bottom:.5rem;border-bottom:2px solid #00bda9">'+esc(countryOf(c))+'</h2>'
   : '';
  const usaEnd=byCountry&&directory&&c.country==='USA'&&filtered[i+1]?.c.country!=='USA';
  const cupQuery=c.competition_id==='sru-shute-shield'&&q.includes('tooheys')?'?division=Tooheys':'';
  return heading+'<a class="card competition-feature-card" href="leagues/'+encodeURIComponent(c.competition_id)+'.html'+(c.children&&affiliation?.value?'?body='+encodeURIComponent(affiliation.value):cupQuery)+'"><div class="competition-card-top"><span class="competition-number">'+String(i+1).padStart(2,'0')+'</span><span class="competition-country">'+esc(c.country||'International')+'</span></div><div class="competition-card-main"><div class="competition-logo-area">'+logo+'</div><div class="competition-title-row"><div><h3>'+esc(c.competition_name)+'</h3>'+union+'</div></div><div class="competition-card-rule"></div><div class="competition-card-stats"><span><strong>'+memberIds.size+'</strong> teams</span><span><strong>'+(season||'—')+'</strong> season</span></div></div><div class="competition-card-bottom"><div><span class="competition-leading-label">CURRENT RANKING LEADER</span><strong>'+esc(leading)+'</strong></div><span class="competition-card-arrow" aria-hidden="true">↗</span></div></a>'+(usaEnd?'<div id="usaDirectorySlot" style="grid-column:1/-1"></div>':'');
 }).join('')||'<p class="empty">No competitions match these filters.</p>';
 if(directory&&byCountry){
  const slot=document.getElementById('usaDirectorySlot');
  // Retain the same details node and its open state across redraws.
  directory.hidden=!slot;
  if(slot)slot.append(directory);
 }
 }
 affiliation?.addEventListener('change',draw);
 countryFilter.addEventListener('change',draw);divisionFilter.addEventListener('change',draw);
 const search=document.getElementById('competitionSearch');search?.addEventListener('input',draw);reset.addEventListener('click',()=>{if(affiliation)affiliation.value='';countryFilter.value='';divisionFilter.value='';if(search)search.value='';draw();});
 draw();
 if(directory?.open&&location.hash==='#usa-xvs'&&!directory.hidden)directory.scrollIntoView();
}).catch(e=>{
 const host=document.getElementById('competitionGrid');
 const summary=document.getElementById('competitionSummary');
 const status=document.getElementById('competitionFilterStatus');
 if(summary)summary.textContent='Competition data unavailable';
 if(status)status.textContent='';
 if(host){
  host.innerHTML='<p class="empty">Could not load competitions. <button type="button" class="select">Try again</button> or browse the links below.</p>';
  host.querySelector('button').onclick=()=>location.reload();
 }
 for(const id of ['competitionCountry','competitionDivision','competitionSearch','competitionReset','affiliation']){
  const control=document.getElementById(id);
  if(control)control.disabled=true;
 }
 const directory=document.getElementById('usa-xvs');
 if(directory){
  directory.hidden=false;
  if(location.hash==='#usa-xvs'){directory.open=true;directory.scrollIntoView();}
 }
 console.error('Competition directory failed to load',e);
});
