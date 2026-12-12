/* Isolated professional feed. Provisional Elo uses repository-supplied sourced results. */
(function(root){

 // Compact lossless match tables: shared columns, optional repeated-string dictionaries, one row per match.
 function unpackTable(t){
  if(Array.isArray(t))return t;
  if(!t||!Array.isArray(t.columns)||!Array.isArray(t.rows)||new Set(t.columns).size!==t.columns.length)throw Error('Invalid match table');
  const n=new Set((t.null_cells||[]).map(x=>x.join(':'))),d=t.dictionaries||{};
  return t.rows.map((r,i)=>{if(!Array.isArray(r)||r.length>t.columns.length)throw Error('Invalid match row');return Object.fromEntries(t.columns.flatMap((k,j)=>{const v=r[j];if(v==null)return n.has(i+':'+j)?[[k,null]]:[];if(d[k]&&(!Number.isInteger(v)||v<0||v>=d[k].length))throw Error('Invalid dictionary index');return [[k,d[k]?d[k][v]:v]];}));});
 }
 function unpackArchive(a){if(Array.isArray(a.matches))return a;const {match_table,...rest}=a;return {...rest,matches:unpackTable(match_table)};}
 function packTable(matches){
  const columns=[...new Set(matches.flatMap(Object.keys))],dictionaries={},null_cells=[],indexes=new Map();
  const readable=new Set(['match_id','home_team_id','away_team_id','date_utc','season','competition_id','home_score','away_score','source_round','stage','attendance']);
  for(const k of columns){if(readable.has(k))continue;const vals=matches.filter(m=>Object.hasOwn(m,k)&&m[k]!=null).map(m=>m[k]);if(!vals.length||!vals.every(v=>typeof v==='string'))continue;const uniq=[...new Set(vals)],map=new Map(uniq.map((v,i)=>[v,i]));if(JSON.stringify(uniq).length+JSON.stringify(vals.map(v=>map.get(v))).length+20<JSON.stringify(vals).length*.85){dictionaries[k]=uniq;indexes.set(k,map);}}
  const rows=matches.map((m,i)=>{const row=columns.map((k,j)=>{if(!Object.hasOwn(m,k))return null;if(m[k]===null){null_cells.push([i,j]);return null;}return indexes.has(k)?indexes.get(k).get(m[k]):m[k];});while(row.length&&row.at(-1)===null)row.pop();return row;});
  return {columns,dictionaries,rows,...(null_cells.length?{null_cells}:{})};
 }
 function packArchive(a){const {matches,...rest}=unpackArchive(a);return {...rest,match_table:packTable(matches)};}
 function summarize(data){
  const coverage={},membership={};
  for(const m of data.matches){const id=family(m.competition_id),s=season(m),c=coverage[id]||(coverage[id]={matches:0,seasons:{},teams:[]}),ss=c.seasons[s]||(c.seasons[s]={matches:0,teams:[]});c.matches++;ss.matches++;
   for(const t of [m.home_team_id,m.away_team_id]){if(!c.teams.includes(t))c.teams.push(t);if(!ss.teams.includes(t))ss.teams.push(t);if(!membership[t])membership[t]=[];if(!membership[t].includes(id))membership[t].push(id);}
  }
  return {schema_version:1,ranking_status:data.ranking_status,ranking_method:data.ranking_method,competitions:data.competitions,teams:data.teams.map(({history,rank_history,...t})=>t),coverage,membership,match_count:data.matches.length};
 }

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
 function mergeArchive(base,archive){
 base=unpackArchive(base);archive=unpackArchive(archive);
 if(!archive||archive.schema_version!==1||!['teams','matches','competitions'].every(k=>Array.isArray(archive[k])))throw Error('Invalid professional history schema');
 const competitions=new Map(base.competitions.map(c=>[c.competition_id,c]));
 const seen=new Set();for(const c of archive.competitions){if(!c.competition_id||seen.has(c.competition_id))throw Error('Duplicate history competition');seen.add(c.competition_id);competitions.set(c.competition_id,{...competitions.get(c.competition_id),...c});}
 return validate({...base,competitions:[...competitions.values()],teams:[...base.teams,...archive.teams],matches:[...base.matches,...archive.matches].sort((a,b)=>b.date_utc.localeCompare(a.date_utc)||a.match_id.localeCompare(b.match_id))});
 }

 // WCR professional adapter: constants mirrored from rugby_rankings.py.
 // WCR Pro LSI: Tier 1 = +30 Elo, Tier 2 = +15 Elo; unassigned competitions = 0.
 const C={"ELO_CENTER":1500,"HGA":50,"K_REGULAR":20,"K_PLAYOFF":30,"K_FINAL":35,"CHAMPIONSHIP_WIN_BONUS":20,"MARGIN_CAP":1.8,"SD_FLOOR":60,"SIGMA_GLOBAL":150,"BLEND_WEIGHT":0.7};
 const family=id=>/^super-rugby(?:-|$)/.test(id)?'super-rugby-pacific':id;
 const leagueStrength=Object.freeze({'top-14':30,'prem-rugby':30,'super-rugby-pacific':30,'united-rugby-championship':30,'japan-league-one-d1':15});
 const lsi=id=>leagueStrength[family(id)]??0;
 const season=m=>String(m.season||m.date_utc.slice(0,4));
 const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
 const order=(a,b)=>a.date_utc.localeCompare(b.date_utc)||a.match_id.localeCompare(b.match_id);
 function calculate(data){
  const pools=new Map(),history=new Map(),snapshots=new Map(),records=new Map();
  const eligible=new Set(data.teams.filter(t=>t.status!=='historical').map(t=>t.team_id));
  for(const m of [...data.matches].sort(order)){
   const id=family(m.competition_id),s=season(m);
   if(!pools.has(id))pools.set(id,new Map());
   const p=pools.get(id);if(!p.has(s))p.set(s,[]);p.get(s).push(m);
   for(const [tid,a,b] of [[m.home_team_id,m.home_score,m.away_score],[m.away_team_id,m.away_score,m.home_score]]){
    if(!records.has(tid))records.set(tid,new Map());const r=records.get(tid);
    if(!r.has(s))r.set(s,[]);r.get(s).push(a>b?'W':a<b?'L':'D');
   }
  }
  const current=[];
  function standardized(ratings,id){
   const vals=[...ratings.values()],avg=mean(vals),sd=Math.max(C.SD_FLOOR,vals.length>1?Math.sqrt(vals.reduce((s,v)=>s+(v-avg)**2,0)/(vals.length-1)):0);
   return [...ratings].map(([team_id,elo])=>({team_id,elo,competition_id:id,global_rating:C.ELO_CENTER+lsi(id)+(elo-avg)/sd*C.SIGMA_GLOBAL}));
  }
  for(const [id,seasons] of pools){
   let prev=null;
   for(const s of [...seasons.keys()].sort()){
    const ms=seasons.get(s),ids=new Set(ms.flatMap(m=>[m.home_team_id,m.away_team_id])),avg=prev?mean([...prev.values()]):C.ELO_CENTER;
    const r=new Map([...ids].map(t=>[t,prev?C.BLEND_WEIGHT*(prev.get(t)??avg)+(1-C.BLEND_WEIGHT)*avg:C.ELO_CENTER]));
    for(const m of ms){
     const h=m.home_team_id,a=m.away_team_id,rh=r.get(h),ra=r.get(a),diff=m.home_score-m.away_score;
     const e=1/(1+10**(-(rh+(m.neutral_venue===true?0:C.HGA)-ra)/400));
     const result=diff>0?1:diff<0?0:.5,final=m.is_grand_final===true,k=final?C.K_FINAL:m.stage==='playoff'?C.K_PLAYOFF:C.K_REGULAR;
     const delta=k*Math.min(Math.log(Math.abs(diff)+1),C.MARGIN_CAP)*(result-e);
     r.set(h,rh+delta+(final&&diff>0?C.CHAMPIONSHIP_WIN_BONUS:0));r.set(a,ra-delta+(final&&diff<0?C.CHAMPIONSHIP_WIN_BONUS:0));
     for(const t of [h,a]){if(!history.has(t))history.set(t,[]);history.get(t).push({date:m.date_utc,elo:r.get(t),competition_id:id});}
    }
    const year=Number(ms.at(-1).date_utc.slice(0,4));if(!snapshots.has(year))snapshots.set(year,new Map());snapshots.get(year).set(id,standardized(r,id));
    prev=r;
   }
   if(prev)current.push(...standardized(prev,id));
  }
  function uniqueRank(rows){
   const best=new Map();for(const r of rows)if(!best.has(r.team_id)||best.get(r.team_id).global_rating<r.global_rating)best.set(r.team_id,r);
   return [...best.values()].sort((a,b)=>b.global_rating-a.global_rating||a.team_id.localeCompare(b.team_id)).map((r,i)=>({...r,rank:i+1}));
  }
  const ranks=new Map(uniqueRank(current.filter(r=>eligible.has(r.team_id))).map(r=>[r.team_id,r]));
  const rankHistory=new Map();
  for(const [year,groups] of [...snapshots].sort((a,b)=>a[0]-b[0])){
   for(const r of uniqueRank([...groups.values()].flat())){if(!rankHistory.has(r.team_id))rankHistory.set(r.team_id,[]);rankHistory.get(r.team_id).push({year,rank:r.rank});}
  }
  return {...data,ranking_status:'published',ranking_method:'provisional: tiered competition offsets; supplied results',teams:data.teams.map(t=>{
   const r=ranks.get(t.team_id),rec=records.get(t.team_id),seq=rec?rec.get([...rec.keys()].sort().at(-1)):[],count=x=>seq.filter(v=>v===x).length;
   // Profile chart follows the primary domestic competition, not mixed Elo pools.
   const hist=(history.get(t.team_id)||[]).filter(h=>h.competition_id===family(t.competition_id)).sort((a,b)=>a.date.localeCompare(b.date));
   return {...t,rank:r?.rank??null,global_rating:r?.global_rating??null,played:seq.length,won:count('W'),drawn:count('D'),lost:count('L'),form:seq.slice(-5).join(''),history:hist,rank_history:rankHistory.get(t.team_id)||[]};
  })};
 }

 // Authoritative professional team metadata. Match archives retain IDs and source provenance.
 function parseCsv(text){
  const rows=[];let row=[],cell='',quoted=false;
  for(let i=0;i<text.length;i++){
   const c=text[i];
   if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}
   else if(c==='"'&&cell==='')quoted=true;
   else if(c===','){row.push(cell);cell='';}
   else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell='';}
   else cell+=c;
  }
  if(quoted)throw Error('Unclosed quote in professional metadata');
  if(cell||row.length){row.push(cell);rows.push(row);}
  const headers=(rows.shift()||[]).map(h=>h.trim().replace(/^\uFEFF/,''));

  if(new Set(headers).size!==headers.length)throw Error('Duplicate professional metadata columns');
  return {headers,rows:rows.filter(r=>r.some(v=>v.trim())).map(r=>{
   if(r.length!==headers.length)throw Error('Invalid professional metadata row');
   return Object.fromEntries(headers.map((h,i)=>[h,r[i].trim()]));
  })};
 }
 function parseMetadata(text){
  const {headers,rows}=parseCsv(text);
  for(const k of ['team_id','team_name','competition_id','status'])if(!headers.includes(k))throw Error('Missing professional metadata column: '+k);
  const seen=new Set();
  return rows.map(t=>{
   if(!t.team_id||!t.team_name||!t.competition_id||!['recorded','active','historical'].includes(t.status)||seen.has(t.team_id))throw Error('Invalid or duplicate professional metadata team: '+t.team_id);
   seen.add(t.team_id);
   // Only metadata fields may flow into computed rankings.
   const {team_name,...rest}=t;
   return {...Object.fromEntries(["team_id","competition_id","logo","city","state","country","stadium","website","instagram","facebook","x","youtube","street_address","suburb","postcode","latitude","longitude","location_source","location_verified","geographic_union","local_area_union","regional_pro_team","club_type","governing_body","institution","nickname","parent_team_id","team_role","primary_color","text_color","status","venue_source"].map(k=>[k,rest[k]||''])),name:team_name,rank:null};
  });
 }
 function applyMetadata(data,text){
  const meta=parseMetadata(text),byId=new Map(meta.map(t=>[t.team_id,t]));
  const archiveIds=new Set(data.teams.map(t=>t.team_id));
  for(const id of archiveIds)if(!byId.has(id))throw Error('Missing professional metadata for '+id);
  return validate({...data,teams:meta});
 }
 function applyCompetitionMetadata(data,text){
  const {headers,rows}=parseCsv(text);
  for(const k of ['competition_id','name','region','status','logo'])if(!headers.includes(k))throw Error('Missing competition metadata column: '+k);
  const known=new Set(data.competitions.map(c=>c.competition_id)),byId=new Map();
  for(const c of rows){
   if(!known.has(c.competition_id)||byId.has(c.competition_id))throw Error('Unknown or duplicate competition metadata: '+c.competition_id);
   byId.set(c.competition_id,c);
  }
  // Presentation metadata only; archive coverage status remains authoritative.
  return {...data,competitions:data.competitions.map(c=>{const m=byId.get(c.competition_id);return m?{...c,name:c.competition_id==='super-rugby-pacific'?c.name:(m.name||c.name),region:c.competition_id==='super-rugby-pacific'?c.region:(m.region||c.region),logo:m.logo}:c;})};
 }
 let fullPromise,summaryPromise;
 async function loadFull(){
 const [r,a,f,m,c,l]=await Promise.all([fetch('data/pro.json',{cache:'no-cache'}),fetch('data/pro-history.json',{cache:'no-cache'}),fetch('data/pro-history-france.json',{cache:'no-cache'}),fetch('pro_teams_meta.csv',{cache:'no-cache'}),fetch('pro_competitions_meta.csv',{cache:'no-cache'}),fetch('data/pro-history-mlr.json',{cache:'no-cache'})]);
 if(!r.ok||!a.ok||!f.ok||!m.ok||!l.ok)throw Error('Professional data unavailable');
 const data=applyMetadata(mergeArchive(mergeArchive(mergeArchive(await r.json(),await a.json()),await f.json()),await l.json()),await m.text());
 let decorated=data;
 if(c.ok){try{decorated=applyCompetitionMetadata(data,await c.text());}catch(e){console.warn('Competition metadata ignored:',e.message);}}
 return validate(calculate(decorated));
 }
 function load(){return fullPromise||(fullPromise=loadFull().catch(e=>{fullPromise=null;throw e;}));}
 function loadSummary(){return summaryPromise||(summaryPromise=fetch('data/pro-summary.json',{cache:'no-cache'}).then(async r=>{if(!r.ok)throw Error('Summary unavailable');const d=await r.json();if(d.schema_version!==1||!Array.isArray(d.teams)||!Array.isArray(d.competitions)||!d.coverage||!d.membership||!Number.isInteger(d.match_count))throw Error('Invalid professional summary');return d;}).catch(async()=>summarize(await load())));}
 root.WCRPro={validate,rating,ranked,load,loadSummary,mergeArchive,calculate,lsi,parseMetadata,applyMetadata,applyCompetitionMetadata,packTable,unpackTable,packArchive,unpackArchive,summarize};
})(typeof window==='undefined'?globalThis:window);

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
