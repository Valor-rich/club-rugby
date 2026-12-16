"use strict";
(function(root){
const competition="craa-d1aa-national-championship";
const key=id=>String(id??"").trim().toLowerCase();
const score=v=>v===null||v===undefined||v===""?NaN:Number(v);
const winner=m=>score(m.home_score)>score(m.away_score)?key(m.home_team_id):score(m.away_score)>score(m.home_score)?key(m.away_team_id):"";
const isFinal=m=>["NATIONAL_FINAL","NATIONAL_CHAMPIONSHIP_FINAL"].includes(m.match_type)||m.is_grand_final===true||/^(true|1)$/i.test(String(m.is_grand_final));
const belongs=m=>m.competition_id===competition||m.league_id==="CRAA D1AA National Championship"||m.league_id==="CRAA National Championship XVs D1AA"||(m.competition_associations||[]).some(a=>a.competition_id===competition);
const date=m=>{const d=String(m.date_utc||"");return /^\d{2}\/\d{2}\/\d{4}$/.test(d)?d.split("/").reverse().join("-"):d.slice(0,10);};
function seasonBracket(matches,season){
 const rows=matches.filter(m=>belongs(m)&&String(m.season)===String(season)).slice().sort((a,b)=>date(a).localeCompare(date(b))||String(a.match_id).localeCompare(String(b.match_id)));
 const finals=rows.filter(isFinal),final=finals.length===1?finals[0]:null,next=new Map();
 for(const m of rows){const w=winner(m);if(!w||isFinal(m))continue;const later=rows.filter(n=>date(n)>date(m)&&[key(n.home_team_id),key(n.away_team_id)].includes(w));if(later.length&&later.filter(n=>date(n)===date(later[0])).length===1)next.set(m.match_id,later[0]);}
 return {rows,final,champion:final?winner(final):"",next};
}
function mount(){
 const select=document.getElementById("nationalD1AASeason"),out=document.getElementById("nationalD1AABracket"),a=document.getElementById("championshipD1A"),aa=document.getElementById("championshipD1AA");
 if(!select||!out||!a||!aa)return;
 function switchTab(){const d1aa=root.location.hash.toLowerCase()==="#d1aa";a.hidden=d1aa;aa.hidden=!d1aa;for(const [id,active] of [["championshipD1ATab",!d1aa],["championshipD1AATab",d1aa]]){const tab=document.getElementById(id);if(active)tab.setAttribute("aria-current","true");else tab.removeAttribute("aria-current");}}
 root.addEventListener("hashchange",switchTab);switchTab();
 XVN.load("../").then(data=>{
  const esc=XVN.escape,matches=data.matches.filter(belongs),seasons=[...new Set(matches.map(m=>String(m.season)))].sort((a,b)=>Number(b)-Number(a));
  select.innerHTML=seasons.map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join("");
  const team=id=>{const t=data.byId.get(XVN.key(id)),name=esc(XVN.teamName(data,id));return t?.slug?'<a href="../clubs/'+encodeURIComponent(t.slug)+'.html">'+name+'</a>':name;};
  function card(m){const h=score(m.home_score),a=score(m.away_score),line=(id,s,win)=>'<div class="nat-team'+(win?' nat-winner':'')+'"><span>'+team(id)+'</span><strong>'+esc(Number.isFinite(s)?String(s):"—")+'</strong></div>';return '<article class="nat-match'+(isFinal(m)?' nat-final':'')+'"><time>'+esc(root.WCRMatchStore.formatResultDate(m.date_utc))+'</time>'+line(m.home_team_id,h,h>a)+line(m.away_team_id,a,a>h)+'</article>';}
  function draw(){
   const b=seasonBracket(matches,select.value);
   if(!b.rows.length){out.innerHTML='<p class="empty">No D1AA championship matches recorded.</p>';return;}
   let html=b.champion?'<div class="nat-champion"><span>National champion · '+esc(select.value)+'</span><strong>'+team(b.champion)+'</strong></div>':'<p class="nat-note">National final not recorded. Only documented playoff games and winners are shown; the round and next fixture are not assumed.</p>';
   html+='<div class="nat-scroll" role="region" aria-label="D1AA recorded knockout bracket" tabindex="0"><div class="nat-d1aa-stage"><div class="nat-d1aa-head"><h3>Recorded playoff matches</h3><span></span><h3>Winner / recorded progression</h3></div>';
   for(const m of b.rows){const w=winner(m),n=b.next.get(m.match_id);const result=n?'<small>Next recorded match</small>'+card(n):w?'<small>'+(isFinal(m)?'Recorded champion':'Winner · next round not recorded')+'</small><strong>'+team(w)+'</strong>':'<small>No confirmed winner</small>';html+='<div class="nat-d1aa-row">'+card(m)+'<svg class="nat-d1aa-arrow" viewBox="0 0 44 30" aria-hidden="true"><path d="M1 15 H40 M34 9 L40 15 L34 21"/></svg><div class="nat-bye">'+result+'</div></div>';}
   out.innerHTML=html+'</div></div>';
  }
  select.addEventListener("change",draw);draw();
 }).catch(e=>{out.textContent=e.message;});
}
root.WCRD1AABracket={seasonBracket};if(typeof document!=="undefined")mount();
})(typeof window==="undefined"?globalThis:window);
