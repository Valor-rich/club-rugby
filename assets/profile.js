const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials = s => String(s||'WCR').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const smallLogoAttrs=src=>window.WCRLogo?.attrs(src)||'src="'+esc(src)+'" loading="lazy" decoding="async"';
const scoreCrest=(src)=>src?'<span class="score-crest"><img '+smallLogoAttrs(src)+' alt="" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.remove()"></span>':'<span class="score-crest" aria-hidden="true"></span>';
const scoreWithCrests=(score,home,away)=>'<span class="match-score">'+scoreCrest(home)+'<strong>'+esc(score)+'</strong>'+scoreCrest(away)+'</span>';
function safeUrl(value){let v=String(value||'').trim();if(!v)return '';if(!/^https?:\/\//i.test(v))v='https://'+v.replace(/^@/,'');try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}}
function assetPath(path){const v=String(path||'').trim();if(!v)return '';if(/^https?:\/\//i.test(v))return v;if(document.getElementById('clubProfile')?.dataset.level==='pro')return v.replace(/^\.\//,'');return v.startsWith('../')?v:`../${v.replace(/^\.\//,'').replace(/^\//,'')}`;}

// Club identity is presentation-only: explicit metadata wins over inferred crest colours.
const clubHex=value=>{const v=String(value||'').trim();return /^#[0-9a-f]{6}$/i.test(v)?v.toUpperCase():/^#[0-9a-f]{3}$/i.test(v)?'#'+[...v.slice(1)].map(c=>c+c).join('').toUpperCase():'';};
const clubRGB=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const clubColor=rgb=>'#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('').toUpperCase();
const clubMix=(a,b,w)=>clubColor(clubRGB(a).map((v,i)=>v*(1-w)+clubRGB(b)[i]*w));
const clubLuminance=hex=>clubRGB(hex).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const clubContrast=(a,b)=>{const x=clubLuminance(a),y=clubLuminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
function clubReadable(color,background,target=4.5){
 const toward=clubLuminance(background)>.5?'#000000':'#FFFFFF';
 for(let i=0;i<24&&clubContrast(color,background)<target;i++)color=clubMix(color,toward,.16);
 return clubContrast(color,background)>=target?color:toward;
}
function crestColors(pixels){
 const buckets=new Map();
 for(let i=0;i+3<pixels.length;i+=4){
  const r=pixels[i],g=pixels[i+1],b=pixels[i+2],a=pixels[i+3];
  const max=Math.max(r,g,b),min=Math.min(r,g,b),chroma=max-min;
  if(a<190||min>224)continue; // Ignore transparency and near-white backing.
  const key=[r,g,b].map(v=>Math.min(7,Math.floor(v/32))).join(',');
  const entry=buckets.get(key)||{count:0,r:0,g:0,b:0,chroma:0};
  entry.count++;entry.r+=r;entry.g+=g;entry.b+=b;entry.chroma+=chroma;buckets.set(key,entry);
 }
 const colors=[...buckets.values()].map(v=>({color:clubColor([v.r/v.count,v.g/v.count,v.b/v.count]),count:v.count,chroma:v.chroma/v.count}));
 const total=colors.reduce((s,v)=>s+v.count,0);
 const saturated=colors.filter(v=>v.chroma>=42&&v.count>=Math.max(3,total*.025));
 const choices=(saturated.length?saturated:colors).sort((a,b)=>b.count-a.count);
 const primary=choices[0]?.color||'';
 const secondary=primary?choices.slice(1).find(v=>Math.hypot(...clubRGB(v.color).map((x,i)=>x-clubRGB(primary)[i]))>95)?.color||'':'';
 return {primary,secondary};
}
function clubPalette(club={},derived={}){
 const primary=clubHex(club.primary_color)||clubHex(derived.primary)||'#334155';
 const secondary=clubHex(club.secondary_color)||clubHex(derived.secondary)||clubMix(primary,'#FFFFFF',.55);
 const end=clubReadable(clubMix(primary,'#111827',.22),'#FFFFFF',5.5);
 const start=clubMix(end,'#08111F',.56);
 const ink=clubReadable(primary,'#FFFFFF',5);
 const accent=clubReadable(secondary,end,3);
 return {primary,secondary,start,end,ink,accent,soft:clubMix(primary,'#FFFFFF',.94)};
}
function applyClubTheme(host,club,logo){
 const apply=derived=>{const p=clubPalette(club,derived);for(const key of ['primary','secondary','start','end','ink','accent','soft'])host.style.setProperty('--club-'+key,p[key]);};
 apply({});
 const image=host.querySelector('.club-hero .badge img');
 if(!image)return;
 const read=()=>{try{
  if(!image.naturalWidth||!image.naturalHeight)return;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return;
  const scale=Math.min(64/image.naturalWidth,64/image.naturalHeight);
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
  ctx.drawImage(image,(64-w)/2,(64-h)/2,w,h);
  apply(crestColors(ctx.getImageData(0,0,64,64).data));
 }catch{/* Cross-origin or unreadable image: retain explicit colours or neutral fallback. */}};
 const failed=()=>{image.replaceWith(document.createTextNode(initials(club.name)));};
 image.addEventListener('error',failed,{once:true});
 if(image.complete){if(image.naturalWidth)read();else failed();}
 else image.addEventListener('load',read,{once:true});
}
function ladderName(t){
 return t.level==='pro'||t.rugby_category==='professional'?'Professional':t.rugby_category==='collegiate'?'Collegiate':'Club';
}
function clubHero(club,t,group,location,clubLogo){
 const multi=!!group&&group.teams.length>1;
 const category=ladderName(t)+' rugby';
 const year=/^\d{4}/.exec(String(club.founded_date||''))?.[0];
 const place=[club.city,club.state,club.country].filter(Boolean).join(' · ');
 const subtitle=multi?place:location;
 const rank=t.status==='historical'?(t.team_id==='canberra_vikings_prem'?'Historical team':'Historical programme'):multi?group.teams.length+' teams':t.rank==null?'Not globally ranked':'#'+t.rank+' '+ladderName(t).toLowerCase()+' rank';
 const crest=clubLogo?'<img src="'+esc(clubLogo)+'" alt="'+esc(club.name)+' crest" decoding="async">':esc(initials(club.name));
 return '<div class="club-hero"><span class="badge">'+crest+'</span><div class="club-hero-copy"><div class="eyebrow">'+esc([club.country,category,year?'Est. '+year:''].filter(Boolean).join(' · '))+'</div><h1>'+esc(club.name)+'</h1>'+(subtitle?'<p>'+esc(subtitle)+'</p>':'')+'<div class="club-hero-tags"><span>'+esc(rank)+'</span>'+(club.nickname&&club.nickname!==club.name?'<span>'+esc(club.nickname)+'</span>':'')+'</div></div></div>';
}
function clubProfileNav(){return '<nav class="club-profile-nav" aria-label="Club profile sections"><a href="#club-overview">Overview</a><a href="#club-story">Club story</a><a href="#club-rankings">Rating history</a><a href="#club-results">Results</a><a href="#club-information">Club info</a><a href="#club-location">Map</a></nav>';}

function chart(history,width=760,height=420){
 const h=(history||[]).filter(p=>p.elo!=null&&p.elo!==''&&Number.isFinite(Number(p.elo))).slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
 if(!h.length)return '<p class="small">Not enough match history to chart.</p>';
 if(h.some(p=>p.before_elo==null||p.wcr_rating==null||!Number.isFinite(Number(p.wcr_rating))))return '<p class="small">Historical WCR rating is awaiting the unified Elo rebuild.</p>';
 const vals=h.map(p=>Number(p.wcr_rating));
 const left=38,right=width-14,top=16,bottom=height-32,center=(left+right)/2;
 const times=h.map(p=>Date.parse(p.date)),start=times[0],end=times.at(-1);
 const hasTimeline=Number.isFinite(start)&&Number.isFinite(end)&&end>start;
 const timeX=time=>left+(time-start)*(right-left)/(end-start);
 const x=i=>h.length===1?center:hasTimeline?timeX(times[i]):left+i*(right-left)/(h.length-1),y=v=>top+(100-v)*(bottom-top)/100;
 const grid=[100,75,50,25,0].map(v=>`<line x1="${left}" y1="${y(v)}" x2="${right}" y2="${y(v)}" stroke="currentColor" opacity=".13"/><text x="${left-7}" y="${y(v)+4}" text-anchor="end" fill="currentColor" font-size="11">${v}</text>`).join('');
 const line=h.length>1?`<polyline points="${vals.map((v,i)=>`${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--club-ink,#334155)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`:`<line x1="${center-6}" x2="${center+6}" y1="${y(vals[0])}" y2="${y(vals[0])}" stroke="var(--club-ink,#334155)" stroke-width="3" stroke-linecap="round"/>`;
 const hits=h.map((p,i)=>`<rect x="${x(i)-5}" y="${y(vals[i])-5}" width="10" height="10" fill="transparent" pointer-events="all"><title>${esc(p.displayYear||p.date||'Date unknown')}${p.institution?' · '+esc(p.institution):''} · ${esc(p.competition||p.competition_id||'')} · WCR ${vals[i].toFixed(1)}/100</title></rect>`).join('');
 const firstYear=Number(String(h[0].date||'').slice(0,4)),lastYear=Number(String(h.at(-1).date||'').slice(0,4));
 const ticks=[];
 if(firstYear===lastYear)ticks.push({year:firstYear,x:center,anchor:'middle'});
 else {
  ticks.push({year:firstYear,x:left,anchor:'start'});
  const stride=Math.max(1,Math.ceil((lastYear-firstYear)/Math.max(1,Math.floor((right-left)/65))));
  for(let year=firstYear+stride;year<lastYear;year+=stride){
   const pos=hasTimeline?timeX(Date.UTC(year,0,1)):left+(year-firstYear)*(right-left)/(lastYear-firstYear);
   if(pos-ticks.at(-1).x>=55&&right-pos>=55)ticks.push({year,x:pos,anchor:'middle'});
  }
  ticks.push({year:lastYear,x:right,anchor:'end'});
 }
 const dates=ticks.map(t=>`<text x="${t.x}" y="${height-8}" text-anchor="${t.anchor}" fill="currentColor" font-size="11">${t.year}</text>`).join('');
 return `<p class="small rating-chart-summary">${h.length} ${h.length===1?'match':'matches'} · Latest WCR rating ${vals.at(-1).toFixed(1)}/100</p><div class="rating-chart-plot"><svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Historical WCR rating out of 100">${grid}${line}${hits}${dates}</svg></div><p class="chart-note">One continuous post-match WCR rating across all eligible competitions, on a calendar-year axis. Hover along the line for the exact match date, competition and rating.</p>`;
}
function showChart(host,history){
 const slot=host.querySelector('[data-history-slot]');
 if(!slot)return;
 const draw=()=>{
  slot.innerHTML=chart(history);
  slot.removeAttribute('aria-busy');
  slot.style.minHeight='';
  fitRatingChart(host,history);
 };
 if(typeof IntersectionObserver!=='function')return draw();
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){observer.disconnect();draw();}
 },{rootMargin:'300px'});
 observer.observe(slot);
}
function fitRatingChart(host,history){
 const wrapper=host.querySelector('#club-rankings .rating-chart-plot');
 if(!wrapper)return;
 const svg=wrapper.querySelector('svg');
 let previous='';
 const resize=()=>{
  const width=Math.round(wrapper.clientWidth),height=Math.round(wrapper.clientHeight);
  if(width<160||height<120)return;
  const size=width+' '+height;
  if(size===previous)return;
  previous=size;
  const content=chart(history,width,height);
  const markup=content.slice(content.indexOf('<svg '),content.indexOf('</svg>')+6);
  svg.setAttribute('viewBox','0 0 '+size);
  svg.innerHTML=markup.slice(markup.indexOf('>')+1,-6);
 };
 resize();
 if(typeof ResizeObserver==='function'){
  const observer=new ResizeObserver(resize);
  observer.observe(wrapper);
 }else window.addEventListener('resize',resize);
}
function socials(t){const defs=[['website','Official website'],['instagram','Instagram'],['facebook','Facebook'],['x','X'],['youtube','YouTube']];const links=defs.map(([k,label])=>{const u=safeUrl(t[k]);return u?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`:''}).filter(Boolean);return links.length?links.join(''):'<span class="placeholder">No official website or social links supplied yet.</span>';}
function clubLocation(t){
 const clean=v=>String(v??'').trim();
 const address=[t.street_address,t.suburb,t.city,t.state,t.postcode,t.country].map(clean).filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(', ');
 const venue=clean(t.stadium);
 const campus=!!(t.predecessor_team_id&&!clean(t.latitude)&&!clean(t.longitude)&&clean(t.campus_location_source));
 const latText=clean(campus?t.campus_latitude:t.latitude),lonText=clean(campus?t.campus_longitude:t.longitude),lat=Number(latText),lon=Number(lonText);
 const pinned=latText!==''&&lonText!==''&&Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180;
 const query=pinned?lat+','+lon:[venue,address].filter(Boolean).join(', ');
 if(!query)return '<section id="club-location" class="section panel"><h2>Club location</h2><p>Home ground information is not available yet.</p></section>';
 const link='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);
 const directions='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(query);
 let map='';
 if(pinned){const d=.006,w=Math.max(-180,lon-d),e=Math.min(180,lon+d),s=Math.max(-90,lat-d),n=Math.min(90,lat+d);const url='https://www.openstreetmap.org/export/embed.html?bbox='+encodeURIComponent([w,s,e,n].join(','))+'&layer=mapnik&marker='+encodeURIComponent(lat+','+lon);map=(campus?'<p class="small">Campus reference only; exact rugby pitch coordinates unverified.</p>':'')+'<iframe title="'+esc(t.name)+(campus?' campus map':' home ground map')+'" src="'+esc(url)+'" loading="lazy" style="width:100%;height:320px;border:1px solid var(--line,#ddd);border-radius:12px" referrerpolicy="no-referrer"></iframe><p class="small">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a></p>';}
 else {
  const area=[t.city,t.state,t.country].map(clean).filter(Boolean).join(', ');
  // A locality is useful context, but it is not evidence of a home ground.
  if(clean(t.city)||clean(t.street_address)){
   const place=clean(t.city)?area:address;
   const url='https://www.google.com/maps?q='+encodeURIComponent(place)+'&z=11&output=embed';
   map='<p class="small">Area map of '+esc(place)+'. The exact home ground is unverified.</p>'+
    '<iframe title="'+esc(t.name)+' area map" src="'+esc(url)+'" loading="lazy" style="width:100%;height:320px;border:1px solid var(--line,#ddd);border-radius:12px" referrerpolicy="no-referrer"></iframe>';
  }else map='<p class="small">Exact map pin not yet verified.</p>';
 }
 return '<section id="club-location" class="section panel"><h2>Club location</h2>'+(venue?'<p><strong>'+esc(venue)+'</strong></p>':'')+(address?'<p>'+esc(address)+'</p>':'')+map+'<div class="socials"><a href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>'+(t.status!=='historical'&&!campus&&(pinned||venue||clean(t.street_address))?'<a href="'+esc(directions)+'" target="_blank" rel="noopener noreferrer">Get directions ↗</a>':'')+'</div></section>';
}
function profileRecords(matches){
 const valid=matches.filter(m=>!m.exhibition&&['W','D','L'].includes(m.result));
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
 return '<section id="club-overview" class="profile-ranking-summary" aria-label="WCR rankings"><h2>WCR rankings</h2><div class="club-kpis">'+stat(t.rank==null?'—':'#'+t.rank,ladderName(t)+' rank')+stat(rating==null?'—':rating.toFixed(1),t.status==='historical'?'Final WCR rating / 100':'WCR rating / 100')+stat(extremes.best?'#'+extremes.best.rank:'—','Best year-end rank'+(extremes.best?' · '+extremes.best.year:''))+stat(extremes.worst?'#'+extremes.worst.rank:'—','Lowest year-end rank'+(extremes.worst?' · '+extremes.worst.year:''))+'</div></section><section class="profile-playing-summary" aria-label="Playing performance"><h2>Playing performance</h2><div class="profile-performance-grid">'+performanceCard('Latest season',records.season??'No recorded season',records.current,'Season win rate')+performanceCard('All-time record',records.range,records.overall,'All-time win rate')+'</div><p class="small profile-coverage-note">Win rate = wins ÷ all recorded matches (including draws). All-time figures reflect available WCR match coverage.</p></section>';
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
  const rank=t.rank==null?'Not globally ranked':'#'+t.rank+' '+ladderName(t)+' rank';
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
 return '<section id="club-story" class="club-story" aria-label="'+esc(label)+'"><div class="club-story-copy"><div class="club-story-kicker">'+esc(label)+'</div><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p><div class="club-story-credit">'+(basis?'<span>'+esc(basis)+'</span>':'')+sources.map((url,i)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+(sources.length===1?'Explore the story':'Source '+(i+1))+' ↗</a>').join('')+'</div></div></section>';
}
function laterResults(host,matches,rows){
 if(matches.length<=15)return;
 const body=host.querySelector('#club-results tbody');
 if(!body)return;
 const append=()=>body.insertAdjacentHTML('beforeend',rows(matches.slice(15)));
 if(typeof IntersectionObserver!=='function')return append();
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){observer.disconnect();append();}
 },{rootMargin:'400px'});
 observer.observe(body.lastElementChild);
}
function render(t,matches,group=null){const club=group?.club||t,multi=!!group&&group.teams.length>1;const clubLogo=assetPath(club.logo);const extremes=rankExtremes(t.rank_history);const records=profileRecords(matches);const host=document.getElementById('clubProfile');const rating=t.wcr_rating==null?null:Number(t.wcr_rating),played=Number(t.played)||0,won=Number(t.won)||0,drawn=Number(t.drawn)||0,lost=Number(t.lost)||0,win=played?Math.round(won/played*100):0;const logo=assetPath(t.logo);const matchRows=rows=>rows.map(m=>`<tr><td>${esc(window.WCRMatchStore.formatResultDate(m.date))}</td><td>${opponentLink(m)}${m.match_label?`<div class="small">${esc(m.match_label)}</div>`:m.match_type?`<div class="small">${esc(m.match_type.startsWith("AR_CUP_")?"AR Cup · "+m.match_type.slice(7).replaceAll("_"," ").toLowerCase()+" — not towards Gallaher Shield standings":m.match_type.replaceAll("_"," ").toLowerCase())}</div>`:""}</td><td>${scoreWithCrests(m.score,logo,assetPath(m.opponent_logo))}</td><td><strong>${esc(m.result)}</strong></td></tr>`).join('');const resultsTable=`<section id="club-results" class="section panel"><h2>Recent match history</h2><div class="table-wrap" style="box-shadow:none"><table style="min-width:500px"><thead><tr><th>Date</th><th>Opponent</th><th>Score</th><th>Result</th></tr></thead><tbody>${matchRows(matches.slice(0,15))||'<tr><td colspan="4" class="empty">No match history available.</td></tr>'}</tbody></table></div></section>`;
 if(['all-ireland-league-d1a','bucs-super-rugby'].includes(t.competition_id)&&!t.story_text&&!t.website&&!t.city){
  const division=t.competition_id==='bucs-super-rugby'&&t.division_code==='D1AA'?'Promotion play-off':t.division_code==='Provincial'?'Provincial qualifiers':t.division;
  host.innerHTML=`<section class="section club-profile-content"><h1>${esc(t.name)}</h1><p><a href="../leagues/${encodeURIComponent(t.competition_id)}.html?season=${encodeURIComponent(matches[0]?.season||'')}">${esc(t.league)}</a> · ${esc(division)}</p>${resultsTable}</section>`;
  laterResults(host,matches,matchRows);
  return;
 }
 const wld=`${won}-${lost}-${drawn}`;const location=[t.city,t.state,t.country,t.league].filter(Boolean).join(' · ');const info=[['City',t.city],['State',t.state],['Country',t.country],['Home venue',t.stadium],['WCR ladder',ladderName(t)],['Institution',t.institution],['Nickname',t.nickname],['Governing body',t.governing_body],['Conference',t.conference],[t.status==='historical'?'Last recorded competitions':'Current competitions',(t.affiliations||[]).join(' · ')||t.league],[t.home_union_id?'Home union':'Union',t.geographic_union],['Local Area Union',t.local_area_union],['Regional professional team',t.regional_pro_team],['Division',t.division]].filter(([,v])=>String(v||'').trim()).map(([k,v])=>{
 const value=k==='Home union'?'<a href="../leagues/'+encodeURIComponent(t.home_union_id)+'.html">'+esc(v)+'</a>':esc(v);
 return `<span>${k}</span><strong>${value}</strong>`;
}).join('');if(!host.querySelector('[data-wcr-seo]')||new URLSearchParams(window.location.search).has('team'))document.title=`${multi?club.name+(club===t?'':' — '+t.name):t.name} | World Club Rugby`;host.innerHTML=`<section class="section club-profile-content">${clubHero(club,t,group,location,clubLogo)}${clubProfileNav()}${teamSelector(group,t)}${profileStats(t,rating,records,extremes)}${t.lineageNotice||''}${canberraLinks(t.team_id)}${clubStory(t,club,matches)}<p class="small">${t.level==='pro'?'Professional rankings are provisional. Historical ranks use calendar-year snapshots; the same Elo follows each team across all competitions. Records reflect available match coverage.':'Historical positions are calculated within WCR '+ladderName(t)+' at the end of each calendar year. Each team carries its rating across eligible competitions.'}</p><div class="profile-grid"><section id="club-rankings" class="panel"><h2>Historical WCR rating</h2><div data-history-slot aria-busy="true" style="min-height:260px">Loading rating chart…</div></section><section id="club-information" class="panel"><h2>${multi?'Team information':'Club information'}</h2><div class="info-list">${foundedInfo(t,club)}${info}<span>Website</span><strong>${safeUrl(t.website)?`<a href="${esc(safeUrl(t.website))}" target="_blank" rel="noopener noreferrer">Visit website ↗</a>`:'<span class="placeholder">Not yet verified</span>'}</strong></div><h2 style="margin-top:22px">Official links</h2><div class="socials">${socials(t)}</div></section></div>${resultsTable}${clubLocation(t)}</section>`;applyClubTheme(host,club,clubLogo);showChart(host,t.history);laterResults(host,matches,matchRows);}
const host=document.getElementById('clubProfile'),slug=host?.dataset.slug;
function canberraLinks(id){
 const sides=[
  ['canberra_vikings_prem','clubs/canberra-vikings.html','Canberra Vikings (formerly Canberra Kookaburras)'],
  ['tuggeranong_prem','clubs/tuggeranong-vikings.html','Tuggeranong Vikings'],
  ['pro_brumbies','pro-team-pro_brumbies.html','ACT Brumbies']
 ];
 if(!sides.some(([key])=>key===id))return '';
 const prefix=id==='pro_brumbies'?'':'../';
 return '<section class="section panel"><h2>Related Canberra teams</h2><p>'+sides.filter(([key])=>key!==id).map(([,url,name])=>'<a href="'+prefix+url+'">'+name+'</a>').join(' · ')+'</p></section>';
}
function loadProfile(kind,fallback){
 const summary=host?.querySelector('[data-wcr-seo]');
 const busy=summary&&document.getElementById('wcr-feed');
 if(busy)summary.setAttribute('aria-busy','true');
 const pending=window.WCRMatchStore?.profile?window.WCRMatchStore.profile(kind,fallback):fallback();
 return pending.finally(()=>{if(busy)summary.removeAttribute('aria-busy');});
}
if(host?.dataset.level==='pro'){
 loadProfile('pro',()=>WCRPro.load()).then(data=>{
 const id=host.dataset.team||new URLSearchParams(location.search).get('team'),base=data.teams.find(t=>t.team_id===id);
 if(!base)throw Error('Professional club not found');
 if(!host.dataset.team&&WCRPro.routes()){location.replace(WCRPro.teamPath(id)+location.hash);return;}
 const names=new Map(data.teams.map(t=>[t.team_id,t.name]));
 const logos=new Map(data.teams.map(t=>[t.team_id,t.logo]));
 const matches=data.matches.filter(m=>m.home_team_id===id||m.away_team_id===id).map(m=>{
 const home=m.home_team_id===id,a=home?m.home_score:m.away_score,b=home?m.away_score:m.home_score;
 return {date:m.date_utc,season:String(m.season||m.date_utc.slice(0,4)),opponent:names.get(home?m.away_team_id:m.home_team_id),opponent_id:home?m.away_team_id:m.home_team_id,opponent_logo:logos.get(home?m.away_team_id:m.home_team_id),score:a+' – '+b,result:a>b?'W':a<b?'L':'D',match_type:'',match_label:data.competitions.find(c=>c.competition_id===m.competition_id&&c.profile_hidden)?.name||''};
 }).sort((a,b)=>b.date.localeCompare(a.date));
 const league=data.competitions.find(c=>c.competition_id===base.competition_id)?.name;
 render({...base,level:'pro',club_type:'Professional',league,wcr_rating:base.rank==null?null:WCRPro.rating(base.global_rating)},matches);
 }).catch(e=>{if(host.querySelector('[data-wcr-seo]'))host.insertAdjacentHTML('beforeend','<p class="empty">'+esc(e.message)+'</p>');else host.textContent=e.message;});
}else loadProfile('team',()=>XVN.load('../',{includeHistory:true,includeBundesligaArchive:true,includeExhibitions:true})).then(data=>{
 const requested=new URLSearchParams(window.location.search).get('team');
 const resolved=XVN.clubProfileSelection(data.teams,slug,requested);
 if(!resolved)throw Error('Club not found');
 const {group,selected:base,path,redirect}=resolved;
 if(redirect){window.location.replace(path+window.location.hash);return;}
 const predecessor=base.predecessor_team_id&&data.byId.get(base.predecessor_team_id);
 const successor=base.successor_team_id&&data.byId.get(base.successor_team_id);
 const relatedProgram=predecessor||successor;
 const lineageNotice=relatedProgram?'<section class="section panel"><h2>Sporting succession · 2024</h2><p>'+ (predecessor?'Inherited the men’s competitive Elo from ':'The men’s competitive Elo continued at ')+'<a href="'+encodeURIComponent(relatedProgram.slug)+'.html">'+esc(relatedProgram.name)+'</a>. Institutional match results, records and titles remain separate.</p>'+(predecessor?'<p class="small">The rating chart includes the Falcons era through 2023 and the Cavaliers era from 2024. The normal inactivity adjustment applies at the first recorded Walsh match.</p>':'<p class="small">Historical profile; no current ranking.</p>')+'</section>':'';
 const yearOnly=new Set(data.matches.filter(m=>m.date_precision==='year').map(m=>m.match_id));
 if(yearOnly.size&&base.history)base.history=base.history.map(p=>yearOnly.has(p.match_id)?{...p,displayYear:p.season}:p);
 const lineageHistory=predecessor?[...(predecessor.history||[]).map(p=>({...p,institution:predecessor.name})),...(base.history||[]).map(p=>({...p,institution:base.name}))]:base.history;
 render(relatedProgram?{...base,lineageNotice,history:lineageHistory}:base,XVN.matchesForTeam(data,base.team_id),group);

// Separate senior programs under the same institution; never combine match history.
const relatedId = {'life_uni':'life_university_prem','life_university_prem':'life_uni'}[base.team_id];
const related = relatedId && data.profileReference(relatedId);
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