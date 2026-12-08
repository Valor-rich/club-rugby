const esc=s=>XVN.escape(s);
XVN.load('').then(data=>{
 const host=document.getElementById('competitionGrid');if(!host)return;
 const competitions=data.competitions.slice().sort((a,b)=>String(a.competition_name||'').localeCompare(String(b.competition_name||''),'en',{sensitivity:'base'}) || String(a.competition_id||'').localeCompare(String(b.competition_id||'')));
 const heroCount=document.getElementById('heroCompetitionCount');
 if(heroCount)heroCount.textContent=competitions.length+' competitions';
 const clubCount=new Set(data.teamCompetitions.filter(m=>Number(m.season)===data.currentSeason).map(m=>m.team_id)).size;
 const countries=new Set(competitions.map(c=>c.country).filter(Boolean)).size;
 const summary=document.getElementById('competitionSummary');
 if(summary)summary.innerHTML='<strong>'+competitions.length+'</strong> competitions <span>·</span> <strong>'+clubCount+'</strong> clubs <span>·</span> <strong>'+countries+'</strong> countries';
 host.innerHTML=competitions.map((c,i)=>{
  const all=data.teamCompetitions.filter(m=>m.competition_id===c.competition_id); const season=Math.max(0,...all.map(m=>Number(m.season))); const members=all.filter(m=>Number(m.season)===season); const memberIds=new Set(members.map(m=>XVN.key(m.team_id)));
  const ranked=data.teams.filter(t=>memberIds.has(XVN.key(t.team_id))&&t.rank!=null).sort((a,b)=>a.rank-b.rank);
  const leading=ranked[0]?.name||'No ranked club yet';
  const logo=c.logo ? '<img class="competition-logo" src="'+esc(c.logo)+'" alt="'+esc(c.competition_name)+' logo" onerror="this.remove()">' : '';
  const union=c.union ? '<div class="competition-card-union">'+esc(c.union)+'</div>' : '';
  const place=[c.city,c.state,c.country].filter(Boolean).join(', ');
  return '<a class="card competition-feature-card" href="leagues/'+encodeURIComponent(c.competition_id)+'.html"><div class="competition-card-top"><span class="competition-number">'+String(i+1).padStart(2,'0')+'</span><span class="competition-country">'+esc(c.country||'International')+'</span></div><div class="competition-card-main"><div class="competition-card-city">'+esc(place)+'</div><div class="competition-logo-area">'+logo+'</div><div class="competition-title-row"><div><h3>'+esc(c.competition_name)+'</h3>'+union+'</div></div><div class="competition-card-rule"></div><div class="competition-card-stats"><span><strong>'+members.length+'</strong> clubs</span><span><strong>'+(season||'—')+'</strong> season</span></div></div><div class="competition-card-bottom"><div><span class="competition-leading-label">CURRENT RANKING LEADER</span><strong>'+esc(leading)+'</strong></div><span class="competition-card-arrow" aria-hidden="true">↗</span></div></a>';
 }).join('');
}).catch(e=>{const host=document.getElementById('competitionGrid');if(host)host.innerHTML='<p class="empty">'+esc(e.message)+'</p>';});
