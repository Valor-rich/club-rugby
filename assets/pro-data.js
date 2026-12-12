/* Compatibility view for professional URLs; no separate data or ranking engine. */
(function(root){
 const rating=elo=>100/(1+10**((1500-elo)/400));
 const ranked=data=>data.teams.filter(t=>t.rank!=null).sort((a,b)=>a.rank-b.rank);
 async function load({includeHistory=true}={}){
  const {summary,teams,matches,matchCount}=await root.WCRMatchStore.view('',{category:'professional',includeMatches:true,includeHistory});
  return {...summary.professional,teams,matches,match_count:matchCount};
 }
 async function loadSummary(){
  const {summary,teams,matchCount}=await root.WCRMatchStore.view('',{category:'professional'});
  return {...summary.professional,teams,match_count:matchCount};
 }
 root.WCRPro={rating,ranked,load,loadSummary};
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
