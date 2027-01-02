'use strict';
const {levels,rootPage,nestedPage}=require('./levels.cjs');
function generate(d,read,listRoot) {
 const root='https://www.worldclubrugby.com/',out=new Map(),publicPaths=new Set(),redirects=new Map();
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const id=v=>{if(!/^[a-zA-Z0-9_-]+$/.test(v))throw Error('Unsafe ID '+v);return v;};
 const key=v=>{const k=String(v??'').trim().toLowerCase();return {'two blues_prem':'two_blues_prem','ardmoremarist_prem':'ardmore_marist_prem','grand_valley_state_dev_uni':'grand_valley_state_uni'}[k]||k;};
 const alias={'ncr-xvs-nationals-d1aa':'ncr-xvs-nationals-d1','ncr-xvs-nationals-d2':'ncr-xvs-nationals-d1','ncr-xvs-nationals-d3':'ncr-xvs-nationals-d1','craa-d1aa-national-championship':'craa-d1a-national-championship','craa-d1aa-independent':'craa-d1a-independent','craa-florida-d2':'craa-d1aa-florida','craa-california-d1aa':'craa-d1a-california','craa-d1a-big-ten':'ncr-big-ten-d1','craa-d1a-mid-south':'craa-d1a-midwest','ncr-great-midwest-d3':'ncr-great-midwest-d2'};
 const archives=new Set(['craa-d1a-pac','usa-collegiate-pending','usa-michigan-historical-xvs','club-international-exhibitions']);
 const ck=x=>alias[x]||x, family=x=>['french-first-division','top-16'].includes(x)?'top-14':/^super-rugby(?:-|$)/.test(x||'')?'super-rugby-pacific':x;
 const names={'ncr-xvs-nationals-d1':'NCR National Championship XVs','craa-d1a-national-championship':'CRAA National Championship XVs','craa-d1a-independent':'Independent Rugby','craa-d1aa-florida':'Florida Rugby','craa-d1a-california':'California'};
 const ct=d.teams.filter(t=>t.rugby_category!=='professional'),pt=d.teams.filter(t=>t.rugby_category==='professional');
 const tm=new Map(d.metadata.teams.map(t=>[key(t.team_id),t]));
 const ratedIds=new Set(ct.map(t=>key(t.team_id)));
 for(const m of d.metadata.teams)if(m.competition_id==='rugby-bundesliga'&&!ratedIds.has(key(m.team_id)))ct.push({team_id:m.team_id,name:m.team_name,slug:m.team_id,rugby_category:'club',rank:null,played:null,league:m.league_id});
 const ci=new Map(ct.map(t=>[key(t.team_id),t]));
 const cc=new Map(d.metadata.competitions.filter(c=>c.rugby_category!=='professional'&&!alias[c.competition_id]&&!archives.has(c.competition_id)).map(c=>[c.competition_id,{...c,name:names[c.competition_id]||c.competition_name,...(c.competition_id==='ncr-xvs-nationals-d1'?{description:"Annual NCR men's collegiate national knockout championships in D1, D1AA, D2 and D3; historical archive coverage varies by division and year."}:{}),...(c.competition_id==='craa-d1a-national-championship'?{description:"Annual men's collegiate national knockout championships in separate D1A and D1AA divisions; historical D1A archive coverage varies by year."}:{})}]));
 const pc=new Map(d.professional.competitions.filter(c=>!c.profile_hidden&&family(c.competition_id)===c.competition_id).map(c=>[c.competition_id,c.competition_id==='super-rugby-pacific'?{...c,name:'Super Rugby',region:'International'}:c]));
 const memberships=d.metadata.memberships, recent=new Map();
 const confirmed=new Set(memberships.filter(m=>m.competition_id!=='usa-collegiate-pending').map(m=>m.season+'|'+key(m.team_id)));
 for(const m of [...memberships].filter(m=>m.competition_id!=='usa-collegiate-pending'||!confirmed.has(m.season+'|'+key(m.team_id))).sort((a,b)=>Number(a.season)-Number(b.season))){const prev=recent.get(key(m.team_id));if(!prev||Number(m.season)>Number(prev.season)||prev.competition_id==='usa-collegiate-pending')recent.set(key(m.team_id),m);}
 const parent=t=>{const m=tm.get(key(t.team_id))||{},p=ci.get(key(m.parent_team_id)),pm=p&&tm.get(key(p.team_id));return m.team_role==='additional'&&p&&pm?.team_role==='flagship'&&key(pm.parent_team_id)===key(p.team_id)&&pm.country===m.country&&p.rugby_category===t.rugby_category?p:t;};
 const cp=t=>'clubs/'+id(t.slug)+'.html',pp=t=>'pro-team-'+id(t.team_id)+'.html',cl=x=>'leagues/'+id(x)+'.html',pl=x=>'pro-league-'+id(x)+'.html';
 const loc=(...a)=>[...new Set(a.map(x=>String(x??'').trim()).filter(Boolean))].join(', ');
 const link=(p,n)=>'<a href="'+esc(p)+'">'+esc(n)+'</a>';
 const links=a=>a.length?'<ul>'+a.map(([p,n])=>'<li>'+link(p,n)+'</li>').join('')+'</ul>':'';
 const section=(n,b)=>'<section class="section" data-wcr-seo="true"><h1>'+esc(n)+'</h1>'+b+'</section>';
 const json=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
 const robots=/<meta\b(?=[^>]*name=["']robots["'])[^>]*>/gi,canonical=/<link\b(?=[^>]*rel=["']canonical["'])[^>]*>/gi;
 const refresh=/<meta\b(?=[^>]*http-equiv=["']refresh["'])[^>]*>/gi;
 const excluded=s=>/<meta\b(?=[^>]*name=["']robots["'])(?=[^>]*content=["'][^"']*noindex)[^>]*>/i.test(s)||/<meta\b(?=[^>]*http-equiv=["']refresh["'])[^>]*>/i.test(s);
 const marker=s=>s.replace(/<html\b([^>]*)>/i,(_,a)=>'<html'+a.replace(/\sdata-wcr-seo-routes="[^"]*"/g,'')+' data-wcr-seo-routes="true">');
 const heading=(n,k,l='')=>n+' — '+k+(l?' · '+l:'')+' | WCR';
 const breadcrumb=(n,url,dir,label)=>({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'WCR',item:root},{'@type':'ListItem',position:2,name:label,item:root+dir},{'@type':'ListItem',position:3,name:n,item:url}]});
 function head(s,title,desc,url,graph){
  if(!/<title>[\s\S]*?<\/title>/i.test(s)||!/<\/head>/i.test(s))throw Error('Invalid template '+url);
  return s.replace(/<title>[\s\S]*?<\/title>/i,()=>'<title>'+esc(title)+'</title>').replace(/<meta\b(?=[^>]*name=["']description["'])[^>]*>/gi,'').replace(canonical,'').replace(/<script\b[^>]*id="wcr-seo-jsonld"[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<\/head>/i,()=>'<meta name="description" content="'+esc(desc)+'">'+(graph?'<script type="application/ld+json" id="wcr-seo-jsonld">'+json({'@context':'https://schema.org','@graph':graph})+'</script>':'')+'<link rel="canonical" href="'+esc(url)+'"></head>');
 }
 function host(s,name,body,attrs=''){
  const re=new RegExp('(<div\\b[^>]*\\bid="'+name+'"[^>]*>)[\\s\\S]*?(</div>)','i');
  if(!re.test(s))throw Error('Missing host '+name);
  return s.replace(re,(_,a,b)=>a.replace(/\sdata-(?:team|competition)="[^"]*"/g,'').replace(/>$/,attrs+'>')+body+b);
 }
 function add(path,s,visible=true){out.set(path,s);if(visible)publicPaths.add(path);}
 function team(t,pro){
  const level=levels[t.rugby_category];
  const m=pro?t:(tm.get(key(t.team_id))||t),n=m.team_name||t.name,location=loc(m.city,m.state,m.country),member=recent.get(key(t.team_id)),cid=pro?family(t.competition_id):ck(member?.competition_id),c=pro?pc.get(cid):cc.get(cid),comp=c?.name||t.league||'',kind=pro?'Professional rugby team':t.rugby_category==='collegiate'?'Collegiate rugby team':'Rugby club';
  const title=heading(n,kind,location),desc=[n+' is a '+kind.toLowerCase()+(location?' based in '+location:'')+'.',comp?'Competition: '+comp+(!pro&&member?.division?' ('+(member.division==='D1'&&t.rugby_category==='club'&&['Australia','New Zealand'].includes(m.country)?'Premier':member.division)+')':'')+'.':'',m.stadium?'Recorded ground: '+m.stadium+'.':'','Explore WCR rankings and recorded results.'].filter(Boolean).join(' ');
  const path=pro?pp(t):cp(t),url=root+path,dir=level.teams,pre=pro?'':'../';
  const related=pro?[...new Set([...(d.professional.membership[t.team_id]||[]),cid])].filter(x=>pc.has(x)).map(x=>[pl(x),pc.get(x).name]):[...new Set(memberships.filter(x=>key(x.team_id)===key(t.team_id)).map(x=>ck(x.competition_id)))].filter(x=>cc.has(x)).map(x=>['../'+cl(x),cc.get(x).name]);
  const extra=pro?[]:ct.filter(x=>x!==t&&parent(x)===t).map(x=>[id(t.slug)+'.html?team='+encodeURIComponent(x.team_id),x.name]);
  const stats=t.played!=null?'Published team record: '+t.played+' played, '+(t.won??0)+' won, '+(t.drawn??0)+' drawn, '+(t.lost??0)+' lost.':'';
  const founded=/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(m.founded_date||'')?m.founded_date:'';
  const story=m.story_title&&m.story_text&&m.story_sources?'<h2>The club story · '+esc(m.story_title)+'</h2><p>'+esc(m.story_text)+'</p><p>'+m.story_sources.split(/\s*;\s*/).filter(u=>/^https?:\/\//i.test(u)).map((u,i)=>link(u,'Source '+(i+1))).join(' · ')+'</p>':'';
  const lineage=ct.find(x=>x.team_id===(t.predecessor_team_id||t.successor_team_id));
  const succession=lineage?'<p>Sporting succession (2024): '+link(id(lineage.slug)+'.html',lineage.name)+'. Competitive Elo continues across the transition; institutional results and titles remain separate.</p>':'';
  const body='<p>'+esc(desc)+'</p>'+story+succession+(founded?'<p>Founded: '+esc(founded)+(/^https?:\/\//i.test(m.founded_source||'')?' · '+link(m.founded_source,'Source'):'')+(m.founded_note?' · '+esc(m.founded_note):'')+'</p>':'')+(stats?'<p>'+esc(stats)+'</p>':'')+(t.rank!=null?'<p>Current published '+t.rugby_category+' WCR rank: '+esc(t.rank)+'.</p>':'')+(m.status==='historical'?'<p>Historical team; not in current rankings.</p>':'')+(related.length?'<h2>Recorded competitions</h2>'+links(related):'')+(extra.length?'<h2>Additional teams</h2>'+links(extra):'')+'<p>'+link(pre+dir,'Browse teams')+' · '+link(pre+level.results,'Results')+' · '+link(pre+'stadiums.html','Stadiums')+'</p>';
  const entity={'@type':'SportsTeam',name:n,url,sport:'Rugby union',description:desc};
  if(location)entity.location={'@type':'Place',name:location};
  if(/^https?:\/\//i.test(m.website||''))entity.sameAs=[m.website];
  return {title,desc,url,body:section(n,body),graph:[entity,breadcrumb(n,url,dir,level.label+' teams')]};
 }
 const memberIds=new Map();
 for(const m of memberships){
  const id=ck(m.competition_id);
  if(!memberIds.has(id))memberIds.set(id,new Set());
  memberIds.get(id).add(key(m.team_id));
 }
 function comp(c,pro){
  const level=levels[pro?'professional':c.rugby_category];
  const x=c.competition_id,n=c.name,region=pro?c.region:loc(c.city,c.state,c.country),cv=pro?d.professional.coverage[x]:null,url=root+(pro?pl(x):cl(x)),dir=level.competitions,pre=pro?'':'../';
  const title=heading(n,pro?'Professional rugby competition':'Rugby competition',region),desc=n+' rugby competition'+(region?' in '+region:'')+'. '+(pro?(cv?.matches?cv.matches+' recorded matches.':'Results coverage is not yet available.'):'Explore participating teams and recorded competition history.')+' WCR rankings, teams and results.';
  const members=pro?pt.filter(t=>family(t.competition_id)===x||(d.professional.membership[t.team_id]||[]).includes(x)):ct.filter(t=>memberIds.get(x)?.has(key(t.team_id)));
  const related=[...new Map(members.map(t=>pro?[pp(t),t.name]:['../'+cp(parent(t)),parent(t).name])).entries()].sort((a,b)=>a[1].localeCompare(b[1],'en'));
  const body='<p>'+esc(desc)+'</p>'+(c.description?'<p>'+esc(c.description)+'</p>':'')+(related.length?'<h2>Recorded teams</h2>'+links(related):'')+'<p>'+link(pre+dir,'Browse competitions')+' · '+link(pre+level.results+'?competition='+encodeURIComponent(x),'Results')+'</p>';
  return {title,desc,url,body:section(n,body),graph:[{'@type':'CollectionPage',name:n,url,description:desc,about:{'@type':'Thing',name:n}},breadcrumb(n,url,dir,level.label+' competitions')]};
 }
 const base=read('clubs/brothers.html'),league=read('leagues/aru-gallaher-shield.html'),proT=read('pro-club.html'),proC=read('pro-competition.html');
 for(const t of ct){
  const path=cp(t),p=parent(t);let s=read(path)||base.replace('data-slug="brothers"','data-slug="'+esc(t.slug)+'"');
  s=s.replace(refresh,'').replace(/<script\b[^>]*id="wcr-seo-redirect"[^>]*>[\s\S]*?<\/script>/gi,'');
  if(p!==t){
   const dest=id(p.slug)+'.html?team='+encodeURIComponent(t.team_id),allowed=ct.filter(x=>parent(x)===p).map(x=>x.team_id);
   const script='<script id="wcr-seo-redirect">(function(){const allowed='+json(allowed)+',requested=new URLSearchParams(location.search).get("team"),selected=allowed.includes(requested)?requested:'+json(t.team_id)+',target='+json(id(p.slug)+'.html')+'+(selected==='+json(p.team_id)+'?"":"?team="+encodeURIComponent(selected));location.replace(target+location.hash);})();</script>';
   s=host(s,'clubProfile',section(t.name,'<p>'+esc(t.name)+' is part of '+esc(p.name)+'. '+link(dest,'Open team profile')+'.</p>'));
   s=head(s,heading(t.name,'Rugby team profile'),t.name+' is available within the '+p.name+' WCR club profile.',root+cp(p));
   s=s.replace(/<\/head>/i,()=>script+'<meta http-equiv="refresh" content="0; url='+esc(dest)+'"></head>');
   add(path,s,false);redirects.set(path,cp(p));continue;
  }
  if(excluded(s))throw Error('Unexpected exclusion of flagship '+path);
  const a=team(t,false);add(path,nestedPage(head(host(s,'clubProfile',a.body),a.title,a.desc,a.url,a.graph),path,t.rugby_category,'teams'));
 }
 // Preserve the pre-rename Portland Jesters bookmark without a stale combined rank.
 const jesters=ci.get('orsu_jesters_prem');
 if(jesters && jesters.slug!=='orsu-jesters'){
  const path='clubs/orsu-jesters.html',target=cp(jesters),dest=id(jesters.slug)+'.html';
  add(path,'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Portland Jesters | WCR</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="'+root+target+'"><meta http-equiv="refresh" content="0;url='+dest+'"></head><body>'+link(dest,'Portland Jesters')+'</body></html>',false);
  redirects.set(path,target);
 }
 const usa=require('./usa-club.cjs').usaClub(cc,esc,link,tm,memberships);
 for(const c of cc.values()){
  if(c.competition_id==='sru-tooheys-new-cup'){
   const legacy=cl(c.competition_id),target=cl('sru-shute-shield');
   add(legacy,"<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Tooheys New Cup | WCR</title><meta name=\"robots\" content=\"noindex,follow\"><link rel=\"canonical\" href=\"https://www.worldclubrugby.com/leagues/sru-shute-shield.html\"><script>(function(){const target=new URL(\"sru-shute-shield.html\",location.href);target.search=location.search;target.searchParams.set(\"division\",\"Tooheys\");target.hash=location.hash;location.replace(target.href);})();</script><noscript><meta http-equiv=\"refresh\" content=\"0;url=sru-shute-shield.html?division=Tooheys\"></noscript></head><body><p>Browse the <a href=\"sru-shute-shield.html?division=Tooheys\">Tooheys New Cup tab of Sydney Premiership Shute Shield</a>.</p></body></html>",false);redirects.set(legacy,target);continue;
  }
  const path=cl(c.competition_id),a=comp(c,false);let s=read(path)||league.replaceAll('aru-gallaher-shield',c.competition_id)
    .replace(/<h2 id="competitionName">[^<]*<\/h2>/,()=>'<h2 id="competitionName">'+esc(c.name)+'</h2>');
  if(excluded(s))throw Error('Unexpected public competition exclusion '+path);
  // Static content remains accessible even when the interactive league UI fails.
  // Native disclosure limits duplication of the interactive team table.
  const fallback=a.body.replace('<h2>Recorded teams</h2>','<details><summary>Recorded teams</summary>').replace('</ul>','</ul></details>');
  if(usa.ids.has(c.competition_id))s=usa.profile(s,c,fallback);
  else s=s.replace(/<!-- WCR SEO COMPETITION -->[\s\S]*?<!-- \/WCR SEO COMPETITION -->/g,'').replace(/(<main\b[^>]*>)/i,(_,tag)=>tag+'<!-- WCR SEO COMPETITION -->'+fallback+'<!-- /WCR SEO COMPETITION -->');
  add(path,nestedPage(head(s,a.title,a.desc,a.url,a.graph),path,c.rugby_category,'competitions'));
 }
 const championshipLegacy=cl('craa-d1aa-national-championship'),championshipTarget=cl('craa-d1a-national-championship');
 add(championshipLegacy,"<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>CRAA D1AA National Championship | WCR</title><meta name=\"robots\" content=\"noindex,follow\"><link rel=\"canonical\" href=\"https://www.worldclubrugby.com/leagues/craa-d1a-national-championship.html\"><meta http-equiv=\"refresh\" content=\"0;url=craa-d1a-national-championship.html#d1aa\"></head><body><p>The CRAA D1AA championship has moved to the <a href=\"craa-d1a-national-championship.html#d1aa\">D1AA tab of the CRAA National Championship XVs</a>.</p></body></html>",false);redirects.set(championshipLegacy,championshipTarget);
 // NCR is one public competition; preserve existing division URLs as deep links.
 const ncrTarget=cl('ncr-xvs-nationals-d1');
 for(const division of ['d1aa','d2','d3']){
  const legacy=cl('ncr-xvs-nationals-'+division),title='NCR '+division.toUpperCase()+' National Championship',dest='ncr-xvs-nationals-d1.html#'+division;
  add(legacy,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' | WCR</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="'+root+ncrTarget+'"><meta http-equiv="refresh" content="0;url='+dest+'"></head><body><p>The '+esc(title)+' has moved to the <a href="'+dest+'">'+esc(division.toUpperCase())+' tab of the NCR National Championship XVs</a>.</p></body></html>',false);redirects.set(legacy,ncrTarget);
 }
 // Keep internal/archive-only league pages accessible but never index them.
 for(const x of archives){
  const path=cl(x);
  if(x==='usa-michigan-historical-xvs'){
   add(path,"<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Club competitions | WCR</title><meta name=\"robots\" content=\"noindex,follow\"><link rel=\"canonical\" href=\"https://www.worldclubrugby.com/club-competitions.html\"><meta http-equiv=\"refresh\" content=\"0;url=../club-competitions.html\"></head><body><p>This archive is no longer a standalone competition. <a href=\"../club-competitions.html\">Browse club competitions</a>.</p></body></html>\n",false);
   continue;
  }
  const source=read(path),page=source&&nestedPage(source,path,'collegiate','competitions');
  if(page){
  if(/<meta\b(?=[^>]*name=["']robots["'])(?=[^>]*content=["'][^"']*noindex)[^>]*>/i.test(page))add(path,page,false);
  else add(path,page.replace(robots,'').replace(/<\/head>/i,'<meta name="robots" content="noindex,follow"></head>'),false);
  }
 }
 for(const t of pt){const a=team(t,true),s=host(proT.replace(robots,''),'clubProfile',a.body,' data-team="'+esc(t.team_id)+'"');add(pp(t),marker(head(s,a.title,a.desc,a.url,a.graph)));}
 for(const c of pc.values()){const a=comp(c,true),s=host(proC.replace(robots,''),'proCompetitionHome',a.body,' data-competition="'+esc(c.competition_id)+'"');add(pl(c.competition_id),marker(head(s,a.title,a.desc,a.url,a.graph)));}
 for(const [path,template,h,dir,label] of [['pro-club.html',proT,'clubProfile','pro-clubs.html','Professional teams'],['pro-competition.html',proC,'proCompetitionHome','pro-competitions.html','Professional competitions']]){
  let s=host(template,h,section(label,'<p>'+link(dir,'Browse '+label.toLowerCase())+'</p>'));
  s=s.replace(robots,'').replace(/<\/head>/i,'<meta name="robots" content="noindex,follow"></head>');
  add(path,marker(head(s,label+' lookup | WCR','Legacy WCR profile lookup. Browse '+label.toLowerCase()+'.',root+path)),false);
 }
 const directories=[
  ...['club','collegiate'].flatMap(category=>{
   const level=levels[category];
   return [
    [level.teams,ct.filter(t=>t.rugby_category===category&&parent(t)===t).map(t=>[cp(t),t.name]),level.label+' teams'],
    [level.competitions,[...cc.values()].filter(c=>c.rugby_category===category&&!['aru-gallaher-shield','sru-tooheys-new-cup'].includes(c.competition_id)).map(c=>[cl(c.competition_id),c.name]),level.label+' competitions']
   ];
  }),
  ['pro-clubs.html',pt.map(t=>[pp(t),t.name]),'Professional teams'],
  ['pro-competitions.html',[...pc.values()].map(c=>[pl(c.competition_id),c.name]),'Professional competitions']
 ];
 for(const [path,items,label] of directories){
  let s=read(path);if(!s)continue;
  if(path==='club-competitions.html'){
   s=s.replace(/<!-- USA XVS -->[\s\S]*?<!-- \/USA XVS -->/g,'')
      .replace(/(id="competitionGrid"[^>]*>[\s\S]*?<\/div>)/,tag=>tag+'<!-- USA XVS -->'+usa.directory()+'<!-- /USA XVS -->');
  }
  const block='<!-- WCR SEO DIRECTORY --><details class="section"><summary>Browse all '+esc(label.toLowerCase())+'</summary>'+links(items.sort((a,b)=>a[1].localeCompare(b[1],'en')))+'</details><!-- /WCR SEO DIRECTORY -->';
  add(path,marker(s.replace(/<!-- WCR SEO DIRECTORY -->[\s\S]*?<!-- \/WCR SEO DIRECTORY -->/g,'').replace(/<\/main>/i,()=>block+'</main>')));
 }
 for(const path of listRoot.filter(x=>x.endsWith('.html')&&!out.has(x)&&!x.startsWith('pro-team-')&&!x.startsWith('pro-league-'))){const s=read(path);if(s)out.set(path,/assets\/(?:levels|profile|pro-competition-map|pro-data)\.js/.test(s)?marker(s):s);}
 for(const [path,s] of out)if(!path.includes('/'))out.set(path,rootPage(s,path));
 // Validate the exact generated HTML, not only the data used to construct it.
 const titles=new Set(),descs=new Set();
 for(const path of publicPaths){
  if(!/^(clubs\/|leagues\/|pro-team-|pro-league-)/.test(path))continue;
  const s=out.get(path),title=s.match(/<title>([\s\S]*?)<\/title>/i)?.[1],desc=s.match(/<meta name="description" content="([^"]*)">/)?.[1];
  if(!title||!desc||titles.has(title)||descs.has(desc)||excluded(s)||!s.includes('<link rel="canonical" href="'+root+path+'">')||!s.includes('data-wcr-seo="true"'))throw Error('Invalid/duplicate SEO profile '+path);
  titles.add(title);descs.add(desc);
  const graph=JSON.parse(s.match(/<script type="application\/ld\+json" id="wcr-seo-jsonld">([\s\S]*?)<\/script>/)[1]);
  if(graph['@graph'].length!==2)throw Error('Invalid structured data '+path);
 }
 for(const [path,target] of redirects)if(!publicPaths.has(target)||!excluded(out.get(path)))throw Error('Broken team redirect '+path);
 return {out,publicPaths,redirects};
}

async function main(){
 const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
 const base=path.resolve(__dirname,'..'),read=p=>{try{return fs.readFileSync(path.join(base,p),'utf8');}catch(e){if(e.code==='ENOENT')return null;throw e;}};
 const summary=JSON.parse(read('data/summary.json'));
 const rootFiles=fs.readdirSync(base);
 const result=generate(summary,read,rootFiles);
 await require('./profile-feeds.cjs').publish(result.out,read);
 if(process.argv.includes('--verify')){
  for(const [p,s] of result.out)assert.equal(read(p),s,'SEO generator not idempotent: '+p);
  const xml=read('sitemap.xml'),urls=new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]));
  for(const p of result.publicPaths)assert(urls.has('https://www.worldclubrugby.com/'+p),'Missing public URL: '+p);
  for(const p of [...result.redirects.keys(),'pro-club.html','pro-competition.html','leagues/craa-d1a-pac.html','leagues/usa-collegiate-pending.html','leagues/usa-michigan-historical-xvs.html'])assert(!urls.has('https://www.worldclubrugby.com/'+p),'Excluded URL in sitemap: '+p);
  for(const url of urls){const p=url.replace('https://www.worldclubrugby.com/','')||'index.html',s=read(decodeURIComponent(p));assert(s,'Missing sitemap page '+p);assert(!/<meta\b(?=[^>]*name=["']robots["'])(?=[^>]*content=["'][^"']*noindex)[^>]*>/i.test(s)&&!/<meta\b(?=[^>]*http-equiv=["']refresh["'])[^>]*>/i.test(s),'Non-indexable sitemap URL '+p);assert(s.includes('<link rel="canonical" href="'+url+'">'),'Canonical mismatch '+p);}
  console.log('PASS SEO: '+result.publicPaths.size+' public profiles/directories, '+result.redirects.size+' legacy team redirects, '+urls.size+' sitemap URLs');
 }else{
  for(const [p,s] of result.out){const target=path.join(base,p);fs.mkdirSync(path.dirname(target),{recursive:true});if(read(p)!==s)fs.writeFileSync(target,s,'utf8');}
  console.log('Generated SEO for '+result.publicPaths.size+' public profiles/directories and '+result.redirects.size+' redirects');
 }
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={generate};
