/* Compatibility view for professional URLs; no separate data or ranking engine. */
(function(root){
 const rating=elo=>100/(1+10**((1500-elo)/400));
 // Public competition families; preserve original competition IDs on match rows.
 const family=id=>['french-first-division','top-16'].includes(id)?'top-14':/^super-rugby(?:-|$)/.test(id||'')?'super-rugby-pacific':id;
 const ranked=data=>data.teams.filter(t=>t.rank!=null).sort((a,b)=>a.rank-b.rank);
 async function load({includeHistory=true}={}){
  const {summary,teams,matches,matchCount}=await root.WCRMatchStore.view('',{category:'professional',includeMatches:true,includeHistory});
  return {...summary.professional,teams,matches,match_count:matchCount};
 }
 async function loadSummary(){
  const {summary,teams,matchCount}=await root.WCRMatchStore.view('',{category:'professional'});
  return {...summary.professional,teams,match_count:matchCount};
 }
 const routes=()=>root.document?.documentElement?.dataset?.wcrSeoRoutes==='true';
 const teamPath=id=>routes()?'pro-team-'+encodeURIComponent(id)+'.html':'pro-club.html?team='+encodeURIComponent(id);
 const competitionPath=id=>routes()?'pro-league-'+encodeURIComponent(family(id))+'.html':'pro-competition.html?competition='+encodeURIComponent(family(id));
 root.WCRPro={rating,ranked,load,loadSummary,family,teamPath,competitionPath,routes};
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
