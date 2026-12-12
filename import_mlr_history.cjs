// One-time MLR historical backfill. Never publish an incomplete season.
const fs=require('node:fs');
const path='data/pro-history-mlr.json';
const years={2019:[72,3,9,'seattle_seawolves','san_diego_legion',26,23],2021:[96,3,12,'la_giltinis','rugby_atl',31,17],2022:[104,5,13,'rugby_new_york','seattle_seawolves',30,15],2023:[96,5,12,'new_england_free_jacks','san_diego_legion',25,24],2024:[96,7,12,'new_england_free_jacks','seattle_seawolves',20,11],2025:[88,7,11,'new_england_free_jacks','houston_sabercats',28,22]};
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&(?:nbsp|#160);/g,' ').replace(/&amp;/g,'&').replace(/&(?:ndash|mdash);/g,'-').replace(/\s+/g,' ').trim();
const aliases={austinelite:'austin_gilgronis',austinherd:'austin_gilgronis',austinags:'austin_gilgronis',glendaleraptors:'colorado_raptors',neworleansgold:'nola_gold',rugbyunitednewyork:'rugby_new_york',rugbyunitedny:'rugby_new_york',rugbynewyork:'rugby_new_york',newyorkironworkers:'rugby_new_york',runy:'rugby_new_york',rugbyatlanta:'rugby_atl',losangelesgiltinis:'la_giltinis',rugbyfclosangeles:'rugby_fc_la',rugbyfootballclublosangeles:'rugby_fc_la',rfcla:'rugby_fc_la',anthemrc:'anthem_rugby_carolina',anthemrugby:'anthem_rugby_carolina',oidglorydc:'old_glory_dc'};
function parse(html,y,teams){
 const map=new Map(teams.map(t=>[norm(t.name),t.team_id]));
 for(const [k,v] of Object.entries(aliases))map.set(k,'pro_mlr_'+v);
 const groups=new Map();
 for(const a of html.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  const p=a[1].match(/\/event\/([^/?#]+)/i);if(!p)continue;
  const key=p[1];if(!groups.has(key))groups.set(key,new Set());groups.get(key).add(clean(a[2]));
 }
 const rows=[];
 for(const [key,set] of groups){
  const values=[...set],title=values.find(v=>v.startsWith(String(y))&&/\s+v(?:s\.?)?\s+/i.test(v));
  if(!title)continue;
  const date=values.find(v=>/^[A-Za-z]+ \d{1,2}, \d{4}$/.test(v));
  const score=values.find(v=>/^\d+\s*[-–—]\s*\d+$/.test(v));
  if(!date||!score)continue;
  const [hs,as]=score.split(/[-–—]/).map(Number);if(hs===0&&as===0)continue;
  const [left,away]=title.split(/\s+v(?:s\.?)?\s+/i);
  const choices=left.split(/:\s*|\s+-\s+/);let home=choices.at(-1);
  if(!map.has(norm(home))){
   const found=[...map.keys()].filter(k=>norm(left).endsWith(k)).sort((a,b)=>b.length-a.length)[0];
   if(found){const words=left.split(/\s+/);for(let i=0;i<words.length;i++)if(norm(words.slice(i).join(' '))===found){home=words.slice(i).join(' ');break;}}
  }
  const h=map.get(norm(home)),a=map.get(norm(away));
  if(!h||!a||h===a)throw Error('Unknown teams: '+title);
  const d=new Date(date+' UTC').toISOString().slice(0,10);if(!d.startsWith(String(y)))throw Error('Wrong date '+date);
  rows.push({match_id:'major-league-rugby-'+d+'-'+h+'-'+a,season:String(y),date_utc:d,date_source:d,date_basis:'Source displayed local match date; UTC conversion pending',competition_id:'major-league-rugby',home_team_id:h,away_team_id:a,home_team_source:home,away_team_source:away,home_score:hs,away_score:as,source_round:title,source:'North American Rugby Database',source_url:'https://narugbydb.com/event/'+key+'/',verification_status:'Source result; season count and final cross-checked; individual cross-check pending'});
 }
 return rows.sort((a,b)=>a.date_utc.localeCompare(b.date_utc)||a.match_id.localeCompare(b.match_id));
}
function validateSeason(rows,y){
 const [regular,playoffs,n,w,l,ws,ls]=years[y];
 if(rows.length!==regular+playoffs)throw Error('Expected '+(regular+playoffs)+' results; got '+rows.length);
 const ids=new Set(),counts=new Map();
 for(let i=0;i<rows.length;i++){
  const r=rows[i],key=r.date_utc+':'+[r.home_team_id,r.away_team_id].sort().join(':');
  if(ids.has(key))throw Error('Duplicate '+key);ids.add(key);
  const isRound=/\b(?:RD|ROUND|WEEK)\s*\d+/i.test(r.source_round);
  const isPlayoff=/\b(?:SF|QF|semi.?final|quarter.?final|final|playoff|eliminator)\b/i.test(r.source_round);
  if(i<regular&&isPlayoff&&!isRound)throw Error('Unexpected playoff order '+r.source_round);
  if(i>=regular&&isRound&&!isPlayoff)throw Error('Unexpected regular round order '+r.source_round);
  r.stage=i<regular?'regular':i===rows.length-1?'final':'playoff';
  r.is_grand_final=r.stage==='final';
  if(r.is_grand_final&&(y===2023||y===2024))r.neutral_venue=true;
  if(i<regular)for(const t of [r.home_team_id,r.away_team_id])counts.set(t,(counts.get(t)||0)+1);
 }
 if(counts.size!==n||[...counts.values()].some(c=>c!==16))throw Error('Wrong team fixture totals: '+JSON.stringify([...counts]));
 const f=rows.at(-1);
 const [winner,loser,win,loss]=f.home_score>f.away_score?[f.home_team_id,f.away_team_id,f.home_score,f.away_score]:[f.away_team_id,f.home_team_id,f.away_score,f.home_score];
 if(winner!=='pro_mlr_'+w||loser!=='pro_mlr_'+l||win!==ws||loss!==ls)throw Error('Championship final mismatch');
}
function selfTest(){
 const teams=[{name:'Seattle Seawolves',team_id:'pro_mlr_seattle_seawolves'},{name:'Rugby New York Ironworkers',team_id:'pro_mlr_rugby_new_york'}];
 const markup='<a href="/event/test/">March 20, 2021</a><a href="/event/test/">29 - 36</a><a href="/event/test/">2021 - RD 1: Seattle Seawolves v Rugby United New York</a>';
 const r=parse(markup,2021,teams);if(r.length!==1||r[0].away_team_id!=='pro_mlr_rugby_new_york'||r[0].home_score!==29||r[0].date_utc!=='2021-03-20')throw Error('Parser test failed');
}
async function main(){
 selfTest();
 require('./assets/pro-data.js');const archive=globalThis.WCRPro.unpackArchive(JSON.parse(fs.readFileSync(path,'utf8')));
 const imported=[];
 await Promise.all(Object.keys(years).filter(y=>!archive.matches.some(m=>m.season===y)).map(async s=>{
  const y=+s,slug=y===2025?'2025-mlr-fixtures-results':y+'-mlr-results';
  try{
   const response=await fetch('https://narugbydb.com/calendar/'+slug+'/',{signal:AbortSignal.timeout(25000),headers:{'User-Agent':'WCR historical results import (one-time)'}});
   if(!response.ok)throw Error('HTTP '+response.status);
   const rows=parse(await response.text(),y,archive.teams);validateSeason(rows,y);
   imported.push(...rows);console.log(y+': validated '+rows.length+' matches');
  }catch(e){console.warn(y+': NOT imported: '+e.message);}
 }));
 if(!imported.length){console.log('No additional seasons passed validation. Archive unchanged.');return;}
 archive.matches.push(...imported);archive.matches.sort((a,b)=>b.date_utc.localeCompare(a.date_utc)||a.match_id.localeCompare(b.match_id));
 const c=archive.competitions.find(c=>c.competition_id==='major-league-rugby'),counts={};for(const m of archive.matches)counts[m.season]=(counts[m.season]||0)+1;
 c.season_match_counts=counts;c.imported_seasons=Object.keys(counts).sort();c.missing_seasons=Array.from({length:9},(_,i)=>String(2018+i)).filter(y=>!counts[y]);
 c.coverage_status=c.missing_seasons.length?'Partial: '+c.imported_seasons.join(', ')+' imported; missing '+c.missing_seasons.join(', '):'2018–2026 regular season and playoffs imported; individual results cross-check pending';
 require('./assets/pro-data.js');const p=globalThis.WCRPro,read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
 let merged=p.unpackArchive(read('data/pro.json'));for(const f of ['data/pro-history.json','data/pro-history-france.json'])merged=p.mergeArchive(merged,read(f));
 merged=p.mergeArchive(merged,archive);merged=p.applyMetadata(merged,fs.readFileSync('pro_teams_meta.csv','utf8'));merged=p.applyCompetitionMetadata(merged,fs.readFileSync('pro_competitions_meta.csv','utf8'));p.validate(p.calculate(merged));
 fs.writeFileSync(path,JSON.stringify(p.packArchive(archive))+'\n');console.log('Validated full professional dataset; MLR coverage '+JSON.stringify(counts));
}
if(require.main===module){if(process.argv.includes('--self-test'))selfTest();else main().catch(e=>{console.error(e);process.exitCode=1;});}
module.exports={parse,validateSeason,selfTest};