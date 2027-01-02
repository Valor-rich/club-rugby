'use strict';
// Divisions stay under the union. Only separately recorded competitions have WCR routes.
const identities=require('../data/usa-club-identities.json');
const nationals='usa-club-xvs-nationals', arp='american-rugby-premiership';
const midwest='mwru-mens-premiership';
const qualifiers={
  'usa-club-atlantic-north-d1':['usa-club-empire','usa-club-new-england'],
  'usa-club-mid-atlantic-d1':['usa-club-capital','usa-club-eastern-pennsylvania']
};
const localUnions=[
  ['Allegheny Rugby Union','https://www.alleghenyrugbyunion.com/'],
  ['Chicago Area Rugby Union (CARFU)','https://carfurugby.org/'],
  ['Indiana Rugby Union','https://rugbyindiana.com/'],
  ['Iowa Rugby Union','http://iowarugbyunion.org/'],
  ['Michigan Rugby Union','https://www.facebook.com/p/Michigan-Rugby-Football-Union-100057132204457/'],
  ['Minnesota Rugby Union','https://minnesotarugby.org/'],
  ['Ohio Rugby Union','https://rugbyohio.com/'],
  ['Wisconsin Rugby Union','https://www.wisconsin.rugby/']
];

function usaClub(competitions,esc,link,teams,memberships){
  const active=[...competitions.values()].filter(c=>c.country==='USA'&&c.rugby_category==='club'&&c.status!=='historical');
  const ids=new Set(active.map(c=>c.competition_id));
  const regional=active.filter(c=>c.competition_id.endsWith('-super-regional'));
  const unions=active.filter(c=>c.governing_body==='USA Club Rugby'&&!regional.includes(c)&&c.competition_id!==nationals&&!qualifiers[c.competition_id]);
  // Read the home union from club metadata. A trip to a different league
  // never adds a synthetic membership or a second copy of the match.
  const byUnion=new Map(unions.map(c=>[c.union,c.competition_id]));
  const visitors=new Map(), hosts=new Map();
  for(const m of memberships){
    const id=m.competition_id;
    if(!ids.has(id)||id===nationals||id.endsWith('-super-regional'))continue;
    const team=teams.get(m.team_id);
    // Archive-only ARP sides have no home union to link back to.
    // Keep their season records, and keep rejecting unknown active sides.
    if(id===arp && identities[m.team_id]?.archive_competition===id &&
       team?.status==='historical' && !team.geographic_union)continue;
    const home=byUnion.get(team?.geographic_union);
    if(!home)throw Error('Unknown USA union for '+m.team_id);
    if(home===id)continue;
    if(!visitors.has(home))visitors.set(home,new Map());
    if(!hosts.has(id))hosts.set(id,new Set());
    hosts.get(id).add(home);
    const key=id+'|'+m.season,entries=visitors.get(home);
    if(!entries.has(key))entries.set(key,{id,season:String(m.season),sides:new Set()});
    entries.get(key).sides.add(team.team_name);
  }
  function shared(id){
    const records=visitors.get(id);
    if(!records)return '';
    const list=[...records.values()].sort((a,b)=>Number(b.season)-Number(a.season)||a.id.localeCompare(b.id));
    const rows=list.map(row=>'<li>'+link(row.id+'.html?season='+encodeURIComponent(row.season),
      row.season+' · '+competitions.get(row.id).name)+'<span>'+esc([...row.sides].sort().join(', '))+'</span></li>');
    return '<details class="usa-shared"><summary>Where else do these clubs play?</summary>'+
      '<p>Follow each side to its competition for that season. Home union affiliations stay the same.</p>'+
      '<ul>'+rows.join('')+'</ul></details>';
  }
  const group=region=>unions.filter(c=>c.region===region);
  const route=(id,dir='',label)=>link(dir+id+'.html',label||competitions.get(id).name);
  const locals=localUnions.map(([name,url])=>link(url,name)).join('');
  function directory(){
    const sections=regional.map(c=>{
      const paths=group(c.region).map(u=>route(u.competition_id,'leagues/',u.name.replace(/ Club Rugby$/,'')));
      return '<div><strong>'+route(c.competition_id,'leagues/')+'</strong>'+paths.join('')+'</div>';
    });
    return '<noscript><style>#usa-xvs[hidden]{display:block}</style></noscript><details class="usa-directory" id="usa-xvs" hidden><summary>USA men’s XVs · Unions and national playoffs</summary>'+
      '<p>Choose a union to explore its divisions, or follow a Super Regional to the '+route(nationals,'leagues/')+'. Qualification varies by division and season.</p>'+
      '<div class="usa-regions">'+sections.join('')+'</div>'+
      '<p><strong>Atlantic Division 1</strong> · '+Object.keys(qualifiers).map(id=>route(id,'leagues/')).join(' · ')+'</p>'+
      '<p><strong>Separate fall league</strong> · '+route(arp,'leagues/')+'</p></details>';
  }
  function navigation(c){
    const id=c.competition_id, sr=regional.find(r=>r.region===c.region);
    const related=new Set();
    if(id===nationals){
      for(const r of regional)related.add(r.competition_id);
    }else if(id===arp){
      // The autumn ARP has no direct qualifying berth.
      related.add('usa-club-atlantic-north-d1');
      related.add(nationals);
    }else{
      if(!sr)throw Error('Missing USA Super Regional for '+id);
      if(c===sr)for(const u of group(c.region))related.add(u.competition_id);
      for(const [qid,parents] of Object.entries(qualifiers)){
        if(id===qid)for(const p of parents)related.add(p);
        if(parents.includes(id)||(c===sr&&competitions.get(qid).region===c.region))related.add(qid);
      }
      if(id!==sr.competition_id)related.add(sr.competition_id);
      related.add(nationals);
      if(id==='usa-club-atlantic-north-d1')related.add(arp);
    }
    // Include reciprocal routes for cross-union leagues and the fall ARP.
    // The formal D1 paths above remain visible even between seasons.
    for(const entry of visitors.get(id)?.values()||[])related.add(entry.id);
    for(const home of hosts.get(id)||[])related.add(home);
    const links=[...related].map(k=>route(k)).join('');
    return '<nav class="usa-related" aria-label="Related competitions">'+links+'</nav>'+
      (id===midwest?'<details class="usa-local"><summary>Midwest local area unions</summary><div class="usa-related">'+locals+'</div></details>':'');
  }
  function profile(s,c,fallback){
    const id=c.competition_id;
    const type=id===nationals?'National championships':regional.includes(c)?'Super Regional':qualifiers[id]?'Division 1 qualifier':id===arp?'Fall league':id===midwest?'Territorial union':'Geographic union';
    const source=c.website&&/^https?:\/\//.test(c.website)?link(c.website,id===arp?'USA Club Rugby recap ↗':id===nationals||regional.includes(c)?'Series overview ↗':qualifiers[id]?'Official competition ↗':'Union website ↗'):'';
    const title=[c.region,type].filter(Boolean).join(' · ');
    // Keep static club links available before the data feed loads and without JavaScript.
    const archive=fallback.match(/<details>[\s\S]*?<\/details>/)?.[0]||'';
    const html=`<main class="wrap" id="usaCompetition">
      <div class="usa-top"><a href="../club-competitions.html#usa-xvs">← USA men’s XVs</a>${source}</div>
      <section class="competition-hero" data-wcr-seo="true">
        <div class="eyebrow">${esc(title)}</div>
        <h1 id="competitionName">${esc(c.name)}</h1>
        <p id="competitionDescription">${esc(c.description)}</p>
        <div class="usa-meta">${esc([c.union,c.format].filter(Boolean).join(' · '))}</div>
      </section>
      ${navigation(c)}${shared(id)}
      <section class="competition-map-section">
        <div class="section-head"><h2>Club grounds</h2>
          <div class="usa-controls">
            <label>Season<select id="competitionSeason" class="select"></select></label>
            <label>Division<select id="competitionDivision" class="select"></select></label>
            <label>Find a club<input type="search" id="competitionSearch" class="input" placeholder="Club, town or ground"></label>
          </div>
        </div>
        <div id="competitionMap" class="competition-map wcr-interactive-map" aria-label="Map of recorded club grounds"><p class="empty">Loading club grounds…</p></div>
        <p class="small" id="competitionMapNote" role="status"></p>
        <div class="small" id="competitionMapMissing"></div>
      </section>
      <section class="section"><div class="section-head"><div><h2>Participating teams</h2><p id="seasonNote" class="small" role="status"></p></div></div>
        <div class="table-wrap"><table><thead><tr><th>Global rank</th><th>Club</th><th>Division</th><th>${id===midwest?'Home / local union':'Union'}</th><th>WCR rating</th></tr></thead>
        <tbody id="leagueRows" data-competition="${esc(id)}"><tr><td colspan="5" class="empty">Loading teams…</td></tr></tbody></table></div>
      </section>
      <section class="competition-history"><h2>Competition history</h2><div id="competitionHistory" class="competition-history-list"></div>${archive}</section>
      <script src="../assets/match-store.js?v=unified-1"></script><script src="../assets/team-data.js?v=20261220-squads"></script>
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
      <script src="../assets/pro-competition-map.js?v=2"></script><script src="../assets/league.js?v=20261220-squads"></script>
    </main>`;
    const styles='<link rel="stylesheet" href="../assets/levels.css?v=20261214-map"><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin=""><link rel="stylesheet" href="../assets/usa-club.css">';
    return s.replace(/<link\b[^>]*href="(?:\.\.\/assets\/(?:levels|usa-club)\.css|https:\/\/unpkg\.com\/leaflet@)[^>]*>/g,'')
      .replace(/<\/head>/,styles+'</head>').replace(/<main\b[\s\S]*?<\/main>/,()=>html);
  }
  return {ids,profile,directory};
}
module.exports={usaClub};
