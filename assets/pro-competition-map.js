/* Shared WCR competition home-ground maps. Coordinates are from authoritative team metadata. */
(function(root){
'use strict';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const states=new WeakMap();
function locations(teams){
 const groups=new Map(),missing=[];
 for(const t of teams){
  const lat=Number(t.latitude),lon=Number(t.longitude);
  if(!String(t.latitude??'').trim()||!String(t.longitude??'').trim()||!String(t.stadium??'').trim()||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180||(lat===0&&lon===0)){missing.push(t);continue;}
  const key=lat.toFixed(5)+','+lon.toFixed(5);
  if(!groups.has(key))groups.set(key,{lat,lon,teams:[]});
  groups.get(key).teams.push(t);
 }
 return {groups:[...groups.values()],missing};
}
const profile=t=>root.WCRPro?.teamPath(t.team_id)||'pro-club.html?team='+encodeURIComponent(t.team_id);
const google=(lat,lon)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(lat+','+lon);
const teamLabel=(t,link)=>{const url=link(t);return url?'<a href="'+escape(url)+'">'+escape(t.name)+'</a>':escape(t.name);};
const popup=(g,link)=>g.teams.map(t=>'<div class="wcr-map-popup"><strong>'+teamLabel(t,link)+'</strong><br>'+escape(t.stadium)+'<br>'+escape([t.city,t.country].filter(Boolean).join(', '))+(t.status==='historical'?'<br><small>Historical team</small>':'')+'<br><a href="'+google(g.lat,g.lon)+'" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a></div>').join('');
function render(el,teams,note,list,options={}){
 const link=options.profile||profile;
 if(!el||!note||!list)return;
 const {groups,missing}=locations(teams),mapped=teams.length-missing.length;
 note.textContent=mapped+' of '+teams.length+' teams mapped · '+groups.length+' distinct recorded grounds. '+(options.locationNote||'Locations are representative grounds; some historical entries use documented match venues or approximate sports-complex points, not necessarily the selected season.');
 list.innerHTML=(missing.length?'<details><summary>'+missing.length+' teams without mapped grounds</summary><ul>'+missing.map(t=>'<li>'+teamLabel(t,link)+ (t.stadium?' · '+escape(t.stadium):' · home ground not recorded')+'</li>').join('')+'</ul></details>':'');
 if(!root.L){
  el.innerHTML='<p class="empty">Interactive map unavailable. Use the stadium links below.</p>';
  list.innerHTML+='<ul>'+groups.flatMap(g=>g.teams.map(t=>'<li><a href="'+google(g.lat,g.lon)+'" target="_blank" rel="noopener noreferrer">'+escape(t.name)+' · '+escape(t.stadium)+'</a></li>')).join('')+'</ul>';return;
 }
 let s=states.get(el);
 if(!s){const map=root.L.map(el,{scrollWheelZoom:false,worldCopyJump:true}).setView([15,0],2);
 root.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
 s={map,layer:root.L.layerGroup().addTo(map)};states.set(el,s);}
 s.layer.clearLayers();
 for(const g of groups){
 const marker=root.L.circleMarker([g.lat,g.lon],{radius:g.teams.length>1?10:7,color:'#fff',weight:2,fillColor:'#007f7f',fillOpacity:1});
 marker.bindTooltip(g.teams.map(t=>escape(t.name)).join(' · '));marker.bindPopup(popup(g,link));marker.addTo(s.layer);
 }
 s.map.invalidateSize();if(groups.length===1)s.map.setView([groups[0].lat,groups[0].lon],12);else if(groups.length>1)s.map.fitBounds(groups.map(g=>[g.lat,g.lon]),{padding:[24,24],maxZoom:12});else s.map.setView([15,0],2);
}
root.WCRProMap={locations,render};
})(typeof window==='undefined'?globalThis:window);
