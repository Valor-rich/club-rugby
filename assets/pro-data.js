/* Isolated professional feed. No unverified or placeholder scores enter rankings. */
(function(root){
 function validate(data){
  if(!data||data.schema_version!==1||!['pre-launch','published'].includes(data.ranking_status)||!['teams','matches','competitions'].every(k=>Array.isArray(data[k])))throw Error('Invalid professional data schema');
  const unique=(rows,key)=>{const ids=new Set();for(const row of rows){if(typeof row[key]!=='string'||!row[key].trim()||ids.has(row[key]))throw Error('Invalid or duplicate '+key);ids.add(row[key]);}return ids;};
  const comps=unique(data.competitions,'competition_id'),teams=unique(data.teams,'team_id');unique(data.matches,'match_id');
  for(const t of data.teams){if(!t.name||!comps.has(t.competition_id))throw Error('Invalid professional team');}
  for(const m of data.matches){if(!teams.has(m.home_team_id)||!teams.has(m.away_team_id)||m.home_team_id===m.away_team_id||!comps.has(m.competition_id)||!Number.isInteger(m.home_score)||!Number.isInteger(m.away_score)||m.home_score<0||m.away_score<0||!m.source_url||!/^\d{4}-\d{2}-\d{2}$/.test(m.date_utc))throw Error('Invalid professional result');}
  const played=new Set(data.matches.flatMap(m=>[m.home_team_id,m.away_team_id])),ranks=new Set();
  for(const t of data.teams){if(t.rank!=null){if(data.ranking_status!=='published'||!played.has(t.team_id)||!Number.isInteger(t.rank)||t.rank<1||ranks.has(t.rank)||typeof t.global_rating!=='number'||!Number.isFinite(t.global_rating))throw Error('Invalid professional rank');ranks.add(t.rank);}}
  return data;
 }
 const rating=elo=>100/(1+10**((1500-elo)/400));
 const ranked=data=>data.teams.filter(t=>t.rank!=null).sort((a,b)=>a.rank-b.rank);
 async function load(){const r=await fetch('data/pro.json',{cache:'no-store'});if(!r.ok)throw Error('Professional data unavailable');return validate(await r.json());}
 root.WCRPro={validate,rating,ranked,load};
})(typeof window==='undefined'?globalThis:window);