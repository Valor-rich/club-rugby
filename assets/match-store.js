/* WCR: lossless columnar match storage, independent of rugby category. */
(function(root){
 'use strict';
 const own=(o,k)=>Object.hasOwn(o,k);
 function formatResultDate(value){
  const raw=String(value??'').trim();
  const iso=/^(\d{4})-(\d{2})-(\d{2})$/.exec(raw), legacy=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw);
  const monthOnly=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(raw);
  if(monthOnly)return ['January','February','March','April','May','June','July','August','September','October','November','December'][Number(monthOnly[2])-1]+' '+monthOnly[1]+' (day unconfirmed)';
  if(!iso&&!legacy)return raw;
  const [year,month,day]=iso?iso.slice(1):[legacy[3],legacy[2],legacy[1]];
  const date=new Date(year+'-'+month+'-'+day+'T00:00:00Z');
  if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==year+'-'+month+'-'+day)return raw;
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  return Number(day)+' '+months[Number(month)-1]+' '+year;
 }
 function pack(records){
  if(!Array.isArray(records))throw Error('Expected match records');
  const keys=[...new Set(records.flatMap(Object.keys))],columns={};
  for(const key of keys){
   const present=[],values=[];
   records.forEach((r,i)=>{if(own(r,key)){present.push(i);values.push(r[key]);}});
   let dictionary, encoded=values;
   const strings=values.filter(v=>v!==null);
   if(strings.length&&strings.every(v=>typeof v==='string')){
    const unique=[...new Set(strings)],lookup=new Map(unique.map((v,i)=>[v,i]));
    const indices=values.map(v=>v===null?null:lookup.get(v));
    if(JSON.stringify(unique).length+JSON.stringify(indices).length+20<JSON.stringify(values).length){dictionary=unique;encoded=indices;}
   }
   const dense=present.length===records.length;
   const sparse={indices:present,values:encoded,...(dictionary?{dictionary}:{})};
   if(dense)columns[key]={values:encoded,...(dictionary?{dictionary}:{})};
   else columns[key]=sparse;
  }
  return {schema_version:1,format:'wcr-columnar-v1',count:records.length,columns};
 }
 function unpack(table){
  if(!table||table.schema_version!==1||table.format!=='wcr-columnar-v1'||!Number.isSafeInteger(table.count)||table.count<0||!table.columns||Array.isArray(table.columns))throw Error('Invalid WCR match database');
  const records=Array.from({length:table.count},()=>({}));
  for(const [key,col] of Object.entries(table.columns)){
   if(!col||!Array.isArray(col.values)||col.dictionary&&!Array.isArray(col.dictionary))throw Error('Invalid match column '+key);
   const ids=col.indices;
   if(ids!==undefined&&(!Array.isArray(ids)||ids.length!==col.values.length))throw Error('Invalid sparse match column '+key);
   if(ids===undefined&&col.values.length!==table.count)throw Error('Invalid dense match column '+key);
   let previous=-1;
   col.values.forEach((v,i)=>{
    const index=ids===undefined?i:ids[i];
    if(!Number.isSafeInteger(index)||index<=previous||index>=table.count)throw Error('Invalid row index '+key);
    previous=index;
    if(col.dictionary&&v!==null){
     if(!Number.isInteger(v)||v<0||v>=col.dictionary.length)throw Error('Invalid dictionary index '+key);
     v=col.dictionary[v];
    }
    Object.defineProperty(records[index],key,{value:v,enumerable:true,writable:true,configurable:true});
   });
  }
  return records;
 }
 function validate(records){
  const ids=new Set();
  for(const r of records){
   if(typeof r.match_id!=='string'||!r.match_id.trim()||ids.has(r.match_id))throw Error('Missing or duplicate match ID '+r.match_id);
   ids.add(r.match_id);
   if(!['club','collegiate','professional'].includes(r.rugby_category)||!r.competition_id||typeof r.rating_eligible!=='boolean'||!r.match_status)throw Error('Invalid match identity/status '+r.match_id);
   if(r.rating_eligible&&(!r.home_team_id||!r.away_team_id||r.home_team_id===r.away_team_id||!/^\d{4}-\d{2}-\d{2}$/.test(r.date_utc)||!Number.isInteger(r.home_score)||r.home_score<0||!Number.isInteger(r.away_score)||r.away_score<0))throw Error('Invalid scored match '+r.match_id);
   if(r.attendance!=null&&(!Number.isInteger(r.attendance)||r.attendance<0))throw Error('Invalid attendance '+r.match_id);
  }
  return records;
 }
 const cache=new Map();
 const belongs=(record,category)=>category==='club_collegiate'?record.rugby_category!=='professional':record.rugby_category===category;
 const order=(a,b)=>String(b.date_utc||b.date_source||'').localeCompare(String(a.date_utc||a.date_source||''))||a.match_id.localeCompare(b.match_id);
 function get(rootPath,file){
  const path=rootPath+file,key=typeof document!=='undefined'?new URL(path,document.baseURI).href:path;
  if(!cache.has(key))cache.set(key,fetch(path,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Could not load '+path);return r.json();}).catch(e=>{cache.delete(key);throw e;}));
  return cache.get(key);
 }
 async function database(rootPath=''){
  const data=await get(rootPath,'data/matches.json');
  if(!data.decoded)Object.defineProperty(data,'decoded',{value:validate(unpack(data))});
  return {records:data.decoded,context:data.context||{}};
 }
 const categoryFiles={club:'club.json',collegiate:'collegiate.json',club_collegiate:'club-collegiate.json',professional:'professional.json'};
 async function categoryDatabase(rootPath,category,summary){
  const filename=categoryFiles[category],info=summary.match_views?.[category];
  if(filename&&info&&typeof info.revision==='string'){
   try{
    const data=await get(rootPath,'data/browser-matches/'+filename);
    if(data.revision!==info.revision||data.count!==info.count||!data.season_archives)throw Error('Stale match view');
    if(!data.decoded)Object.defineProperty(data,'decoded',{value:validate(unpack(data))});
    if(!data.decoded.every(r=>belongs(r,category))||data.decoded.filter(r=>r.rating_eligible).length!==info.eligible_count)throw Error('Invalid match view');
    return {records:data.decoded,archives:data.season_archives};
   }catch(error){console.warn('WCR category feed unavailable; using compatibility master',error.message);}
  }
  return database(rootPath);
 }
 function seasonArchives(db){
  const out={};
  for(const [year,meta] of Object.entries(db.context.season_archives||{})){
   const {fields_present,...rest}=meta;
   const a=out[year]={...rest};
   for(const field of fields_present)a[field]=['defaults','cancelled'].includes(field)?[]:{};
  }
  for(const r of db.records){
   for(const [year,fields] of Object.entries(r.source_season_fields||{})){
    const a=out[year];if(!a)throw Error('Unknown season archive');
    for(const [field,value] of Object.entries(fields))a[field][r.match_id]=value;
   }
   if(r.season_archive_role){
    const a=out[String(r.season_archive_year)],role=r.season_archive_role;
    a[role].push(r.season_archive_record);
   }
  }
  return out;
 }
 async function view(rootPath='',{category='club_collegiate',includeMatches=false,includeHistory=false,includeUnratedMatches=false,includeExhibitions=false}={}){
  const [summary,history]=await Promise.all([get(rootPath,'data/summary.json'),includeHistory?get(rootPath,'data/ranking-history.json'):null]);
  if(summary.schema_version!==1||!Array.isArray(summary.teams)||!summary.metadata)throw Error('Invalid WCR summary');
  const db=includeMatches?await categoryDatabase(rootPath,category,summary):null;
  const teams=summary.teams.filter(t=>belongs(t,category)).map(t=>history?{...t,...history.by_team[t.team_id]}:t);
  // New pages can be served briefly with the previous combined snapshot.
  if(!summary.ranking_scope && ['club','collegiate'].includes(category)){
   const ranked=teams.filter(t=>t.rank!=null).sort((a,b)=>a.rank-b.rank);
   const ranks=new Map(ranked.map((t,i)=>[t.team_id,i+1]));
   teams.forEach((t,i)=>{teams[i]={...t,rank:ranks.get(t.team_id)??null,rank_history:[]};});
  }
  const matches=db?db.records.filter(r=>belongs(r,category)&&(includeUnratedMatches||r.rating_eligible||(includeExhibitions&&r.stage==='exhibition'&&r.competition_id==='club-international-exhibitions'&&r.match_status==='played'&&Number.isInteger(r.home_score)&&Number.isInteger(r.away_score)))).slice().sort(order):[];
  return {summary,teams,matches,seasonArchives:db?(db.archives||seasonArchives(db)):{},matchCount:category==='club_collegiate'?(summary.match_counts.club||0)+(summary.match_counts.collegiate||0):(summary.match_counts[category]||0)};
 }
 // The HTML pins an exact publication. A mixed Pages deployment must fall back.
 async function profile(kind,fallback){
  const link=typeof document!=='undefined'&&document.getElementById?.('wcr-feed');
  if(!link)return fallback();
  try{
   const url=new URL(link.href);
   const response=await fetch(url.href);
   if(!response.ok)throw Error('Profile feed unavailable');
   const {revision,kind:type,data}=await response.json();
   if(type!==kind||revision!==url.searchParams.get('v')||!Array.isArray(data.teams))throw Error('Stale profile');
   if(kind!=='proLeague'&&!Array.isArray(data.matches))throw Error('Missing results');
   if(kind==='team'||kind==='league'){
    const byTeam=rows=>new Map(rows.map(t=>[root.XVN.key(t.team_id),t]));
    data.byId=byTeam(data.teams.concat(data.extra||[]));
    data.metaById=byTeam(data.metaRows);
    if(kind==='team')data.profileReference=id=>data.refs[id];
    else data.competitionsById=new Map([[data.competition.competition_id,data.competition]]);
   }
   return data;
  }catch(error){
   console.warn('Using full WCR data:',error.message);
   return fallback();
  }
 }
 // Display only. Some providers use "Final" for any completed score.
 function resultStages(matches){
  const semis=new Set(),brackets=new Map();
  for(const m of matches){
   if(m.competition_id!=='usa-club-xvs-nationals')continue;
   const key=m.season+'|'+m.level;
   if(!brackets.has(key))brackets.set(key,[]);
   brackets.get(key).push(m);
  }
  for(const games of brackets.values()){
   const finals=games.filter(m=>m.stage==='final'),playoffs=games.filter(m=>m.stage==='playoff');
   if(finals.length!==1||playoffs.length>2)continue;
   const f=finals[0];
   for(const m of playoffs){
    const winner=m.home_score>m.away_score?m.home_team_id:m.away_score>m.home_score?m.away_team_id:null;
    if(winner&&m.date_utc<f.date_utc&&[f.home_team_id,f.away_team_id].includes(winner))semis.add(m);
   }
  }
  return m=>{
   // The final nine fixtures in these legacy Auckland imports lack round labels.
   // Keep this classification display-only so stored rating weights stay intact.
   if(m.competition_id==='aru-gallaher-shield'&&/^AKL-D1-202[56]-00(4[6-9]|5[0-3])$/.test(m.match_id)){
    const number=Number(m.match_id.slice(-2));
    return number===51||number===52?'Semi-final':'Play-off';
   }
   const type=String(m.match_type||'').replace(/_/g,' ');
   const round=String(m.source_round||'');
   const label=type+' '+round;
   if(m.stage==='promotion-relegation'||/\b(promotion|relegation|access match)\b/i.test(label))return 'Promotion/Relegation';
   if(m.stage==='third-place'||/\b(third place|3rd place|3[-–]4 play)/i.test(label))return 'Third place';
   if(/\b(placement|consolation|seventh place|fifth place)\b/i.test(label))return 'Placement';
   if(/\b(quarter[ -]?finals?|qf)\b/i.test(label))return 'Quarter-final';
   if(semis.has(m)||/\b(semi[ -]?finals?|sf)\b/i.test(label))return 'Semi-final';
   if(/\bpreliminary final\b/i.test(label))return 'Preliminary final';
   if(/\b(qualifying|elimination) final\b/i.test(label))return 'Play-off';
   if(/\bround of (16|32|64)\b/i.test(label))return 'Round of '+label.match(/\bround of (16|32|64)\b/i)[1];
   if(m.stage==='final'||m.is_grand_final===true||/\bfinal$/i.test(type)||/\bconference final\b/i.test(round))return 'Final';
   if(m.stage==='bowl'||type==='BOWL')return 'Bowl';
   if(m.stage==='exhibition'||/\bexhibition\b/i.test(type))return 'Exhibition';
   if(/pre[ -]?season/i.test(type))return 'Pre-season';
   if(m.stage==='playoff'||/play[ -]?off|knockout/i.test(type))return 'Play-off';
   if(type==='NON CONFERENCE')return 'Non-conference';
   if(type==='Queensland–Saitama Shield')return 'Shield';
   return m.stage==='regular'?'Round robin':'—';
  };
 }
 // Regular-season records are independent of WCR ratings and championship bonuses.
 function seasonTables(matches,competition,canonical=id=>id){
  const stage=resultStages(matches),groups=new Map();
  for(const m of matches){
   if((competition==='auckland-club-rugby'&&/^(AR_CUP_|AKL_KNOCKOUT_)/.test(m.match_type))||m.rating_eligible===false||m.stage!=='regular'||stage(m)!=='Round robin'||
      !Number.isInteger(m.home_score)||!Number.isInteger(m.away_score)||!m.home_team_id||!m.away_team_id)continue;
   const season=String(m.season),act=competition==='act-john-i-dent-cup'&&season==='2026';
   // The three lead-in finals are marked regular in the legacy ACT import.
   if(competition==='act-john-i-dent-cup'&&((season==='2025'&&m.date_utc>='2025-08-16')||(act&&m.date_utc>='2026-08-15')))continue;
   const pro=m.rugby_category==='professional';
   const division=pro?'':String(m.level||'');
   const pool=competition==='bucs-super-rugby'?m.source_values?.division||'':'';
   const edition=pro?m.competition_id:'';
   const key=JSON.stringify([season,division,pool,edition]);
   if(!groups.has(key))groups.set(key,{season,division,pool,edition,act,stats:new Map()});
   const g=groups.get(key);
   for(const [side,other] of [['home','away'],['away','home']]){
    const id=canonical(m[side+'_team_id']);
    if(!g.stats.has(id))g.stats.set(id,{id,p:0,w:0,d:0,l:0,diff:0,bp:0});
    const row=g.stats.get(id),margin=m[side+'_score']-m[other+'_score'],bonus=m[side+'_bonus_points'];
    row.p++;row[margin>0?'w':margin<0?'l':'d']++;row.diff+=margin;
    if(row.bp!==null)row.bp=Number.isInteger(bonus)&&bonus>=0?row.bp+bonus:null;
   }
  }
  const tables=[];
  for(const {season,division,pool,edition,act,stats} of groups.values()){
   const rows=[...stats.values()];
   // Season totals supplied with the 2026 John I Dent Cup ladder.
   const supplied={tuggeranong_prem:13,queanbeyan_prem:14,canberra_royals_prem:14,gungahlin_prem:19,uni_north_prem:18,western_districts_prem:10};
   if(act&&rows.length===6&&rows.every(t=>t.p===15&&Object.hasOwn(supplied,t.id)))
    for(const t of rows)t.bp=supplied[t.id];
   const complete=rows.every(t=>t.bp!==null);
   for(const t of rows)t.pts=4*t.w+2*t.d+(complete?t.bp:0);
   rows.sort((a,b)=>b.pts-a.pts||b.diff-a.diff||b.w-a.w||a.id.localeCompare(b.id));
   tables.push({season,division,pool,edition,complete,rows});
  }
  return tables.sort((a,b)=>a.division.localeCompare(b.division,'en',{numeric:true})||a.pool.localeCompare(b.pool));
 }
 function showTables(body,tables,season,label,team,groupName,escape){
  const wrap=body?.closest?.('.table-wrap');
  if(!wrap||!root.document?.createElement)return;
  let panel=root.document.getElementById('seasonLadder');
  if(!panel){
   panel=root.document.createElement('section');
   panel.id='seasonLadder';panel.className='section';wrap.after(panel);
  }
  const selected=tables.filter(t=>t.season===String(season));
  panel.hidden=!season||!selected.length;
  panel.innerHTML=panel.hidden?'':'<h2>'+escape(label)+' regular-season ladder</h2>'+selected.map(g=>{
   const title=groupName(g,selected);
   const note=g.complete?'Includes recorded bonus points.':'Provisional · BP unavailable or incomplete. Points exclude bonuses.';
   const header=['Pos','Team','P','W','D','L','+/−','BP','Pts'].map(v=>'<th scope="col">'+v+'</th>').join('');
   const rows=g.rows.map((t,i)=>'<tr><td>'+(i+1)+'</td><td>'+team(t.id)+'</td>'+
    [t.p,t.w,t.d,t.l,(t.diff>0?'+':'')+t.diff,g.complete?t.bp:'—'].map(n=>'<td>'+n+'</td>').join('')+
    '<td><strong>'+t.pts+'</strong></td></tr>').join('');
   return (title?'<h3>'+escape(title)+'</h3>':'')+'<p class="small">'+note+'</p><div class="table-wrap" tabindex="0" style="overflow-x:auto"><table aria-label="'+escape(label+' '+title+' standings')+'" style="min-width:620px;font-variant-numeric:tabular-nums"><thead><tr>'+header+'</tr></thead><tbody>'+rows+'</tbody></table></div>';
  }).join('')+'<p class="small">WCR calculation from recorded regular-season scores · Win 4, draw 2, loss 0. Ties sorted by points difference, then wins. Competition rules, deductions and incomplete records may affect official standings.</p>';
 }
 root.WCRMatchStore={seasonTables,showTables,resultStages,profile,formatResultDate,pack,unpack,validate,belongs,database,view,seasonArchives};
 if(typeof module!=='undefined'&&module.exports)module.exports=root.WCRMatchStore;
})(typeof window==='undefined'?globalThis:window);
