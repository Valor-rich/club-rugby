function cleanMemberships(rows){const confirmed=new Set(rows.filter(m=>m.competition_id!=="usa-collegiate-pending").map(m=>JSON.stringify([String(m.season),String(m.team_id).trim().toLowerCase()])));return rows.filter(m=>m.competition_id!=="usa-collegiate-pending"||!confirmed.has(JSON.stringify([String(m.season),String(m.team_id).trim().toLowerCase()])));}
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function parseCSV(text) {
    const rows=[]; let row=[], cell='', quoted=false;
    for(let i=0;i<text.length;i++) { const c=text[i];
      if(quoted) { if(c==='"' && text[i+1]==='"'){cell+='"';i++;} else if(c==='"') quoted=false; else cell+=c; }
      else if(c==='"') quoted=true; else if(c===','){row.push(cell);cell='';}
      else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';} else if(c!=='\r') cell+=c;
    }
    if(cell.length || row.length){row.push(cell);rows.push(row);}
    if(!rows.length) return [];
    const headers=rows.shift().map(h=>h.trim().replace(/^\uFEFF/,''));
    return rows.filter(r=>r.some(v=>String(v||'').trim()!=='')).map(r=>Object.fromEntries(headers.map((h,i)=>[h,String(r[i]??'').trim()])));
  }
  // Fixed public performance scale: 100 is a theoretical ceiling, not awarded to #1.
  const wcrRating = elo => {
    const value = Number(elo);
    return Number.isFinite(value) ? 100 / (1 + Math.pow(10, (1500 - value) / 400)) : null;
  };
  const aliases = {'canberra kookaburras':'canberra_vikings_prem','canberra_kookaburras_prem':'canberra_vikings_prem','two blues_prem':'two_blues_prem','ardmoremarist_prem':'ardmore_marist_prem','queanbeyan_prem':'queanbeyan_prem','grand_valley_state_dev_uni':'grand_valley_state_uni'};
  const key = id => { const k=String(id ?? '').trim().toLowerCase(); return aliases[k] || k; };
  // Public lineage only: preserve original competition IDs, match facts and rating pools.
  const competitionAliases = {'ncr-xvs-nationals-d1aa':'ncr-xvs-nationals-d1','ncr-xvs-nationals-d2':'ncr-xvs-nationals-d1','ncr-xvs-nationals-d3':'ncr-xvs-nationals-d1','craa-d1aa-national-championship':'craa-d1a-national-championship','craa-d1aa-independent':'craa-d1a-independent','craa-florida-d2':'craa-d1aa-florida','craa-california-d1aa':'craa-d1a-california','craa-d1a-big-ten':'ncr-big-ten-d1','craa-d1a-mid-south':'craa-d1a-midwest','ncr-great-midwest-d3':'ncr-great-midwest-d2'};
  const competitionKey = id => competitionAliases[id] || id;
  const archiveCompetitionIds = new Set(['craa-d1a-pac','usa-collegiate-pending','usa-michigan-historical-xvs','club-international-exhibitions']);
  const sourceLeagueIds = {"Dewar Shield":"dewar-shield","Rugby-Bundesliga":"rugby-bundesliga","RugbySA Premier Grade":"rugbysa-premier-grade","SA Premier":"rugbysa-premier-grade","RugbyWA Premier Grade":"rugbywa-premier-grade","Fortescue Premier Grade":"rugbywa-premier-grade","West Australian Rugby Union First Grade":"rugbywa-premier-grade","Skipper Cup":"fiji-skipper-cup","NCR XVs National Championship":"ncr-xvs-nationals-d1","NCR XVs National Championship D1AA":"ncr-xvs-nationals-d1aa","NCR XVs National Championship D2":"ncr-xvs-nationals-d2","NCR XVs National Championship D3":"ncr-xvs-nationals-d3","Midwest D1A":"craa-d1a-midwest","Rugby East D1A":"craa-d1a-rugby-east","Northern California D1AA":"craa-d1aa-northern-california","Southwest D1AA":"craa-d1aa-southwest","Northwest D1AA":"craa-d1aa-northwest","Heart of America D1AA":"craa-d1aa-heart-of-america","Gateway Rugby D2":"ncr-gateway-d2","Allegheny Rugby Union D2":"ncr-allegheny-d2","Allegheny Rugby Union D3":"ncr-allegheny-d2","Allegheny Rugby Union D4":"ncr-allegheny-d2","Red River D1A":"craa-d1a-red-river","Mid-Atlantic Conference Men's D1":"usa-club-mid-atlantic-d1","Atlantic North Men's D1":"usa-club-atlantic-north-d1","CRAA D1A National Championship":"craa-d1a-national-championship","CRAA D1AA National Championship":"craa-d1aa-national-championship",'Varsity Cup':'usa-varsity-cup','CRAA D1A Red River':'craa-d1a-red-river','Independent D1A':'craa-d1a-independent','Independent D1AA':'craa-d1aa-independent','CRAA D1A Independent':'craa-d1a-independent','CRAA D1AA Independent':'craa-d1aa-independent',"WRFU Swindale Shield":"wrfu-swindale-shield","Wellington Club Rugby":"wrfu-swindale-shield",'Florida D1AA':'craa-d1aa-florida','Florida D2':'craa-florida-d2','CRAA D1AA Florida':'craa-d1aa-florida','CRAA Florida D2':'craa-florida-d2','CRAA National Championship XVs D1A':'craa-d1a-national-championship','CRAA National Championship XVs D1AA':'craa-d1aa-national-championship','California D1A':'craa-d1a-california','California D1AA':'craa-california-d1aa','CRAA D1A California':'craa-d1a-california','CRAA D1AA California':'craa-california-d1aa',"ACT John I Dent Cup":"act-john-i-dent-cup","ACT John I Dent Cup D2":"act-john-i-dent-cup","ACT John I Dent Cup D3":"act-john-i-dent-cup","ACT Club Rugby":"act-john-i-dent-cup","ACT Club Rugby D2":"act-john-i-dent-cup","ACT Club Rugby D3":"act-john-i-dent-cup","QPR Hospital Cup":"qpr-hospital-cup","QPR Hospital Cup D2":"qpr-hospital-cup","QPR Hospital Cup D3":"qpr-hospital-cup","Queensland Hospital Cup":"qpr-hospital-cup","Queensland Hospital Cup D2":"qpr-hospital-cup","Queensland Hospital Cup D3":"qpr-hospital-cup","Queensland Club Rugby":"qpr-hospital-cup","Queensland Club Rugby D2":"qpr-hospital-cup","Queensland Club Rugby D3":"qpr-hospital-cup","SRU Shute Shield":"sru-shute-shield","SRU Shute Shield D2":"sru-shute-shield","SRU Shute Shield D3":"sru-shute-shield","Sydney Premiership Shute Shield":"sru-shute-shield","Sydney Rugby Premiership - Shute Shield":"sru-shute-shield","Sydney Shute Shield":"sru-shute-shield","Sydney Shute Shield D2":"sru-shute-shield","Sydney Shute Shield D3":"sru-shute-shield","Sydney Club Rugby":"sru-shute-shield","Sydney Club Rugby D2":"sru-shute-shield","Sydney Club Rugby D3":"sru-shute-shield",'CRAA D1A Big Ten':'craa-d1a-big-ten','NCR Big Ten Men\'s Rugby':'ncr-big-ten-d1',"North Harbour Club Rugby D3":"nhrfu-kennards-hire-premier-1","North Harbour Club Rugby D2":"nhrfu-kennards-hire-premier-1","Otago Club Rugby D3":"orfu-speight-s-championship-shield","Otago Club Rugby D2":"orfu-speight-s-championship-shield","Canterbury Metro Club Rugby D3":"crfu-bascik-transport-cup","Canterbury Metro Club Rugby D2":"crfu-bascik-transport-cup","Counties Manukau Club Rugby D3":"cmrfu-mcnamara-cup","Counties Manukau Club Rugby D2":"cmrfu-mcnamara-cup","Auckland Club Rugby D3":"auckland-club-rugby","Auckland Club Rugby D2":"auckland-club-rugby","ARU Gallaher Shield":"aru-gallaher-shield","Auckland Club Rugby":"auckland-club-rugby","ARU Gallaher Shield D2":"auckland-club-rugby","ARU Gallaher Shield D3":"auckland-club-rugby","CMRFU McNamara Cup":"cmrfu-mcnamara-cup","Counties Manukau Club Rugby":"cmrfu-mcnamara-cup","CMRFU McNamara Cup D2":"cmrfu-mcnamara-cup","CMRFU McNamara Cup D3":"cmrfu-mcnamara-cup","CRFU Bascik Transport Cup":"crfu-bascik-transport-cup","Canterbury Metro Club Rugby":"crfu-bascik-transport-cup","CRFU Bascik Transport Cup D2":"crfu-bascik-transport-cup","CRFU Bascik Transport Cup D3":"crfu-bascik-transport-cup","ORFU Speight's Championship Shield":"orfu-speight-s-championship-shield","Otago Club Rugby":"orfu-speight-s-championship-shield","ORFU Speight's Championship Shield D2":"orfu-speight-s-championship-shield","ORFU Speight's Championship Shield D3":"orfu-speight-s-championship-shield","NHRFU Kennards Hire Premier 1":"nhrfu-kennards-hire-premier-1","North Harbour Club Rugby":"nhrfu-kennards-hire-premier-1","NHRFU Kennards Hire Premier 1 D2":"nhrfu-kennards-hire-premier-1","NHRFU Kennards Hire Premier 1 D3":"nhrfu-kennards-hire-premier-1","ORFU Speight’s Championship Shield":"orfu-speight-s-championship-shield","ORFU Speight’s Championship Shield D2":"orfu-speight-s-championship-shield","ORFU Speight’s Championship Shield D3":"orfu-speight-s-championship-shield",'CRAA D1A Mid-South':'craa-d1a-mid-south','CRAA D1A Midwest':'craa-d1a-midwest','CRAA D1A PAC':'craa-d1a-pac','NCR Great Midwest Collegiate Rugby Conference D2':'ncr-great-midwest-d2','NCR Great Midwest Collegiate Rugby Conference D3':'ncr-great-midwest-d3'};
  const competitionHistoryLabel = id => id==='craa-d1a-mid-south'?'Former Mid-South':id==='ncr-great-midwest-d3'?'Division III':'';
  function consolidatedMemberships(rows,keepDivisions=false){
    const out=new Map();
    for(const m of rows){
      const cid=competitionKey(m.competition_id),k=JSON.stringify([m.season,key(m.team_id),cid,!keepDivisions&&cid==='ncr-big-ten-d1'?'B1G':m.division]);
      const entry={...m,competition_id:cid,source_competition_id:m.competition_id};
      if(!out.has(k)||m.competition_id===cid)out.set(k,entry);
    }
    return [...out.values()];
  }
  function inheritTeamLogos(rows){
  const byId=new Map(rows.map(row=>[key(row.team_id),row]));
  return rows.map(row=>{
    const parent=byId.get(key(row.parent_team_id));
    return ['additional','development'].includes(row.team_role)&&parent&&key(parent.team_id)!==key(row.team_id)&&parent.rugby_category===row.rugby_category&&parent.country===row.country&&parent.logo?{...row,logo:parent.logo}:row;
  });
}
  // Profiles keep their permanent URLs. Their generated HTML identifies the ladder.
  // Keep canonical division codes intact for filtering, memberships and ratings.
  const premierDivision=(code,record)=>code==='D1'&&record?.rugby_category==='club'&&['New Zealand','Australia','Fiji'].includes(record.country);
  const divisionFilterLabel=(code,label=code)=>code==='D1'?'D1/Premier':label;
  const pageCategory=()=>window.document?.body?.dataset.wcrCategory || 'club_collegiate';
  async function load(root='', {category=pageCategory(),includeMatches=true,includeHistory=false,keepDivisions=false,includeUnratedMatches=false,includeBundesligaArchive=false,includeExhibitions=false}={}) {
    const {summary,teams:baseTeams,matches,matchCount,seasonArchives}=await window.WCRMatchStore.view(root,{category,includeMatches,includeHistory,includeUnratedMatches,includeExhibitions});
    const belongs=row=>window.WCRMatchStore.belongs(row,category);
    const metaRows=inheritTeamLogos(summary.metadata.teams.filter(belongs));
    const sourceCompetitions=summary.metadata.competitions.filter(belongs).map(c=>{
      if(c.competition_id==='sru-shute-shield'&&['Sydney Shute Shield','Sydney Rugby Premiership - Shute Shield'].includes(c.competition_name))return {...c,competition_name:'Sydney Premiership Shute Shield'};
      const parent=window.XVN.conferences.find(p=>p.children.includes(c.competition_id));
      if(!parent)return c;
      const {parent_conference_id,parent_conference_name,logo}=parent;
      return {...c,parent_conference_id,parent_conference_name,logo};
    });
    const teamIds=new Set(metaRows.map(t=>key(t.team_id)));
    const compIds=new Set(sourceCompetitions.map(c=>c.competition_id));
    const sourceMemberships=cleanMemberships(summary.metadata.memberships.filter(m=>teamIds.has(key(m.team_id))&&compIds.has(m.competition_id)));
    const competitions=sourceCompetitions.filter(c=>!competitionAliases[c.competition_id]&&!archiveCompetitionIds.has(c.competition_id)).map(c=>{
      if(c.competition_id==='ncr-xvs-nationals-d1')return {...c,competition_name:'NCR National Championship XVs',description:"Annual NCR men's collegiate national knockout championships in D1, D1AA, D2 and D3; historical archive coverage varies by division and year.",format:"Men's D1, D1AA, D2 and D3 national championships"};
      if(c.competition_id==='craa-d1a-national-championship')return {...c,competition_name:'CRAA National Championship XVs',description:"Annual men's collegiate national knockout championships in separate D1A and D1AA divisions; historical D1A archive coverage varies by year.",format:'Men’s D1A and D1AA national championships'};
      if(c.competition_id==='craa-d1a-independent')return {...c,competition_name:'Independent Rugby',description:"Men's CRAA independent collegiate XVs across D1A and D1AA.",format:"Men's Division 1A and 1AA independent university rugby"};
      if(c.competition_id==='craa-d1aa-florida')return {...c,competition_name:'Florida Rugby',description:"Men's CRAA Florida collegiate rugby across D1AA and D2.",format:"Men's Division 1AA and Division 2 university rugby"};
      if(c.competition_id==='craa-d1a-california')return {...c,competition_name:'California',description:"Men's CRAA California collegiate rugby, including D1A and D1AA. Historical divisions and rating pools retained.",format:"Men's Division 1A and 1AA university rugby",logo:'assets/competitions/California.png'};
      if(c.competition_id==='craa-d1a-midwest')return {...c,description:(c.description||'')+' Includes the former Mid-South conference archive (2021–2023); historical matches retain their original competition designation.'};
      if(c.competition_id==='ncr-great-midwest-d2')return {...c,description:"Men's Division II and III collegiate XVs; historical divisions and regional groups retained.",format:"Men's Division II and III university rugby"};
      return c;
    });
    const teamCompetitions=consolidatedMemberships(sourceMemberships,keepDivisions);
    const matchCompetitions=matches.flatMap(m=>m.competition_associations||[]).filter(a=>compIds.has(a.competition_id)).map(a=>({...a,source_competition_id:a.competition_id,competition_id:competitionKey(a.competition_id)}));
    const meta=new Map();
    for(const row of metaRows){ const k=key(row.team_id); if(!k) continue; if(meta.has(k)) throw new Error(`Duplicate team_id in teams_meta.csv: ${row.team_id}`); meta.set(k,row); }
    const competitionsById=new Map([...sourceCompetitions,...competitions].map(c=>[c.competition_id,c]));
    const homeUnions=new Map(sourceCompetitions
      .filter(c=>c.country==="USA"&&c.rugby_category==="club"&&c.governing_body==="USA Club Rugby"&&
        c.status!=="historical"&&c.union&&!c.union.includes(" / ")&&!/-(super-regional|nationals)$/.test(c.competition_id))
      .map(c=>[c.union,c.competition_id]));
    const currentSeason=Math.max(0,...teamCompetitions.map(m=>Number(m.season)||0));
    const currentMembershipByTeam=new Map();
    for(const membership of [...sourceMemberships].sort((a,b)=>Number(a.season)-Number(b.season))) {const prev=currentMembershipByTeam.get(key(membership.team_id));if(!prev||Number(membership.season)>Number(prev.season)||prev.competition_id==="usa-collegiate-pending")currentMembershipByTeam.set(key(membership.team_id),{...membership,competition_id:competitionKey(membership.competition_id)});}
    // Old generated data can briefly coexist with newer metadata during publishing.
    const canonicalBaseTeams=new Map();
    for(const base of baseTeams){const k=key(base.team_id);if(!canonicalBaseTeams.has(k)||base.team_id===k)canonicalBaseTeams.set(k,base);}
    // Archive-only Bundesliga entries have profiles but never enter the rankings dataset.
    if(includeBundesligaArchive)for(const m of metaRows)if(m.competition_id==='rugby-bundesliga'&&!canonicalBaseTeams.has(key(m.team_id))){
      canonicalBaseTeams.set(key(m.team_id),{team_id:m.team_id,name:m.team_name,slug:m.team_id,rank:null,global_rating:null,league_rating:null,played:null,won:null,drawn:null,lost:null,rugby_category:'club',history:[]});
    }
    const teams=[...canonicalBaseTeams.values()].map(base=>{
      const m=meta.get(key(base.team_id));
      if(!m) throw new Error(`No teams_meta.csv row for team_id ${base.team_id}`);
      const membership=currentMembershipByTeam.get(key(base.team_id));
      const competition=competitionsById.get(membership?.competition_id);
      const affiliations=[...new Set(teamCompetitions.filter(x=>key(x.team_id)===key(base.team_id)&&x.season===membership?.season).map(x=>competitionsById.get(x.competition_id)?.competition_name).filter(Boolean))];
      const usaClub=m.country==="USA"&&m.rugby_category==="club";
      const home=usaClub?meta.get(key(m.parent_team_id))||m:m;
      return {...base, status:m.status||base.status||"", affiliations, home_union_id:usaClub?homeUnions.get(home.geographic_union):undefined, parent_team_id:m.parent_team_id || '', team_role:m.team_role || '', wcr_rating:base.global_rating==null?null:wcrRating(base.global_rating),
        name:m.team_name || base.name, league:competition?.competition_name || m.league_id,
        competition_name:competition?.competition_name || '',
        competition_id:membership?.competition_id || '', division:premierDivision(membership?.division,competition||m)?'Premier':membership?.division==='Provincial'?'Provincial qualifiers':membership?.division ? (/^D1A|^D1-AA/i.test(membership.division) ? membership.division : `Division ${String(membership.division).replace(/^D/i,'')}`) : '', division_code:membership?.division || '',
        club_type:m.club_type || competition?.club_type || "Traditional", governing_body:membership?.governing_body || competition?.governing_body || m.governing_body || "", institution:m.institution || "", nickname:m.nickname || "", conference:membership?.conference || competition?.conference || "", geographic_union:home.geographic_union || (usaClub?'':competition?.union) || '', local_area_union:m.local_area_union || home.local_area_union || '', regional_pro_team:m.regional_pro_team || '',
        logo:m.logo, city:m.city, state:m.state, country:m.country, stadium:m.stadium,
        primary_color:m.primary_color||'', secondary_color:m.secondary_color||'', text_color:m.text_color||'',
        founded_date:m.founded_date||'', founded_source:m.founded_source||'', founded_note:m.founded_note||'',
        story_title:m.story_title||'', story_text:m.story_text||'', story_sources:m.story_sources||'',
        street_address:m.street_address, suburb:m.suburb, postcode:m.postcode, latitude:m.latitude, longitude:m.longitude, location_source:m.location_source, location_verified:m.location_verified, campus_latitude:m.campus_latitude, campus_longitude:m.campus_longitude, campus_location_source:m.campus_location_source,
        website:m.website, instagram:m.instagram, facebook:m.facebook, x:m.x, youtube:m.youtube,
        team_id:key(base.team_id), slug:base.team_id==='grand_valley_state_dev_uni'?'grand-valley-state':base.slug
      };
    });
    const byId=new Map(teams.map(t=>[key(t.team_id),t]));
    const metaById=new Map(metaRows.map(row=>[key(row.team_id),row]));
    // An institution may also have a separately rated senior side. Keep its
    // cross-link without including the other programme in this ladder.
    const profileReference=id=>{
      const t=summary.teams.find(row=>row.team_id===id);
      const m=summary.metadata.teams.find(row=>row.team_id===id);
      return t&&m?{name:m.team_name,slug:t.slug,institution:m.institution}:null;
    };
    return {category,profileReference,teams,byId,metaById,matches,matchCount,seasonArchives,metaRows,competitions,sourceCompetitions,competitionsById,teamCompetitions,matchCompetitions,currentSeason,currentMembershipByTeam};
  }
  function teamName(data,id){ return data.byId.get(key(id))?.name || data.metaById.get(key(id))?.team_name || String(id||'Unknown club'); }
  function matchesForTeam(data, teamId){
    return data.matches.filter(m=>key(m.home_team_id)===key(teamId)||key(m.away_team_id)===key(teamId))
      .slice().sort((a,b)=>String(b.date_utc||b.date_source||'').localeCompare(String(a.date_utc||a.date_source||''))).map(m=>{
        const isHome=key(m.home_team_id)===key(teamId), opponentId=isHome?m.away_team_id:m.home_team_id;
        const own=Number(isHome?m.home_score:m.away_score), opp=Number(isHome?m.away_score:m.home_score);
        return {season:m.season, match_type:m.match_type || "", date:m.date_precision==="year"?String(m.season):m.date_precision==="month"?m.date_source:m.date_utc, exhibition:m.stage==='exhibition', rating_eligible:m.rating_eligible, match_label:m.stage==='exhibition'?'International exhibition'+(m.rating_eligible===false?' · Unrated':'')+(m.source_status?' · '+m.source_status:''):'', opponent:teamName(data,opponentId), opponent_slug:data.byId.get(key(opponentId))?.slug, opponent_logo:data.byId.get(key(opponentId))?.logo||data.metaById.get(key(opponentId))?.logo||'', score:`${own}–${opp}`, result:own===opp?'D':own>opp?'W':'L'};
      });
  }
  function currentTeamsForCompetition(data,competitionId){return data.teams.filter(t=>t.status!=="historical"&&data.teamCompetitions.some(m=>key(m.team_id)===key(t.team_id)&&m.competition_id===competitionId&&m.season===data.currentMembershipByTeam.get(key(t.team_id))?.season)).sort((a,b)=>Number(b.league_rating)-Number(a.league_rating));}
  function membershipsForCompetition(data,competitionId){return data.teamCompetitions.filter(m=>m.competition_id===competitionId).map(m=>({...m,team_name:data.metaById.get(key(m.team_id))?.team_name || m.team_id}));}
