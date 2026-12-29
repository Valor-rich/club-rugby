const esc = s => XVN.escape(s);
const initials = s => String(s||'XV').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const smallLogoAttrs=src=>window.WCRLogo?.attrs(src)||'src="'+esc(src)+'" loading="lazy" decoding="async"';
const badge = t => `<span class="badge" data-initials="${esc(initials(t.name))}">${t.logo ? `<img ${smallLogoAttrs(t.logo)} alt="${esc(t.name)} badge" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.parentElement.textContent=this.parentElement.dataset.initials">` : esc(initials(t.name))}</span>`;
const profile = t => `clubs/${encodeURIComponent(t.slug)}.html`;
const formDots = value => `<span class="form" role="img" aria-label="Recent form: ${esc(value || 'not available')}">${[...(value || '')].map(v=>`<i class="${v}" title="${v==='W'?'Win':v==='L'?'Loss':'Draw'}"></i>`).join('')}</span>`;
XVN.load('',{includeMatches:false}).then(data=>{
 const teams=data.teams.filter(t=>t.rank!=null);
 const leagueLabel=t=>t.competition_id==='all-ireland-league-d1a'?t.league:[t.country,t.league].filter(Boolean).join(' · ');
 const divisionGroup = value => String(value||'').trim().toUpperCase().replace('D1-AA','D1AA');
 const divisions=[...new Set(teams.map(t=>divisionGroup(t.division_code)).filter(Boolean))].sort();
 const $=id=>document.getElementById(id), league=$('league'), country=$('country'), division=$('division');
 [...new Set(teams.map(t=>t.country).filter(Boolean))].sort().forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;country.append(o)});
 divisions.forEach(v=>{let o=document.createElement('option');o.value=v;o.textContent=XVN.divisionFilterLabel(v);division.append(o)});
 [...new Set(teams.map(t=>leagueLabel(t)))].sort().forEach(v=>{let o=document.createElement('option');o.value=v;o.textContent=v;league.append(o)});
 function draw(){let q=$('q').value.toLowerCase(),c=$('country').value,l=league.value,s=$('sort').value;
 let a=teams.filter(t=>(!q||[t.name,t.city,t.state,t.country,t.league,t.division,t.division_code].join(' ').toLowerCase().includes(q))&&(!c||t.country===c)&&(!l||leagueLabel(t)===l)&&(!division.value||divisionGroup(t.division_code)===division.value));
 a.sort((x,y)=>s==='rating'?y.global_rating-x.global_rating:s==='wins'?y.won-x.won:s==='played'?y.played-x.played:x.rank-y.rank);
 $('rankingRows').innerHTML=a.map(t=>`<tr><td class="rank">${t.rank}</td><td><a class="teamcell" href="${profile(t)}">${badge(t)}${esc(t.name)}</a></td><td>${esc(t.league)}</td><td>${esc(t.division||"—")}</td><td>${esc([t.city,t.state].filter(Boolean).join(', '))}</td><td>${t.played}</td><td>${t.won}</td><td>${t.drawn}</td><td>${t.lost}</td><td>${formDots(t.form)}</td><td><strong>${Number(t.wcr_rating).toFixed(1)}</strong></td></tr>`).join('')||'<tr><td colspan="11" class="empty">No teams match these filters.</td></tr>';
 $('count').textContent=`Showing ${a.length} of ${teams.length} ranked teams.`;}
 ['q','country','league','division','sort'].forEach(id=>$(id).addEventListener('input',draw));draw();
}).catch(e=>{document.getElementById('count').textContent=e.message});
