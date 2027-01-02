'use strict';
// Reuse the browser projections so aliases, ranks and eligibility stay identical.
const vm=require('node:vm');
const {createHash}=require('node:crypto');
const {strict:assert}=require('node:assert');
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const slim=({team_id,name,slug,logo})=>({team_id,name,slug,logo});
function teamResult({match_id,season,match_type,date_utc,date_precision,home_team_id,away_team_id,home_score,away_score,competition_id,stage,rating_eligible,date_source,source_status}){
 return {match_id,season,match_type,date_utc,date_precision,home_team_id,away_team_id,home_score,away_score,competition_id,...(stage==='exhibition'?{stage,rating_eligible,date_source,source_status}:{})};
}
function indexMatches(matches,key){
 const index=new Map();
 for(const m of matches)for(const id of new Set([key(m.home_team_id),key(m.away_team_id)])){
  if(!index.has(id))index.set(id,[]);
  index.get(id).push(m);
 }
 return index;
}
async function publish(out,read){
 const w={console,fetch:async p=>({ok:true,json:()=>JSON.parse(read(p))})};
 w.window=w;
 vm.createContext(w);
 for(const name of ['match-store','team-data','pro-data'])vm.runInContext(read('assets/'+name+'.js'),w);
 const {XVN:x,WCRPro:pro}=w;
 // Only render a static crest when the optimiser produced its thumbnail.
 // Reserved metadata paths remain available for future uploads.
 const thumbnails=JSON.parse(read('assets/logo-thumbnails/manifest.json')).files;
 // Clear inherited preload tags before regenerating pages from existing templates.
 for(const [path,html] of out)out.set(path,html.replace(/<style id="wcr-loading">.*?<\/style>/g,'').replace(/<link id="wcr-feed"[^>]*>/g,''));
 function add(path,kind,data,team){
  let html=out.get(path);
  if(!html||!html.includes('data-wcr-seo="true"'))return;
  const json=JSON.stringify(data),revision=createHash('sha256').update(json).digest('hex').slice(0,20);
  const file='clubs/feeds/'+(path.startsWith('leagues/')?'league-':path.startsWith('clubs/')?'team-':'')+path.split('/').pop().replace(/\.html$/,'.json');
  const url=(path.includes('/')?'../':'')+file+'?v='+revision;
  assert(!out.has(file),file);
  out.set(file,'{"revision":"'+revision+'","kind":"'+kind+'","data":'+json+'}');
  html=html.replace(/(?=<link rel="canonical")/,'<link id="wcr-feed" rel="preload" as="fetch" crossorigin="anonymous" href="'+url+'">');
  html=html.replace(/(assets\/(?:match-store|team-data|profile|league|levels)\.js)\?[^"]*/g,'$1?v=premier-1');
  if(path==='leagues/american-rugby-premiership.html'){
   html=html.replace(/(assets\/(?:team-data|league)\.js)\?v=premier-1/g,'$1?v=arp-shared-1');
  }
  if(team){
   const style='<style id="wcr-loading">#clubProfile [aria-busy="true"][data-wcr-seo]>strong~*{display:none}#clubProfile [aria-busy="true"][data-wcr-seo]::after{content:"";display:block;height:88px;margin-top:24px;border-radius:14px;background:linear-gradient(100deg,#09898912,#09898922,#09898912)}</style>';
   html=html.replace(/(?=<link rel="canonical")/,style);
   const logo=String(team.logo||'').trim();
   const src=logo.startsWith('assets/')?(path.includes('/')?'../':'')+logo:'';
   const hasThumbnail=Object.hasOwn(thumbnails,logo.slice('assets/logos/'.length));
   const image=src&&hasThumbnail?'<img width="64" height="64" style="object-fit:contain" alt="" src="'+escape(w.WCRLogo.thumbnail(src))+'">':'';
   const rating=team.global_rating==null?'':pro.rating(team.global_rating).toFixed(1)+' WCR';
   const info=[team.city,team.country,team.rank?'#'+team.rank:'',rating].filter(Boolean).join(' · ');
   html=html.replace('<section class="section" data-wcr-seo="true"><h1>',()=>'<section class="section" data-wcr-seo="true">'+image+'<h1>').replace(/(<section class="section" data-wcr-seo="true">.*?<\/h1>)/,m=>m+'<strong>'+escape(info)+'</strong>');
  }
  out.set(path,html);
 }
 for(const category of ['club','collegiate']){
  const d=await x.load('',{category,includeHistory:true,includeBundesligaArchive:category==='club',includeExhibitions:category==='club'});
  const groups=x.clubGroups(d.teams),index=indexMatches(d.matches,x.key);
  const family=new Map(groups.flatMap(g=>g.teams.map(t=>[x.key(t.team_id),g.teams])));
  for(const group of groups){
   const members=group.teams,ids=new Set(members.map(t=>x.key(t.team_id)));
   const matches=[...new Set([...ids].flatMap(id=>index.get(id)||[]))];
   const others=new Set(matches.flatMap(m=>[x.key(m.home_team_id),x.key(m.away_team_id)]));
   const related=new Set(members.flatMap(t=>[t.predecessor_team_id,t.successor_team_id]).filter(Boolean).map(x.key));
   const extra=[...new Set([...others,...related])].filter(k=>!ids.has(k)).map(k=>d.byId.get(k)).filter(Boolean);
   const refs=Object.fromEntries(['life_uni','life_university_prem'].filter(id=>ids.has(id)).map(id=>{
    const other=id==='life_uni'?'life_university_prem':'life_uni';
    return [other,d.profileReference(other)];
   }));
   add('clubs/'+group.club.slug+'.html','team',{teams:members,extra:extra.map(t=>related.has(x.key(t.team_id))?t:slim(t)),metaRows:[...others].filter(k=>!d.byId.has(k)).map(k=>d.metaById.get(k)).filter(Boolean),refs,matches:matches.map(teamResult)},group.club);
  }
  for(const c of d.competitions){
   const id=c.competition_id,path='leagues/'+id+'.html';
   if(!out.get(path)?.includes('assets/league.js'))continue;
   const teamCompetitions=d.teamCompetitions.filter(m=>m.competition_id===id);
   const matchCompetitions=d.matchCompetitions.filter(m=>m.competition_id===id);
   const assoc=new Set(matchCompetitions.map(m=>m.match_id)),auckland=id==='aru-gallaher-shield'||id==='auckland-club-rugby';
   const arp=id==='american-rugby-premiership';
   const matches=d.matches.filter(m=>m.competition_id===id||(arp&&x.sharedArpMatch(m))||(!auckland&&(
    assoc.has(m.match_id)||m.league_id===c.competition_name||x.competitionKey(x.sourceLeagueIds[m.league_id])===id)));
   const ids=new Set([...teamCompetitions.map(m=>m.team_id),...matches.flatMap(m=>[m.home_team_id,m.away_team_id])].map(x.key));
   for(const k of [...ids])for(const t of family.get(k)||[])ids.add(x.key(t.team_id));
   const teams=d.teams.filter(t=>ids.has(x.key(t.team_id))).map(({history,rank_history,...t})=>t);
   const metaRows=d.metaRows.filter(t=>ids.has(x.key(t.team_id)));
   add(path,'league',{teams,metaRows,competition:c,matches:matches.map(({competition_associations,source_values,...m})=>({...m,source_values:source_values?{extra_time:source_values.extra_time,division:source_values.division}:undefined})),teamCompetitions,matchCompetitions,currentSeason:d.currentSeason,seasonArchives:auckland?d.seasonArchives:{}});
  }
 }
 const d=await pro.load(),index=indexMatches(d.matches,id=>id);
 for(const t of d.teams){
  const matches=index.get(t.team_id)||[],ids=new Set(matches.flatMap(m=>[m.home_team_id,m.away_team_id]));
  add('pro-team-'+t.team_id+'.html','pro',{teams:[t,...d.teams.filter(o=>o!==t&&ids.has(o.team_id)).map(slim)],matches:matches.map(teamResult),competitions:d.competitions},t);
 }
 const summary=await pro.loadSummary();
 for(const c of summary.competitions){
  const id=c.competition_id;
  const teams=summary.teams.filter(t=>pro.family(t.competition_id)===id||summary.membership?.[t.team_id]?.includes(id));
  const ladders=w.WCRMatchStore.seasonTables(d.matches.filter(m=>pro.family(m.competition_id)===id),id);
  add('pro-league-'+id+'.html','proLeague',{...summary,teams,ladders,coverage:{[id]:summary.coverage[id]},membership:Object.fromEntries(teams.map(t=>[t.team_id,summary.membership[t.team_id]||[]]))});
 }
}
module.exports={publish};