function clubGroups(teams){
 const byId=new Map(teams.map(t=>[key(t.team_id),t])), groups=new Map();
 for(const t of teams){
  const id=key(t.team_id),parent=byId.get(key(t.parent_team_id));
  const anchor=t.team_role==="additional"&&parent&&parent.rugby_category===t.rugby_category&&parent.team_role==="flagship"&&key(parent.parent_team_id)===key(parent.team_id)&&parent.country===t.country?parent:t;
  const groupId=key(anchor.team_id);
  if(!groups.has(groupId))groups.set(groupId,{club:anchor,teams:[]});
  groups.get(groupId).teams.push(t);
 }
 return [...groups.values()].map(g=>({...g,teams:g.teams.slice().sort((a,b)=>Number(b===g.club)-Number(a===g.club)||String(a.name).localeCompare(String(b.name),"en",{numeric:true}))})).sort((a,b)=>String(a.club.name).localeCompare(String(b.club.name),"en",{numeric:true}));
}
function clubProfilePath(group,team=group.club){
 return encodeURIComponent(group.club.slug)+".html"+(key(team.team_id)===key(group.club.team_id)?"":"?team="+encodeURIComponent(team.team_id));
}
function clubProfileSelection(teams,slug,requestedId){
 const base=teams.find(t=>t.slug===slug);
 if(!base)return null;
 const group=clubGroups(teams).find(g=>g.teams.includes(base));
 const selected=group.teams.find(t=>key(t.team_id)===key(requestedId))||base;
 return {group,selected,path:clubProfilePath(group,selected),redirect:base!==group.club};
}
  // Northern ARP fixtures remain single Empire records in the rating history.
  // Both the compact league feed and the full loader use this same selection.
  const arpEmpireIds=new Set(["USA-RX-074176e346b78b0e2","USA-RX-a6beef5e2b56cc8ce","USA-RX-86e39419c72ac9d03","USA-RX-0936aff05902b44ce","USA-RX-bd9a0b1a3befaf47d","USA-RX-3f6945042063b109c","USA-RX-00b201f710a278454","USA-RX-c3892178f702d6744","USA-RX-54aa6daf764ec36bf","USA-RX-dd5f8ac26b0b2311d","USA-RX-51b4bc9a9d876932f","USA-RX-982712b4e094c6418"]);
  const sharedArpMatch=m=>m.competition_id==='usa-club-empire'&&arpEmpireIds.has(m.match_id);
  window.XVN={sharedArpMatch,premierDivision,divisionFilterLabel,inheritTeamLogos,clubGroups,clubProfilePath,clubProfileSelection,load,teamName,matchesForTeam,currentTeamsForCompetition,membershipsForCompetition,escape:esc,key,wcrRating,competitionKey,sourceLeagueIds,competitionHistoryLabel};
})();

