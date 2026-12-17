"use strict";
(function(root){
 const divisions=["d1","d1aa","d2","d3"],id=d=>"ncr-xvs-nationals-"+d;
 const label=d=>d.toUpperCase(),key=v=>String(v??"").trim().toLowerCase();
 const score=v=>v===null||v===undefined||v===""?NaN:Number(v);
 const date=m=>{const d=String(m.date_utc||"");return /^\d{2}\/\d{2}\/\d{4}$/.test(d)?d.split("/").reverse().join("-"):d.slice(0,10);};
 const order=(a,b)=>date(a).localeCompare(date(b))||String(a.match_id).localeCompare(String(b.match_id));
 const isFinal=m=>["NATIONAL_FINAL","NATIONAL_CHAMPIONSHIP_FINAL"].includes(m.match_type)||m.is_grand_final===true||/^(true|1)$/i.test(String(m.is_grand_final));
 const winner=m=>{
  if(!m||m.rating_eligible===false||m.match_status&&!["played","scored-forfeit"].includes(m.match_status))return "";
  const h=score(m.home_score),a=score(m.away_score);
  return !Number.isFinite(h)||!Number.isFinite(a)?"":h>a?key(m.home_team_id):a>h?key(m.away_team_id):"";
 };
 const belongs=(m,d)=>m.competition_id===id(d)||(m.competition_associations||[]).some(a=>a.competition_id===id(d))||(!m.competition_id&&m.league_id==="NCR XVs National Championship"+(d==="d1"?"":" "+label(d)));
 const seasons=(matches,d)=>[...new Set(matches.filter(m=>belongs(m,d)).map(m=>String(m.season??"")).filter(Boolean))].sort((a,b)=>b.localeCompare(a,"en",{numeric:true}));
 const round=m=>{
  if(isFinal(m))return 3;
  if(m.match_type!=="NATIONAL_PLAYOFF")return -1;
  const r=key(m.source_round);
  if(/^(first round|round of 16)\b/.test(r))return 0;
  if(/^(national )?quarterfinal\b/.test(r))return 1;
  if(/^(national )?semifinal\b/.test(r))return 2;
  return -1;
 };
 const playIn=m=>m.match_type==="NATIONAL_PLAYOFF"&&/^play[ -]in\b/i.test(m.source_round||"");
 const placement=m=>["BOWL","THIRD_PLACE"].includes(m.match_type);
 function seasonBracket(matches,d,season){
  const rows=matches.filter(m=>belongs(m,d)&&String(m.season)===String(season)).slice().sort(order);
  const finalRows=rows.filter(isFinal),final=finalRows.length===1?finalRows[0]:null;
  const rounds=[Array(8).fill(null),Array(4).fill(null),Array(2).fill(null),Array(1).fill(null)],used=new Set();
  // Use explicit source rounds and recorded winner-to-participant progression.
  // Historic rows without rounds are shown chronologically, never assigned an invented round.
  const hasRounds=rows.some(m=>round(m)>=0&&!isFinal(m));
  function place(m,r,i){
   rounds[r][i]={match:m};used.add(m.match_id);
   if(!r)return;
   [m.home_team_id,m.away_team_id].forEach((team,j)=>{
    const candidates=rows.filter(x=>round(x)===r-1&&!used.has(x.match_id)&&winner(x)===key(team)&&date(x)<date(m));
    if(candidates.length===1)place(candidates[0],r-1,i*2+j);
    else if(team)rounds[r-1][i*2+j]={team};
   });
  }
  if(final&&hasRounds)place(final,3,0);
  const unplaced=rows.filter(m=>!used.has(m.match_id));
  return {rows,final,champion:winner(final),rounds,hasBracket:!!final&&hasRounds,
   playIns:unplaced.filter(playIn),placements:unplaced.filter(placement),
   other:unplaced.filter(m=>!playIn(m)&&!placement(m))};
 }
 function render(b,season,division,data,xvn,formatDate){
  const esc=xvn.escape,team=id=>{const t=data.byId.get(xvn.key(id)),name=esc(xvn.teamName(data,id));return t?.slug?'<a href="../clubs/'+encodeURIComponent(t.slug)+'.html">'+name+'</a>':name;};
  function card(m){
   const w=winner(m),line=(id,s)=>'<div class="nat-team'+(w&&w===key(id)?' nat-winner':'')+'"><span>'+team(id)+'</span><strong>'+esc(Number.isFinite(score(s))?String(s):"—")+'</strong></div>';
   let status="";
   if(!Number.isFinite(score(m.home_score))||!Number.isFinite(score(m.away_score)))status="Score not recorded";
   else if(m.rating_eligible===false)status="Recorded result · not ranking eligible";
   return '<article class="nat-match'+(isFinal(m)?' nat-final':'')+'" data-match-id="'+esc(m.match_id)+'"><time>'+esc(formatDate(m.date_utc))+'</time>'+(m.source_round?'<small class="nat-round">'+esc(m.source_round)+'</small>':'')+line(m.home_team_id,m.home_score)+line(m.away_team_id,m.away_score)+(status?'<small class="nat-status">'+esc(status)+'</small>':'')+'</article>';
  }
  if(!b.rows.length)return '<p class="empty">No championship matches recorded for this division and season.</p>';
  let html=b.champion?'<div class="nat-champion"><span>National champion · '+esc(season)+'</span><strong>'+team(b.champion)+'</strong></div>':'<p class="nat-note">National champion not confirmed in the recorded results for this season.</p>';
  if(b.hasBracket){
   html+='<p class="nat-note">Follow the arrows to see each recorded winner advance. Scroll horizontally on smaller screens.</p><div class="nat-scroll" role="region" aria-label="'+esc(label(division))+' national championship knockout bracket" tabindex="0"><div class="nat-grid">';
   ["Round of 16","Quarterfinals","Semifinals","Final"].forEach((heading,r)=>{
    html+='<h3 style="grid-column:'+(r*2+1)+';grid-row:1">'+heading+'</h3>';
    const span=2**r;
    b.rounds[r].forEach((node,i)=>{
     if(!node)return;
     const content=node.match?card(node.match):'<div class="nat-bye"><small>Earlier result not recorded</small><strong>'+team(node.team)+'</strong></div>';
     html+='<div class="nat-slot" style="grid-column:'+(r*2+1)+';grid-row:'+(2+i*span)+' / span '+span+'">'+content+'</div>';
    });
    if(r<3){
     const lines=b.rounds[r].map((node,i)=>{
      if(!node||!b.rounds[r+1][Math.floor(i/2)]?.match)return "";
      const y=(i+.5)*span*100,target=(Math.floor(i/2)+.5)*span*200;
      return '<path d="M0 '+y+' H22 V'+target+' H42"/>';
     }).join("");
     const arrows=b.rounds[r+1].map((node,i)=>{
      if(!node?.match||!b.rounds[r].slice(i*2,i*2+2).some(Boolean))return "";
      const y=(i+.5)*span*200;return '<path d="M35 '+(y-5)+' L42 '+y+' L35 '+(y+5)+'"/>';
     }).join("");
     html+='<svg class="nat-connectors" aria-hidden="true" viewBox="0 0 44 800" preserveAspectRatio="none" style="grid-column:'+(r*2+2)+';grid-row:2 / span 8">'+lines+arrows+'</svg>';
    }
   });
   html+='</div></div>';
  }else{
   html+='<p class="nat-note">Historical archive coverage is incomplete or round labels are unavailable. Recorded matches are shown without assuming missing rounds.</p>';
  }
  const venue=b.final&&[b.final.venue_name,b.final.city].filter(Boolean).map(esc).join(", ");
  if(venue)html+='<p>Final venue: '+venue+'</p>';
  function list(title,rows){if(rows.length)html+='<section class="nat-ncr-results"><h3>'+title+'</h3><div class="nat-ncr-results-grid">'+rows.map(card).join("")+'</div></section>';}
  list("Play-in matches",b.playIns);
  list(b.hasBracket?"Additional recorded playoff matches":"Recorded championship matches",b.other);
  list("Bowl and placement matches",b.placements);
  return html;
 }
 function mount(){
  const select=document.getElementById("nationalSeason"),out=document.getElementById("nationalBracket"),heading=document.getElementById("nationalDivisionTitle"),tabs=[...document.querySelectorAll("[data-ncr-division]")];
  if(!select||!out||!heading||!tabs.length)return;
  root.XVN.load("../",{includeUnratedMatches:true}).then(data=>{
   let division;
   function draw(){out.innerHTML=render(seasonBracket(data.matches,division,select.value),select.value,division,data,root.XVN,root.WCRMatchStore.formatResultDate);}
   function switchDivision(){
    const requested=root.location.hash.slice(1).toLowerCase(),next=divisions.includes(requested)?requested:"d1",old=select.value;
    division=next;
    for(const tab of tabs){if(tab.dataset.ncrDivision===division)tab.setAttribute("aria-current","true");else tab.removeAttribute("aria-current");}
    heading.textContent="NCR "+label(division)+" XVs National Championship";
    const available=seasons(data.matches,division);
    select.innerHTML=available.map(s=>'<option value="'+root.XVN.escape(s)+'">'+root.XVN.escape(s)+'</option>').join("");
    select.value=available.includes(old)?old:available[0]||"";
    select.disabled=!available.length;draw();
   }
   select.addEventListener("change",draw);root.addEventListener("hashchange",switchDivision);switchDivision();
  }).catch(e=>{out.textContent=e.message;});
 }
 root.WCRNCRBracket={divisions,id,belongs,seasons,seasonBracket,render};
 if(typeof document!=="undefined")mount();
})(typeof window==="undefined"?globalThis:window);
