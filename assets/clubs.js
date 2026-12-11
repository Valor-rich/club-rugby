const esc = s => XVN.escape(s);
const initials = s => String(s||'XV').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const smallLogoAttrs=src=>window.WCRLogo?.attrs(src)||'src="'+esc(src)+'" loading="lazy" decoding="async"';
const badge = t => `<span class="badge">${t.logo ? `<img ${smallLogoAttrs(t.logo)} alt="${esc(t.name)} badge" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.remove();this.parentElement.textContent='${initials(t.name)}'">` : initials(t.name)}</span>`;
const profile = t => `clubs/${encodeURIComponent(t.slug)}.html`;
XVN.load('').then(({teams})=>{
 const grid=document.getElementById('clubGrid'),search=document.getElementById('clubSearch');
 function draw(){const q=search.value.toLowerCase();const a=teams.filter(t=>[t.name,t.city,t.state,t.country,t.league].join(' ').toLowerCase().includes(q)).sort((x,y)=>x.name.localeCompare(y.name));
 grid.innerHTML=a.map(t=>`<a class="card" href="${profile(t)}"><div style="display:flex;align-items:center;gap:12px">${badge(t)}<div><h3>${esc(t.name)}</h3><p>${esc([t.city,t.state,t.country].filter(Boolean).join(', '))}</p></div></div><p style="margin-top:12px">${esc(t.league)}${t.division?` · ${esc(t.division)}`:''}</p><div class="eyebrow" style="margin-top:10px">#${t.rank} · ${Number(t.wcr_rating).toFixed(1)} WCR rating</div></a>`).join('');}
 search.addEventListener('input',draw);draw();
}).catch(e=>{document.getElementById('clubGrid').innerHTML=`<p class="empty">${esc(e.message)}</p>`;});