/* Display-only logo thumbnails. Original metadata paths remain authoritative. */
(function(root){
 if(root.WCRLogo)return;
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function thumbnail(src){
  const path=String(src||'').trim(),match=path.match(/^((?:\.\.\/)*(?:\.\/)?|\/)assets\/logos\/(.+\.png)$/i);
  return match?match[1]+'assets/logo-thumbnails/'+match[2]+'.webp':path;
 }
 function attrs(src){
  const path=String(src||'').trim(),small=thumbnail(path);
  return 'src="'+escape(small)+'"'+(small!==path?' data-original="'+escape(path)+'"':'')+' loading="lazy" decoding="async"';
 }
 root.WCRLogo={thumbnail,attrs};
})(typeof window==='undefined'?globalThis:window);

/* Presentation only. Never use a parent as a competitionKey or rating pool. */
window.XVN.conferences=[{
 parent_conference_id:'northwest-collegiate-rugby',
 parent_conference_name:'Northwest Collegiate Rugby',
 acronym:'NCRC',
 logo:'assets/competitions/Northwest Collegiate Rugby.png',
 children:['craa-d1aa-northwest','ncr-northwest'],
 pathways:{'CRAA D1AA':'craa-d1a-national-championship','NCR D3':'ncr-xvs-nationals-d1'}
}];
