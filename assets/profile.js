const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials = s => String(s||'WCR').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const smallLogoAttrs=src=>window.WCRLogo?.attrs(src)||'src="'+esc(src)+'" loading="lazy" decoding="async"';
const scoreCrest=(src)=>src?'<span class="score-crest"><img '+smallLogoAttrs(src)+' alt="" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.remove()"></span>':'<span class="score-crest" aria-hidden="true"></span>';
const scoreWithCrests=(score,home,away)=>'<span class="match-score">'+scoreCrest(home)+'<strong>'+esc(score)+'</strong>'+scoreCrest(away)+'</span>';
function safeUrl(value){let v=String(value||'').trim();if(!v)return '';if(!/^https?:\/\//i.test(v))v='https://'+v.replace(/^@/,'');try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
function assetPath(path){const v=String(path||'').trim();if(!v)return '';if(/^https?:\/\//i.test(v))return v;if(document.getElementById('clubProfile')?.dataset.level==='pro')return v.replace(/^\.\//,'');return v.startsWith('../')?v:`../${v.replace(/^\.\//,'').replace(/^\//,'')}`;}
function chart(history){const h=(history||[]).filter(x=>Number.isFinite(Number(x.elo)));if(h.length<2)return '<p class="small">Not enough match history to chart.</p>';const vals=h.map(x=>Number(x.elo)),min=Math.min(...vals),max=Math.max(...vals),pad=Math.max(15,(max-min)*.12),lo=min-pad,hi=max+pad;const x=i=>48+i*694/(h.length-1),y=v=>18+(hi-v)*194/(hi-lo);const segments=[];h.forEach((p,i)=>{if(!i||p.pool!==h[i-1].pool)segments.push([]);segments.at(-1).push(`${x(i).toFixed(1)},${y(vals[i]).toFixed(1)}`)});const first=h[0].date||'',last=h.at(-1).date||'';return `<svg class="chart" viewBox="0 0 760 250" role="img" aria-label="Historical club Elo"><line x1="48" y1="212" x2="742" y2="212" stroke="#e7edf1"/>${segments.map(points=>points.length===1?`<circle cx="${points[0].split(',')[0]}" cy="${points[0].split(',')[1]}" r="3" fill="#00a9c9"/>`:`<polyline points="${points.join(' ')}" fill="none" stroke="#00a9c9" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}<circle cx="${x(vals.length-1)}" cy="${y(vals.at(-1))}" r="5" fill="#ef3e2b"/><text x="48" y="240" fill="#6d8292" font-size="11">${esc(first)}</text><text x="742" y="240" text-anchor="end" fill="#6d8292" font-size="11">${esc(last)}</text></svg><p class="chart-note">Match-level Elo history reconstructed chronologically from the supplied match results.${new Set(h.map(p=>p.pool).filter(Boolean)).size>1?' Separate rating pools are not connected.':''}</p>`;}
function socials(t){const defs=[['website','Official website'],['instagram','Instagram'],['facebook','Facebook'],['x','X'],['youtube','YouTube']];const links=defs.map(([k,label])=>{const u=safeUrl(t[k]);return u?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`:''}).filter(Boolean);return links.length?links.join(''):'<span class="placeholder">No official website or social links supplied yet.</span>';}
function clubLocation(t){
 const clean=v=>String(v??'').trim();
 const address=[t.street_address,t.suburb,t.city,t.state,t.postcode,t.country].map(clean).filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(', ');
 const venue=clean(t.stadium);
 const latText=clean(t.latitude),lonText=clean(t.longitude),lat=Number(latText),lon=Number(lonText);
 const pinned=latText!==''&&lonText!==''&&Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;
 const query=pinned?lat+','+lon:[venue,address].filter(Boolean).join(', ');
 if(!query)return '';
 const link='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);
 const directions='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(query);
 let map='';
 if(pinned){const d=.006,w=Math.max(-180,lon-d),e=Math.min(180,lon+d),s=Math.max(-90,lat-d),n=Math.min(90,lat+d);const url='https://www.openstreetmap.org/export/embed.html?bbox='+encodeURIComponent([w,s,e,n].join(','))+'&layer=mapnik&marker='+encodeURIComponent(lat+','+lon);map='<iframe title="'+esc(t.name)+' home ground map" src="'+esc(url)+'" loading="lazy" style="width:100%;height:320px;border:1px solid var(--line,#ddd);border-radius:12px" referrerpolicy="no-referrer"></iframe><p class="small">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a></p>';}
 else map='<p class="small">Exact map pin not yet verified. Use the venue search below to locate the ground.</p>';
 return '<section class="section panel"><h2>Club location</h2>'+(venue?'<p><strong>'+esc(venue)+'</strong></p>':'')+(address?'<p>'+esc(address)+'</p>':'')+map+'<div class="socials"><a href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a><a href="'+esc(directions)+'" target="_blank" rel="noopener noreferrer">Get directions ↗</a></div></section>';
}
function profileRecords(matches){
 const valid=matches.filter(m=>['W','D','L'].includes(m.result));
 const years=valid.map(m=>String(m.season??'')).filter(y=>/^\d{4}(?:\/\d{2,4})?$/.test(y)).sort();
 const season=years.at(-1)??null;
 const dates=valid.map(m=>String(m.date||'').match(/^([0-9]{4})-/)?.[1]).filter(Boolean).sort();
 const count=rows=>{const w=rows.filter(m=>m.result==='W').length,d=rows.filter(m=>m.result==='D').length,l=rows.filter(m=>m.result==='L').length;return {record:rows.length?`${w}-${l}-${d}`:'—',win:rows.length?Math.round(w/rows.length*100)+'%':'—',played:rows.length,wins:w,losses:l,draws:d,winPercent:rows.length?w/rows.length*100:null};};
 return {season,current:count(valid.filter(m=>season!==null&&String(m.season)===season)),overall:count(valid),range:dates.length?(dates[0]===dates.at(-1)?dates[0]:dates[0]+'–'+dates.at(-1)):'No recorded matches'};
}
function performanceCard(title,period,record,rateLabel){
 const number=n=>Number(n).toLocaleString('en-NZ');
 const matches=number(record.played)+' '+(record.played===1?'match':'matches');
 const value=n=>record.played?number(n):'—';
 const bar=record.winPercent===null?'':'<div class="profile-win-track" aria-hidden="true"><div class="profile-win-fill" style="width:'+record.winPercent.toFixed(4)+'%"></div></div>';
 return '<section class="panel profile-performance-card"><h3>'+esc(title)+'</h3><p class="profile-period">'+esc(period)+' · '+matches+'</p><div class="profile-win-value">'+esc(record.win)+'</div><p class="profile-win-label">'+esc(rateLabel)+'</p>'+bar+'<dl class="profile-record-breakdown"><div><dt>Wins</dt><dd>'+value(record.wins)+'</dd></div><div><dt>Losses</dt><dd>'+value(record.losses)+'</dd></div><div><dt>Draws</dt><dd>'+value(record.draws)+'</dd></div></dl></section>';
}
function profileStats(t,rating,records,extremes){
 const stat=(value,label)=>'<div class="stat"><strong>'+esc(value)+'</strong><span>'+esc(label)+'</span></div>';
 return '<section class="profile-ranking-summary" aria-label="WCR rankings"><h2>WCR rankings</h2><div class="club-kpis">'+stat(t.rank==null?'—':'#'+t.rank,'Global rank')+stat(rating==null?'—':rating.toFixed(1),'WCR rating / 100')+stat(extremes.best?'#'+extremes.best.rank:'—','Highest global rank'+(extremes.best?' · '+extremes.best.year:''))+stat(extremes.worst?'#'+extremes.worst.rank:'—','Lowest global rank'+(extremes.worst?' · '+extremes.worst.year:''))+'</div></section><section class="profile-playing-summary" aria-label="Playing performance"><h2>Playing performance</h2><div class="profile-performance-grid">'+performanceCard('Latest season',records.season??'No recorded season',records.current,'Season win rate')+performanceCard('All-time record',records.range,records.overall,'All-time win rate')+'</div><p class="small profile-coverage-note">Win rate = wins ÷ all recorded matches (including draws). All-time figures reflect available WCR match coverage.</p></section>';
}
function rankExtremes(history){
 const rows=(history||[]).filter(x=>Number.isInteger(x.rank)&&x.rank>0&&Number.isInteger(x.year));
 const best=[...rows].sort((a,b)=>a.rank-b.rank||a.year-b.year)[0];
 const worst=[...rows].sort((a,b)=>b.rank-a.rank||a.year-b.year)[0];
 return {best,worst};
}
const opponentLink=m=>{const name=esc(m.opponent),href=m.opponent_id?WCRPro.teamPath(m.opponent_id):m.opponent_slug?encodeURIComponent(m.opponent_slug)+'.html':'';return href?'<a href="'+href+'">'+name+'</a>':name;};
function teamSelector(group,selected){
 if(!group||group.teams.length<2)return '';
 const choices=group.teams.map(t=>{
  const active=t.team_id===selected.team_id;
  const rank=t.rank==null?'Not globally ranked':'#'+t.rank+' world';
  const rating=t.wcr_rating==null?'—':Number(t.wcr_rating).toFixed(1);
  return '<a class="club-team-choice'+(active?' selected':'')+'" href="'+XVN.clubProfilePath(group,t)+'"'+(active?' aria-current="page"':'')+'><strong>'+esc(t.name)+'</strong><span>'+esc([t.league,t.division].filter(Boolean).join(' · '))+'</span><small>'+esc(rank)+' · '+esc(rating)+' WCR rating</small></a>';
 }).join('');
 return '<section class="section club-team-selector"><h2>Teams</h2><p class="small">Select a team to view its independent rankings, Elo and match history.</p><nav class="club-team-choices" aria-label="Select club team">'+choices+'</nav></section><div class="club-selected-team"><div class="eyebrow">SELECTED TEAM</div><h2>'+esc(selected.name)+'</h2></div>';
}
function foundedInfo(team,club=team){
 const own=String(team.founded_date||'').trim(),parent=team!==club&&!own&&team.team_role==='additional'?String(club.founded_date||'').trim():'';
 const record=own?team:parent?club:null,date=own||parent;
 const match=/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(date),months=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const label=parent?'Parent club founded':'Founded';
 if(!match||!record)return '<span>Founded</span><strong class="placeholder">Not yet verified</strong>';
 const [,year,month,day]=match,monthName=month?months[Number(month)-1]:'';
 if(month&&!monthName)return '<span>Founded</span><strong class="placeholder">Not yet verified</strong>';
 const value=[day?String(Number(day)):'',monthName,year].filter(Boolean).join(' '),url=safeUrl(record.founded_source);
 return '<span>'+label+'</span><strong>'+esc(value)+(url?' <a class="small" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="Founding date source">Source ↗</a>':'')+(record.founded_note?'<small class="small" style="display:block;font-weight:400">'+esc(record.founded_note)+'</small>':'')+'</strong>';
}
function clubStory(team,club,matches){
 const clean=v=>String(v??'').trim(),curated=clean(club.story_text)&&clean(club.story_title)&&clean(club.story_sources)?club:clean(team.story_text)&&clean(team.story_title)&&clean(team.story_sources)?team:null;
 const archiveName=team===club?'this club':'this team',name=clean(team.name)||'This club';
 let label='The club story',title='',body='',sources=[],basis='';
 const urls=s=>clean(s).split(/\s*;\s*/).filter(v=>/^https?:\/\//i.test(v)).map(safeUrl).filter(Boolean);
 if(curated){title=clean(curated.story_title);body=clean(curated.story_text);sources=urls(curated.story_sources);}
 else{
  const games=matches.filter(m=>['W','D','L'].includes(m.result)&&clean(m.opponent)&&/^\d{4}-\d{2}-\d{2}/.test(clean(m.date))).map(m=>{const s=clean(m.score).match(/^(\d+)\s*[-–—:]\s*(\d+)$/);return s?{...m,margin:Number(s[1])-Number(s[2]),points:Number(s[1]),against:Number(s[2])}:null;}).filter(Boolean);
  const wins=games.filter(m=>m.result==='W'&&m.margin>0).sort((a,b)=>b.margin-a.margin||String(a.date).localeCompare(String(b.date)));
  const game=wins[0]||games.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date)))[0];
  if(game){label='From the WCR archive';title=wins.length?'A win worth remembering':'A moment in the archive';const date=window.WCRMatchStore.formatResultDate(game.date);body=name+(game.result==='W'?' defeated ':game.result==='D'?' drew with ':' faced ')+game.opponent+' '+game.points+'–'+game.against+' on '+date+'. '+(wins.length?'It is the widest winning margin in WCR’s available dated, scored results for '+archiveName+'.':'This is the earliest dated, scored match in WCR’s available results for '+archiveName+'.');basis='WCR recorded results · coverage varies by club';}
  else{label='Club at a glance';const origin=[club.city,club.country].map(clean).filter(Boolean).join(', '),venue=clean(club.stadium),founded=clean(club.founded_date).slice(0,4);title=founded?'A rugby story that began in '+founded:origin?'Rugby in '+origin:'Discover '+(clean(club.name)||name);body=[founded?(clean(club.name)||name)+' traces its recorded rugby origins to '+founded+'.':origin?(clean(club.name)||name)+' is a rugby '+(club.rugby_category==='collegiate'?'programme':'club')+' based in '+origin+'.':'Discover the recorded rugby history of '+(clean(club.name)||name)+'.',venue?'Its recorded home venue is '+venue+'.':''].filter(Boolean).join(' ');if(founded)sources=urls(club.founded_source);basis='WCR club directory · historical profile in development';}
 }
 return '<section class="club-story" aria-label="'+esc(label)+'"><div class="club-story-copy"><div class="club-story-kicker">'+esc(label)+'</div><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p><div class="club-story-credit">'+(basis?'<span>'+esc(basis)+'</span>':'')+sources.map((url,i)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+(sources.length===1?'Explore the story':'Source '+(i+1))+' ↗</a>').join('')+'</div></div></section>';
}
function render(t,matches,group=null){const club=group?.club||t,multi=!!group&&group.teams.length>1;const clubLogo=assetPath(club.logo);const extremes=rankExtremes(t.rank_history);const records=profileRecords(matches);const host=document.getElementById('clubProfile');const rating=t.wcr_rating==null?null:Number(t.wcr_rating),played=Number(t.played)||0,won=Number(t.won)||0,drawn=Number(t.drawn)||0,lost=Number(t.lost)||0,win=played?Math.round(won/played*100):0;const logo=assetPath(t.logo);const matchRows=matches.map(m=>`<tr><td>${esc(window.WCRMatchStore.formatResultDate(m.date))}</td><td>${opponentLink(m)}${m.match_type?`<div class="small">${esc(m.match_type.startsWith("AR_CUP_")?"AR Cup · "+m.match_type.slice(7).replaceAll("_"," ").toLowerCase()+" — not towards Gallaher Shield standings":m.match_type.replaceAll("_"," ").toLowerCase())}</div>`:""}</td><td>${scoreWithCrests(m.score,logo,assetPath(m.opponent_logo))}</td><td><strong>${esc(m.result)}</strong></td></tr>`).join('');const wld=`${won}-${lost}-${drawn}`;const location=[t.city,t.state,t.country,t.league].filter(Boolean).join(' · ');const info=[['City',t.city],['State',t.state],['Country',t.country],['Home venue',t.stadium],['Club type',t.club_type],['Institution',t.institution],['Nickname',t.nickname],['Governing body',t.governing_body],['Conference',t.conference],['Current competitions',(t.affiliations||[]).join(' · ')||t.league],['Union',t.geographic_union],['Local Area Union',t.local_area_union],['Regional professional team',t.regional_pro_team],['Division',t.division]].filter(([,v])=>String(v||'').trim()).map(([k,v])=>`<span>${k}</span><strong>${esc(v)}</strong>`).join('');if(!host.querySelector('[data-wcr-seo]')||new URLSearchParams(location.search).has('team'))document.title=`${multi?club.name+(club===t?'':' — '+t.name):t.name} | World Club Rugby`;host.innerHTML=`<section class="section"><div class="club-hero"><span class="badge">${clubLogo?`<img src="${esc(clubLogo)}" alt="${esc(club.name)} badge" onerror="this.remove();this.parentElement.textContent='${initials(club.name)}'">`:initials(club.name)}</span><div><div class="eyebrow">${t.level==='pro'?'WCR PRO':'CLUB PROFILE'} · ${multi?group.teams.length+' TEAMS':t.rank==null?'NOT GLOBALLY RANKED':'#'+t.rank+' WORLD'}</div><h1>${esc(club.name)}</h1><p>${esc(multi?[club.city,club.state,club.country].filter(Boolean).join(' · '):location)}</p></div></div>${clubStory(t,club,matches)}${teamSelector(group,t)}${profileStats(t,rating,records,extremes)}<p class="small">${t.level==='pro'?'Professional rankings are provisional, with tiered league-strength offsets. Historical ranks use available season snapshots; Elo history follows the primary domestic competition. Records reflect available match coverage.':'Historical ranks reconstructed at season end using current WCR methodology; latest season reflects available results.'}</p><div class="profile-grid"><section class="panel"><h2>${multi?'Historical team Elo':'Historical club Elo'}</h2>${chart(t.history)}</section><section class="panel"><h2>${multi?'Team information':'Club information'}</h2><div class="info-list">${foundedInfo(t,club)}${info}<span>Website</span><strong>${safeUrl(t.website)?`<a href="${esc(safeUrl(t.website))}" target="_blank" rel="noopener noreferrer">Visit website ↗</a>`:'<span class="placeholder">Not yet verified</span>'}</strong></div><h2 style="margin-top:22px">Official links</h2><div class="socials">${socials(t)}</div></section></div>${clubLocation(t)}<section class="section panel"><h2>Recent match history</h2><div class="table-wrap" style="box-shadow:none"><table style="min-width:500px"><thead><tr><th>Date</th><th>Opponent</th><th>Score</th><th>Result</th></tr></thead><tbody>${matchRows||'<tr><td colspan="4" class="empty">No match history available.</td></tr>'}</tbody></table></div></section></section>`;}
const host=document.getElementById('clubProfile'),slug=host?.dataset.slug;
if(host?.dataset.level==='pro'){
 WCRPro.load().then(data=>{
 const id=host.dataset.team||new URLSearchParams(location.search).get('team'),base=data.teams.find(t=>t.team_id===id);
 if(!base)throw Error('Professional club not found');
 if(!host.dataset.team&&WCRPro.routes()){location.replace(WCRPro.teamPath(id)+location.hash);return;}
 const names=new Map(data.teams.map(t=>[t.team_id,t.name]));
 const logos=new Map(data.teams.map(t=>[t.team_id,t.logo]));
 const matches=data.matches.filter(m=>m.home_team_id===id||m.away_team_id===id).map(m=>{
 const home=m.home_team_id===id,a=home?m.home_score:m.away_score,b=home?m.away_score:m.home_score;
 return {date:m.date_utc,season:String(m.season||m.date_utc.slice(0,4)),opponent:names.get(home?m.away_team_id:m.home_team_id),opponent_id:home?m.away_team_id:m.home_team_id,opponent_logo:logos.get(home?m.away_team_id:m.home_team_id),score:a+' – '+b,result:a>b?'W':a<b?'L':'D',match_type:''};
 }).sort((a,b)=>b.date.localeCompare(a.date));
 const league=data.competitions.find(c=>c.competition_id===base.competition_id)?.name;
 render({...base,level:'pro',club_type:'Professional',league,wcr_rating:base.rank==null?null:WCRPro.rating(base.global_rating)},matches);
 }).catch(e=>{if(host.querySelector('[data-wcr-seo]'))host.insertAdjacentHTML('beforeend','<p class="empty">'+esc(e.message)+'</p>');else host.textContent=e.message;});
}else XVN.load('../',{includeHistory:true}).then(data=>{
 const requested=new URLSearchParams(window.location.search).get('team');
 const resolved=XVN.clubProfileSelection(data.teams,slug,requested);
 if(!resolved)throw Error('Club not found');
 const {group,selected:base,path,redirect}=resolved;
 if(redirect){window.location.replace(path+window.location.hash);return;}
 render(base,XVN.matchesForTeam(data,base.team_id),group);

// Separate senior programs under the same institution; never combine match history.
const relatedId = {'life_uni':'life_university_prem','life_university_prem':'life_uni'}[base.team_id];
const related = relatedId && data.byId.get(relatedId);
if(related && base.institution && base.institution===related.institution){
  const section=document.createElement('section');
  section.className='section panel';
  const heading=document.createElement('h2');
  heading.textContent='Other Life University rugby program';
  const link=document.createElement('a');
  link.href=encodeURIComponent(related.slug)+'.html';
  link.textContent=related.name;
  section.append(heading,link);
  host.append(section);
}}).catch(e=>{const message=`<p class="empty">${esc(e.message)}. Please check the club metadata, competition metadata and season membership files are published.</p>`;if(host.querySelector('[data-wcr-seo]'))host.insertAdjacentHTML('beforeend',message);else host.innerHTML=message;});