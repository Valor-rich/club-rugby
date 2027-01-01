/* Shared WCR competition home-ground maps. Coordinates are from authoritative team metadata. */
(function(root){
'use strict';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const states=new WeakMap();
function validPoint(latText,lonText){
 const lat=Number(latText),lon=Number(lonText);
 return String(latText??'').trim()&&String(lonText??'').trim()&&Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180&&(lat!==0||lon!==0)?{lat,lon}:null;
}
function locations(teams,{includeCampus=false}={}){
 const groups=new Map(),missing=[];
 for(const t of teams){
  const ground=String(t.stadium??'').trim()?validPoint(t.latitude,t.longitude):null;
  const campus=includeCampus&&!ground&&String(t.campus_location_source??'').trim()?validPoint(t.campus_latitude,t.campus_longitude):null;
  const city=Array.isArray(t.cityReference)?validPoint(...t.cityReference):null;
  const point=ground||campus||city;
  if(!point){missing.push(t);continue;}
  const {lat,lon}=point,kind=ground?'ground':campus?'campus':'city';
  const key=kind+':'+lat.toFixed(5)+','+lon.toFixed(5);
  if(!groups.has(key))groups.set(key,{lat,lon,kind,teams:[]});
  groups.get(key).teams.push(t);
 }
 return {groups:[...groups.values()],missing};
}
const profile=t=>root.WCRPro?.teamPath(t.team_id)||'pro-club.html?team='+encodeURIComponent(t.team_id);
const google=(lat,lon)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(lat+','+lon);
const teamLabel=(t,link)=>{const url=link(t);return url?'<a href="'+escape(url)+'">'+escape(t.name)+'</a>':escape(t.name);};
const placeLabel=(g,t)=>g.kind==='city'?'City only · ground unknown':g.kind==='campus'?'Campus reference (not a rugby ground)':String(t.stadium||'');
const mapAddress=(g,t)=>g.kind==='ground'&&t.street_address
 ? [t.street_address,t.suburb||t.city,t.state,t.postcode,t.country]
 : [t.city,t.state,t.country];
const popup=(g,link)=>g.teams.map(t=>'<div class="wcr-map-popup"><strong>'+teamLabel(t,link)+'</strong><br>'+escape(placeLabel(g,t))+'<br>'+escape(mapAddress(g,t).filter(Boolean).join(', '))+(g.kind==='campus'&&t.stadium?'<br><small>Recorded venue: '+escape(t.stadium)+' · coordinates unverified</small>':'')+(t.status==='historical'?'<br><small>Historical team</small>':'')+'<br><a href="'+google(g.lat,g.lon)+'" target="_blank" rel="noopener noreferrer">'+(g.kind==='city'?'Open city map':g.kind==='campus'?'Open campus reference':'Open in Google Maps')+' ↗</a></div>').join('');
function render(el,teams,note,list,options={}){
 const link=options.profile||profile;
 if(!el||!note||!list)return;
 const {groups,missing}=locations(teams,options),mapped=teams.length-missing.length;
 const groundGroups=groups.filter(g=>g.kind==='ground'),campusGroups=groups.filter(g=>g.kind==='campus');
 const campusTeams=campusGroups.reduce((n,g)=>n+g.teams.length,0);
 note.textContent=mapped+' of '+teams.length+' teams mapped · '+groundGroups.length+' distinct recorded grounds'+(options.includeCampus?' · '+campusTeams+(campusTeams===1?' campus reference.':' campus references.')+' Teal = ground or sports complex; amber = approximate campus reference, not a verified rugby ground. ':'. ')+(groups.some(g=>g.kind==='city')?'Amber city markers show approximate locations only. ':'')+(options.locationNote||'Locations are representative grounds; some historical entries use documented match venues or approximate sports-complex points, not necessarily the selected season.');
 list.innerHTML=(missing.length?'<details><summary>'+missing.length+' teams without mapped grounds</summary><ul>'+missing.map(t=>'<li>'+teamLabel(t,link)+ (t.stadium?' · '+escape(t.stadium):' · home ground not recorded')+'</li>').join('')+'</ul></details>':'');
 if(!root.L){
  el.innerHTML='<p class="empty">Interactive map unavailable. Use the stadium links below.</p>';
  list.innerHTML+='<ul>'+groups.flatMap(g=>g.teams.map(t=>'<li><a href="'+google(g.lat,g.lon)+'" target="_blank" rel="noopener noreferrer">'+escape(t.name)+' · '+escape(placeLabel(g,t))+'</a></li>')).join('')+'</ul>';return;
 }
 let s=states.get(el);
 if(!s){const map=root.L.map(el,{scrollWheelZoom:false,worldCopyJump:true}).setView([15,0],2);
 root.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
 s={map,layer:root.L.layerGroup().addTo(map)};states.set(el,s);}
 s.layer.clearLayers();
 for(const g of groups){
 const marker=root.L.circleMarker([g.lat,g.lon],{radius:g.teams.length>1?10:7,color:'#fff',weight:2,fillColor:g.kind!=='ground'?'#b7791f':'#007f7f',fillOpacity:1});
 marker.bindTooltip(g.teams.map(t=>escape(t.name)).join(' · ')+(g.kind==='campus'?' · campus reference':g.kind==='city'?' · city only':''));marker.bindPopup(popup(g,link));marker.addTo(s.layer);
 }
 s.map.invalidateSize();if(groups.length===1)s.map.setView([groups[0].lat,groups[0].lon],12);else if(groups.length>1)s.map.fitBounds(groups.map(g=>[g.lat,g.lon]),{padding:[24,24],maxZoom:12});else s.map.setView([15,0],2);
}
root.WCRProMap={locations,render};
})(typeof window==='undefined'?globalThis:window);
