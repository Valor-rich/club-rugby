'use strict';

// Shared routes for static navigation, directory links and profile breadcrumbs.
const levels={
 professional:{label:'Pro',icon:'pro.png',rankings:'pro-rankings.html',competitions:'pro-competitions.html',results:'pro-results.html',teams:'pro-clubs.html',
  captions:{rankings:'Professional rankings',competitions:'Professional leagues and cups',results:'Professional results',teams:'Clubs and franchises'}},
 club:{label:'Club',icon:'club.png?v=20261221',rankings:'rankings.html',competitions:'club-competitions.html',results:'club-results.html',teams:'club-directory.html',
  captions:{rankings:'Senior club rankings',competitions:'Club leagues and cups',results:'Senior club results',teams:'Senior rugby clubs'}},
 collegiate:{label:'Collegiate',icon:'collegiate.png',rankings:'collegiate-rankings.html',competitions:'collegiate-competitions.html',results:'collegiate-results.html',teams:'collegiate-directory.html',
  captions:{rankings:'College and university rankings',competitions:'Conferences and championships',results:'College and university results',teams:'Colleges and universities'}}
};
const general={rankings:'rankings.html',competitions:'competitions.html',results:'results.html',teams:'clubs.html'};
const landing={'index.html':'rankings','about.html':'rankings','competitions.html':'competitions','results.html':'results','clubs.html':'teams'};
function tabs(section,active){
 const links=Object.entries(levels).map(([id,level])=>{
  const selected=id===active;
  return '<a class="wcr-choice '+level.label.toLowerCase()+(selected?' selected" aria-current="page':'')+'" href="'+level[section]+'">'+
   '<span class="wcr-choice-icon" aria-hidden="true"><img src="assets/wcr-'+level.icon+'" alt="" width="96" height="96"></span>'+
   '<span><strong><span class="wcr-prefix">WCR </span>'+level.label+'</strong><small>'+level.captions[section]+'</small></span>'+
   '<span class="wcr-arrow" aria-hidden="true">→</span></a>';
 });
 return '<nav class="wcr-choices" aria-label="Choose rugby level">\n'+links.join('\n')+'\n</nav>';
}
function navigation(source,path,category,section){
 const level=levels[category]||general,prefix=path.includes('/')?'../':'';
 const items={home:'index.html',rankings:level.rankings,competitions:level.competitions,results:level.results,teams:level.teams,stadiums:'stadiums.html',news:'news.html',about:'about.html'};
 const links=Object.entries(items).map(([key,href])=>{
  const current=path===href,active=current||section===key;
  return '<a href="'+prefix+href+'"'+(active?' class="active"':'')+(current?' aria-current="page"':'')+'>'+key[0].toUpperCase()+key.slice(1)+'</a>';
 });
 return source.replace(/<nav class="navlinks">[\s\S]*?<\/nav>/,'<nav class="navlinks">'+links.join('')+'</nav>')
  .replace(/<body(?: data-wcr-category="[^"]+")?>/,category?'<body data-wcr-category="'+category+'">':'<body>')
  .replace(/(assets\/(?:profile|match-store|team-data|levels|home|clubs|rankings|league|results)\.(?:js|css))(?:\?v=[^"]*)?"/g,'$1?v=20261221-ladders"')
  .replace(/(assets\/competitions\.js)(?:\?v=[^"]*)?"/g,'$1?v=20270102-directory"')
  .replace(/Global club rankings · Competitions · Results · Club profiles|Professional · Club &amp; collegiate rankings · Results · Stadiums/g,'Pro · Club · Collegiate · Results · Stadiums');
}
function rootPage(s,path){
 let category,section;
 for(const [id,level] of Object.entries(levels)){
  for(const key of Object.keys(general))if(level[key]===path){category=id;section=key;}
 }
 if(path==='pro-club.html'||path==='pro-competition.html'||/^pro-(team|league)-/.test(path)){
  category='professional';
  section=/^pro-(club|team)/.test(path)?'teams':'competitions';
 }
 const group=landing[path]||section;
 if(group&&(!category||levels[category][group]===path)){
  const pattern=/<nav class="wcr-choices"[^>]*>[\s\S]*?<\/nav>/;
  if(!pattern.test(s))throw Error('Missing ladder links in '+path);
  s=s.replace(pattern,tabs(group,category));
 }
 return navigation(s,path,category,section);
}
function nestedPage(s,path,category,section){
 const level=levels[category];
 s=navigation(s,path,category,section);
 if(section==='teams'){
  const back='<a class="text-link" data-wcr-back href="../'+level.teams+'">← '+level.label+' teams</a>';
  return s.replace(/<a class="text-link" data-wcr-back[^>]*>[^<]*<\/a>/g,'')
   .replace(/(<main\b[^>]*>)/,'$1'+back);
 }
 s=s.replace(/<th>(?:Global|Club|Collegiate) rank<\/th>/g,'<th>'+level.label+' rank</th>')
  .replace(/href="\.\.\/(?:club-|collegiate-)?competitions.html">← [^<]*competitions<\/a>/g,'href="../'+level.competitions+'">← '+level.label+' competitions</a>');
 if(category==='collegiate')s=s.replaceAll('Participating clubs','Participating teams').replaceAll('<th>Club</th>','<th>Team</th>').replaceAll('Loading club membership','Loading team membership');
 return s;
}
module.exports={levels,rootPage,nestedPage};
