// Run from repository root. Only publish seasons passing completeness checks.
const fs=require('node:fs');
const path='data/matches.json',league='major-league-rugby';
const config={
2019:[9,72,3,'2019-06-02','2019-06-16','seattle_seawolves','san_diego_legion',26,23],
2021:[12,96,3,'2021-07-18','2021-08-01','la_giltinis','rugby_atl',31,17],
2022:[13,104,5,'2022-06-05','2022-06-25','rugby_new_york','seattle_seawolves',30,15],
2023:[12,96,5,'2023-06-18','2023-07-08','new_england_free_jacks','san_diego_legion',25,24],
2024:[12,96,7,'2024-06-29','2024-08-04','new_england_free_jacks','seattle_seawolves',20,11]};
const aliases={
austin_gilgronis:'Austin Elite|Austin Elite Rugby|Austin Herd|Austin Gilgronis|Austin',
colorado_raptors:'Glendale Raptors|Colorado Raptors|Glendale|Colorado|American Raptors',
houston_sabercats:'Houston SaberCats|Houston',
nola_gold:'NOLA Gold|New Orleans Gold|New Orleans|NOLA',
san_diego_legion:'San Diego Legion|San Diego',
seattle_seawolves:'Seattle Seawolves|Seattle',
utah_warriors:'Utah Warriors|Utah',
rugby_new_york:'Rugby United New York|Rugby United NY|Rugby New York Ironworkers|NY Ironworkers|New York Ironworkers|Rugby New York|New York|RUNY',
toronto_arrows:'Toronto Arrows|Toronto',
new_england_free_jacks:'New England Free Jacks|New England Freejacks|New England',
old_glory_dc:'Old Glory DC|OId Glory DC|Old Glory|Washington DC',
rugby_atl:'Rugby ATL|Atlanta',
la_giltinis:'LA Giltinis|Los Angeles Giltinis',
dallas_jackals:'Dallas Jackals|Dallas',
chicago_hounds:'Chicago Hounds|Chicago',
miami_sharks:'Miami Sharks|Miami',
anthem_rugby_carolina:'Anthem Rugby Carolina|Anthem RC|Anthem',
rugby_fc_la:'Rugby FC LA|RFCLA|Rugby Football Club Los Angeles',
california_legion:'California Legion'};
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const names=Object.entries(aliases).flatMap(([id,ns])=>ns.split('|').map(n=>[n,id])).sort((a,b)=>b[0].length-a[0].length);
const keys=new Map(names.map(([n,id])=>[norm(n),id]));
const check=(v,m)=>{if(!v)throw Error(m)};
const decode=s=>s.replace(/<[^>]*>/g,' ').replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&(?:nbsp|ensp|emsp);/gi,' ').replace(/&(?:ndash|mdash);/gi,'–').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
function parseTitle(title){
 const pair=title.split(/\s+v(?:s\.?|\.)?\s+/i);if(pair.length!==2)return null;
 const away=keys.get(norm(pair[1])),left=pair[0].trim();
 for(const [name,home] of names){
  if(away&&left.toLowerCase().endsWith(' '+name.toLowerCase())){
   const cut=left.length-name.length;
   return {home,away,homeName:left.slice(cut),awayName:pair[1],round:left.slice(0,cut).replace(/^\d{4}\s*[-–—]?\s*/,'').replace(/[\s:–—-]+$/,'')};
  }
 }return null;
}
function parseCalendar(html,year){
 const groups=new Map();
 for(const a of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)){
  const h=a[1].match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);if(!h)continue;
  const href=decode(h[1]||h[2]||h[3]).match(/\/event\/[^?#\s]+/i);if(!href)continue;
  const key=href[0].replace(/\/$/,'');
  if(!groups.has(key))groups.set(key,new Set());groups.get(key).add(decode(a[2]));
 }
 const rows=[],c=config[year];
 for(const [key,values] of groups){
  const ts=[...values],titles=ts.filter(s=>s.startsWith(year+' ')&&/\s+v(?:s\.?|\.)?\s+/i.test(s));if(!titles.length)continue;
  check(titles.length===1,'Ambiguous title '+key);
  const p=parseTitle(titles[0]);check(p,'Unknown team '+titles[0]);
  const dates=ts.filter(s=>/^[A-Za-z]+ \d{1,2}, \d{4}$/.test(s)),scores=ts.filter(s=>/^\d+\s*[-–—]\s*\d+$/.test(s));
  // April 14 fixture postponed; played May 9, verified against both team schedules and match report.
  const rescheduled=String(year)==='2019'&&p.home==='toronto_arrows'&&p.away==='austin_gilgronis';
  if(rescheduled){dates.splice(0,dates.length,'May 9, 2019');scores.splice(0,scores.length,'24 - 13');}
  const rescheduledHouston=String(year)==='2019'&&p.home==='houston_sabercats'&&p.away==='colorado_raptors';
  if(rescheduledHouston){dates.splice(0,dates.length,'May 29, 2019');scores.splice(0,scores.length,'32 - 17');}
  check(dates.length===1&&scores.length===1,'Missing/conflicting score or date '+titles[0]);
  const date=new Date(dates[0]+' UTC').toISOString().slice(0,10);check(date.startsWith(year+'-'),'Wrong year');
  const [hs,as]=scores[0].split(/\s*[-–—]\s*/).map(Number),stage=date===c[4]?'final':date>c[3]?'playoff':'regular',home='pro_mlr_'+p.home,away='pro_mlr_'+p.away;
  rows.push({match_id:league+'-'+date+'-'+home+'-'+away,season:String(year),date_utc:date,date_source:dates[0],date_basis:'Source displayed local date; UTC conversion pending',competition_id:league,home_team_id:home,away_team_id:away,home_team_source:p.homeName,away_team_source:p.awayName,home_score:hs,away_score:as,source_round:p.round||stage,stage,is_grand_final:stage==='final',...(stage==='final'&&['2023','2024'].includes(String(year))?{neutral_venue:true}:{}),source:'North American Rugby Database',source_url:rescheduled?'https://www.americasrugbynews.com/competitions/2019-major-league-rugby/2019-major-league-rugby-toronto-arrows/':rescheduledHouston?'https://www.americasrugbynews.com/event/46842/':'https://narugbydb.com'+key+'/',verification_status:'Season counts and championship checked; individual venue and score cross-check pending'});
 }return rows;
}
function validateSeason(rows,year,ids){
 const c=config[year],r=rows.filter(m=>m.stage==='regular'),post=rows.filter(m=>m.stage!=='regular'),final=rows.filter(m=>m.stage==='final');
 check(r.length===c[1]&&post.length===c[2]&&final.length===1,year+' unexpected season counts '+[r.length,post.length,final.length]);
 check(new Set(rows.map(m=>m.match_id)).size===rows.length,'Duplicate match');
 const counts=new Map();
 for(const m of rows){
  check(ids.has(m.home_team_id)&&ids.has(m.away_team_id)&&m.home_team_id!==m.away_team_id,'Invalid team');
  check(Number.isInteger(m.home_score)&&Number.isInteger(m.away_score)&&m.home_score>=0&&m.away_score>=0,'Invalid score');
  if(m.stage==='regular')for(const id of [m.home_team_id,m.away_team_id])counts.set(id,(counts.get(id)||0)+1);
 }
 check(counts.size===c[0]&&[...counts.values()].every(n=>n===16),'Incomplete schedule');
 const f=final[0],win=f.home_score>f.away_score;
 check((win?f.home_team_id:f.away_team_id)==='pro_mlr_'+c[5]&&(win?f.away_team_id:f.home_team_id)==='pro_mlr_'+c[6]&&Math.max(f.home_score,f.away_score)===c[7]&&Math.min(f.home_score,f.away_score)===c[8],'Final mismatch');
}
async function get(url){const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 WCR historical results research'},signal:AbortSignal.timeout(35000)});if(!r.ok)throw Error('HTTP '+r.status);return r.text();}
async function main(){
 const store=require('../assets/match-store.js'),table=JSON.parse(fs.readFileSync(path,'utf8')),records=store.validate(store.unpack(table)),catalog=table.context.professional_catalog;
 const c=catalog.competitions.find(x=>x.competition_id===league),ids=new Set(catalog.teams.map(t=>t.team_id));
 const a={matches:records.filter(m=>m.rugby_category==='professional'&&m.competition_id===league&&m.rating_eligible)};
 if(!c.missing_seasons.length){console.log('MLR archive already complete');return;}
 const failures=[];
 for(const y of c.missing_seasons.filter(y=>config[y])){
  let ok=false;
  for(const url of ['https://narugbydb.com/calendar/'+y+'-mlr-results/','https://narugbydb.com/calendar/all-results/']){
   try{const rows=parseCalendar(await get(url),y);validateSeason(rows,y,ids);a.matches=a.matches.filter(m=>String(m.season)!==String(y)).concat(rows.map(r=>({...r,rugby_category:'professional',rating_eligible:true,match_status:'played',...(typeof r.neutral_venue==='boolean'?{is_neutral:r.neutral_venue}:{})})));console.log('Imported '+y+' '+rows.length);ok=true;break;}catch(e){console.error(y+' '+url+' '+e.message);}
  }if(!ok)failures.push(y);
 }
 const counts={};for(const m of a.matches)counts[m.season]=(counts[m.season]||0)+1;
 const expected={2018:31,2019:75,2020:30,2021:99,2022:109,2023:101,2024:103,2025:95,2026:33};
 c.imported_seasons=Object.keys(expected).filter(y=>counts[y]===expected[y]);c.missing_seasons=Object.keys(expected).filter(y=>counts[y]!==expected[y]);c.season_match_counts=counts;
 c.coverage_status=c.missing_seasons.length?'Partial: missing seasons '+c.missing_seasons.join(', '):'All nine season archives imported (2018–2026); 2020 shortened by COVID-19. Individual match and venue checks remain provisional.';
 a.matches.sort((a,b)=>b.date_utc.localeCompare(a.date_utc)||a.match_id.localeCompare(b.match_id));
 const prior=new Map(records.filter(m=>m.rugby_category==='professional'&&m.competition_id===league&&m.rating_eligible).map(m=>[m.match_id,m]));
 a.matches=a.matches.map(m=>({...prior.get(m.match_id),...m}));
 const combined=store.validate(records.filter(m=>!(m.rugby_category==='professional'&&m.competition_id===league&&m.rating_eligible)).concat(a.matches));
 fs.writeFileSync(path,JSON.stringify({...store.pack(combined),context:table.context})+'\n');console.log(JSON.stringify({counts,missing:c.missing_seasons,failures}));
 if(failures.length)console.warn('Some seasons could not be validated; existing matches retained.');
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={parseCalendar,parseTitle,validateSeason};
