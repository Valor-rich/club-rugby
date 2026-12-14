"use strict";
function championshipBracket(rows,season){
 const key=id=>String(id||"").trim().toLowerCase();
 const score=v=>v===null||v===undefined||v===""?NaN:Number(v);
 const winner=m=>score(m.home_score)>score(m.away_score)?key(m.home_team_id):score(m.away_score)>score(m.home_score)?key(m.away_team_id):"";
 const date=m=>{const d=String(m.date_utc||"");return /^\d{2}\/\d{2}\/\d{4}$/.test(d)?d.split("/").reverse().join("-"):d.slice(0,10);};
 const flag=m=>m.is_grand_final===true||/^(true|1)$/i.test(String(m.is_grand_final));
 const sorted=rows.slice().sort((a,b)=>date(a).localeCompare(date(b))||String(a.match_id).localeCompare(String(b.match_id)));
 const final=sorted.find(m=>["NATIONAL_FINAL","NATIONAL_CHAMPIONSHIP_FINAL"].includes(m.match_type)||flag(m));
 const rounds=[Array(8).fill(null),Array(4).fill(null),Array(2).fill(null),Array(1).fill(null)];
 const used=new Set();const byes=new Set(["navy_uni","lindenwood_uni","saint_marys_uni","central_washington_uni"]);
 function place(m,r,i){
  rounds[r][i]={match:m};used.add(m.match_id);
  if(!r)return;
  [m.home_team_id,m.away_team_id].forEach((id,j)=>{
   const child=sorted.slice().reverse().find(x=>x!==final&&!used.has(x.match_id)&&winner(x)===key(id)&&date(x)<date(m));
   if(child)place(child,r-1,i*2+j);
   else rounds[r-1][i*2+j]={team:id,bye:r===1&&String(season)==="2023"&&byes.has(key(id))};
  });
 }
 if(final)place(final,3,0);
 return {rounds,final,champion:final?winner(final):"",unplaced:sorted.filter(x=>!used.has(x.match_id))};
}
function runChampionship(){
 const select=document.getElementById("nationalSeason"),out=document.getElementById("nationalBracket");
 if(!select||!out)return;
 XVN.load("../").then(data=>{
  const esc=XVN.escape,comp="CRAA D1A National Championship";
  const matches=data.matches.filter(m=>m.league_id===comp&&(["NATIONAL_PLAYOFF","NATIONAL_FINAL","NATIONAL_CHAMPIONSHIP_FINAL"].includes(m.match_type)||m.is_grand_final===true));
  const seasons=[...new Set(matches.map(m=>String(m.season)))].sort((a,b)=>Number(b)-Number(a));
  select.innerHTML=seasons.map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join("");
  const team=id=>{const t=data.byId.get(XVN.key(id)),name=esc(XVN.teamName(data,id));return t?.slug?'<a href="../clubs/'+encodeURIComponent(t.slug)+'.html">'+name+'</a>':name;};
  function card(m,final=false){
   const h=Number(m.home_score),a=Number(m.away_score);
   const line=(id,s,win)=>'<div class="nat-team'+(win?' nat-winner':'')+'"><span>'+team(id)+'</span><strong>'+esc(String(s))+'</strong></div>';
   return '<article class="nat-match'+(final?' nat-final':'')+'"><time>'+esc(window.WCRMatchStore.formatResultDate(m.date_utc))+'</time>'+line(m.home_team_id,m.home_score,h>a)+line(m.away_team_id,m.away_score,a>h)+'</article>';
  }
  function draw(){
   const rows=matches.filter(m=>String(m.season)===select.value),b=championshipBracket(rows,select.value);
   if(!rows.length){out.innerHTML='<p class="empty">No championship results recorded.</p>';return;}
   let html=b.champion?'<div class="nat-champion"><span>National champion · '+esc(select.value)+'</span><strong>'+team(b.champion)+'</strong></div>':'<p>National final not recorded.</p>';
   if(b.final){
    html+='<p class="nat-note">Follow the arrows to see each winner advance. Scroll horizontally on smaller screens.</p><div class="nat-scroll" role="region" aria-label="National championship knockout bracket" tabindex="0"><div class="nat-grid">';
    ["Round of 16","Quarterfinals","Semifinals","Final"].forEach((label,r)=>{
     html+='<h3 style="grid-column:'+(r*2+1)+';grid-row:1">'+label+'</h3>';
     const span=2**r;
     b.rounds[r].forEach((node,i)=>{
      if(!node)return;
      const content=node.match?card(node.match,r===3):'<div class="nat-bye"><small>'+(node.bye?'First-round bye':'Earlier result not recorded')+'</small><strong>'+team(node.team)+'</strong></div>';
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
    const venue=[b.final.venue_name,b.final.city].filter(Boolean).map(esc).join(", ");
    if(venue)html+='<p>Final venue: '+venue+'</p>';
   }
   if(b.unplaced.length)html+='<section class="nat-unplaced"><h3>'+(b.final?'Additional recorded results (round unconfirmed)':'Recorded playoff results')+'</h3>'+b.unplaced.map(m=>card(m)).join("")+'</section>';
   out.innerHTML=html;
  }
  select.addEventListener("change",draw);draw();
 }).catch(e=>{out.textContent=e.message;});
}
runChampionship();
