const esc=s=>XVN.escape(s);
const resultTeamLink=(data,id,links,label)=>{const t=data.byId.get(XVN.key(id)),name=esc(label||XVN.teamName(data,id));const path=links?.get(XVN.key(id));if(path)return '<a href="'+esc(path)+'">'+name+'</a>';return t?.slug?'<a href="../clubs/'+encodeURIComponent(t.slug)+'.html">'+name+'</a>':name;};
const smallLogoAttrs=src=>window.WCRLogo?.attrs(src)||'src="'+esc(src)+'" loading="lazy" decoding="async"';
const initials=s=>String(s||'XV').trim().split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const safeUrl=v=>{const s=String(v||'').trim();if(!s)return '';try{const u=new URL(s.startsWith('http://')||s.startsWith('https://')?s:'https://'+s);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}};
const divisionLabel=v=>{if(v==='Provincial')return 'Provincial qualifiers';const n=String(v||'').replace(/^D/i,'');return n?'Division '+n:'—';};
const usaPage=!!document.getElementById('usaCompetition');
// RugbyArchive supplied aggregate ladders only. Preserve points and order independently of Elo.
// Sydney premiership lineage, including pre-Shield eras. Cup seasons have their own tab.
// Season, premier, score/status, runner-up, minor premier, venue, attendance.
const sydneyHonours=[
 [2026,"Eastern Suburbs","31–15","Warringah","Eastern Suburbs","Leichhardt Oval",""],
 [2025,"Warringah","37–24","Eastern Suburbs","Eastern Suburbs","Leichhardt Oval",""],
 [2024,"Eastern Suburbs","36–35","Northern Suburbs","Eastern Suburbs","Leichhardt Oval",""],
 [2023,"Randwick","17–15","Northern Suburbs","Northern Suburbs","Leichhardt Oval",""],
 [2022,"Sydney University","26–19","Gordon","Northern Suburbs","Leichhardt Oval",""],
 [2021,"","Cancelled (COVID-19)","","","",""],
 [2020,"Gordon","28–8","Eastwood","Gordon","Leichhardt Oval","5,000"],
 [2019,"Sydney University","21–16","Warringah","Sydney University","Western Sydney Stadium",""],
 [2018,"Sydney University","45–12","Warringah","Sydney University","North Sydney Oval","15,500"],
 [2017,"Warringah","30–25","Northern Suburbs","Manly","North Sydney Oval",""],
 [2016,"Northern Suburbs","28–15","Sydney University","Sydney University","North Sydney Oval",""],
 [2015,"Eastwood","15–12","Manly","Manly","Concord Oval",""],
 [2014,"Eastwood","33–13","Southern Districts","Manly","Concord Oval",""],
 [2013,"Sydney University","51–6","Eastwood","Eastwood","Concord Oval",""],
 [2012,"Sydney University","15–14","Southern Districts","Eastwood","Concord Oval",""],
 [2011,"Eastwood","19–16","Sydney University","Eastwood","Concord Oval","7,372"],
 [2010,"Sydney University","46–6","Randwick","Eastwood","Concord Oval","5,410"],
 [2009,"Sydney University","24–19","Randwick","Sydney University","Sydney Football Stadium","7,312"],
 [2008,"Sydney University","45–20","Randwick","Sydney University","Concord Oval",""],
 [2007,"Sydney University","34–11","Eastern Suburbs","Sydney University","Sydney Football Stadium",""],
 [2006,"Sydney University","16–10","Randwick","Randwick","TG Millner Field",""],
 [2005,"Sydney University","41–5","Eastwood","Sydney University","Pittwater Park",""],
 [2004,"Randwick","35–22","Eastwood","Randwick","Sydney Football Stadium","12,418"],
 [2003,"Eastwood","29–14","Randwick","Eastwood","Sydney Football Stadium",""],
 [2002,"Eastwood","19–15","Sydney University","Eastwood","Sydney Football Stadium",""],
 [2001,"Sydney University","27–20","Eastwood","Northern Suburbs","Sydney Football Stadium","12,088"],
 [2000,"Randwick","36–33","Sydney University","Eastern Suburbs","Concord Oval",""],
 [1999,"Eastwood","34–17","Sydney University","Sydney University","",""],
 [1998,"Gordon","40–17","Northern Suburbs","Gordon","",""],
 [1997,"Manly","34–19","Eastwood","Manly","",""],
 [1996,"Randwick","28–6","Warringah","Warringah","Sydney Football Stadium",""],
 [1995,"Gordon","24–11","Canberra Kookaburras","Gordon","",""],
 [1994,"Randwick","36–16","Warringah","Randwick","",""],
 [1993,"Gordon","23–19","Warringah","Gordon","",""],
 [1992,"Randwick","28–14","Gordon","Gordon","",""],
 [1991,"Randwick","28–9","Eastern Suburbs","Randwick","Concord Oval","11,000"],
 [1990,"Randwick","32–9","Eastern Suburbs","Randwick","",""],
 [1989,"Randwick","19–6","Eastwood","Randwick","",""],
 [1988,"Randwick","26–13","Warringah","Randwick","",""],
 [1987,"Randwick","19–16","Warringah","Warringah","",""],
 [1986,"Parramatta","30–12","Randwick","Randwick","",""],
 [1985,"Parramatta","19–12","Randwick","Randwick","",""],
 [1984,"Randwick","21–9","Parramatta","Warringah","",""],
 [1983,"Manly","12–10","Randwick","Randwick","",""],
 [1982,"Randwick","21–12","Warringah","Manly","",""],
 [1981,"Randwick","33–15","Manly","Randwick","Sydney Sports Ground",""],
 [1980,"Randwick","41–3","Gordon","Randwick","",""],
 [1979,"Randwick","34–3","Parramatta","Parramatta","Sydney Sports Ground",""],
 [1978,"Randwick","22–10","Eastern Suburbs","Randwick","Sydney Sports Ground","9,216"],
 [1977,"Parramatta","17–9","Randwick","Parramatta","Sydney Cricket Ground","10,068"],
 [1976,"Gordon","33–4","Eastwood","Gordon","Sydney Sports Ground","8,481"],
 [1975,"Northern Suburbs","9–6","Parramatta","Randwick","Sydney Sports Ground","7,654"],
 [1974,"Randwick","10–9","Parramatta","Parramatta","Sydney Sports Ground","7,789"],
 [1973,"Randwick","15–12","Western Suburbs","Western Suburbs","Sydney Sports Ground","10,487"],
 [1972,"Sydney University","10–6","Gordon","Sydney University","Sydney Sports Ground","8,816"],
 [1971,"Randwick","21–3","Manly","Randwick","Sydney Sports Ground","9,649"],
 [1970,"Sydney University","24–14","Eastern Suburbs","Eastern Suburbs","Sydney Sports Ground","10,236"],
 [1969,"Eastern Suburbs","16–12","Gordon","Eastern Suburbs","Sydney Sports Ground","10,742"],
 [1968,"Sydney University","22–6","Manly","Sydney University","Sydney Sports Ground","8,014"],
 [1967,"Randwick","19–16","Gordon","Randwick","Sydney Sports Ground","11,759"],
 [1966,"Randwick","30–11","Eastwood","Randwick","Sydney Sports Ground","12,564"],
 [1965,"Randwick","26–5","Northern Suburbs","Sydney University","Sydney Sports Ground","10,630"],
 [1964,"Northern Suburbs","27–13","Sydney University","Drummoyne","Sydney Sports Ground","9,495"],
 [1963,"Northern Suburbs","21–12","Sydney University","Randwick","Sydney Sports Ground","11,173"],
 [1962,"Sydney University","14–0","Randwick","Sydney University","Sydney Sports Ground","6,213"],
 [1961,"Sydney University","6–0","Drummoyne","St. George","Sydney Sports Ground","7,241"],
 [1960,"Northern Suburbs","21–3","Manly","Northern Suburbs","Sydney Sports Ground","10,221"],
 [1959,"Randwick","16–0","Northern Suburbs","Randwick","Sydney Sports Ground","10,460"],
 [1958,"Gordon","13–3","Manly","Manly & Gordon","Sydney Sports Ground","7,951"],
 [1957,"St. George","21–3","Gordon","Gordon","Sydney Sports Ground","5,680"],
 [1956,"Gordon","13–11","St. George","Gordon","Sydney Sports Ground","13,624"],
 [1955,"Sydney University","21–8","Gordon","Gordon","Sydney Showground","10,000"],
 [1954,"Sydney University","22–17","St. George","St. George","Sydney Showground","7,000"],
 [1953,"Sydney University","29–6","Eastern Suburbs","Eastern Suburbs","Sydney Showground",""],
 [1952,"Gordon","19–6","Manly","Gordon","",""],
 [1951,"Sydney University","22–16","Eastern Suburbs","Sydney University","",""],
 [1950,"Manly","21–15","Gordon","Gordon","North Sydney Oval","10,000"],
 [1949,"Gordon","12–3","Sydney University","Gordon","",""],
 [1948,"Randwick","27–14","Manly","Randwick","",""],
 [1947,"Eastern Suburbs","32–6","Manly","Manly","",""],
 [1946,"Eastern Suburbs","23–12","Randwick","Randwick","",""],
 [1945,"Sydney University","11–3","Parramatta","Randwick","North Sydney Oval",""],
 [1944,"Eastern Suburbs","7–3","Sydney University","Randwick","North Sydney Oval",""],
 [1943,"Manly","5–0","Eastern Suburbs","Manly","North Sydney Oval",""],
 [1942,"Manly","22–6","Sydney University","Sydney University","North Sydney Oval",""],
 [1941,"Eastern Suburbs","9–6","Sydney University","Eastern Suburbs","",""],
 [1940,"Randwick","20–10","Manly","Randwick","North Sydney Oval",""],
 [1939,"Sydney University","25–17","Randwick","Gordon","North Sydney Oval",""],
 [1938,"Randwick","26–12","Western Suburbs","Randwick","",""],
 [1937,"Sydney University","14–3","Western Suburbs","Western Suburbs","",""],
 [1936,"Drummoyne","19–18","Sydney University","Randwick","North Sydney Oval",""],
 [1935,"Northern Suburbs","22–5","Manly","Manly","North Sydney Oval",""],
 [1934,"Randwick","13–12","Manly","Randwick","Sydney Cricket Ground",""],
 [1933,"Northern Suburbs","8–6","Manly","Manly","Sydney Cricket Ground",""],
 [1932,"Manly","12–9","Drummoyne","Manly","",""],
 [1931,"Eastern Suburbs","16–9","Manly","Manly","",""],
 [1930,"Randwick","No final","Glebe-Balmain","Randwick","",""],
 [1929,"Western Suburbs","18–9","Northern Suburbs","Northern Suburbs","",""],
 [1928,"Sydney University","38–11","YMCA Sydney","YMCA Sydney","",""],
 [1927,"Sydney University","No final","YMCA Sydney","Sydney University","",""],
 [1926,"Sydney University","19–15","Randwick","Randwick","",""],
 [1925,"Glebe-Balmain","No final","Western Suburbs","Glebe-Balmain","",""],
 [1924,"Sydney University","19–10","Western Suburbs","Western Suburbs","",""],
 [1923,"Sydney University","23–14","Glebe-Balmain","Glebe-Balmain","",""],
 [1922,"Manly","6–6","Glebe-Balmain","Manly","",""],
 [1921,"Eastern Suburbs","9–6","Manly","Manly","",""],
 [1920,"Sydney University","No final","Eastern Suburbs","Sydney University","",""],
 [1919,"Sydney University","No final","Glebe-Balmain","Sydney University","",""],
 [1918,"","No competition","","","",""],
 [1917,"","No competition","","","",""],
 [1916,"","No competition","","","",""],
 [1915,"","No competition","","","",""],
 [1914,"Glebe","No final","South Sydney","Glebe","",""],
 [1913,"Eastern Suburbs","No final","Glebe","Eastern Suburbs","",""],
 [1912,"Glebe","6–5","Western Suburbs","Sydney University","",""],
 [1911,"Newtown","27–10","Sydney University","Sydney University","",""],
 [1910,"Newtown","No final","South Sydney","Newtown","",""],
 [1909,"Glebe","17–6","South Sydney","Glebe","",""],
 [1908,"Newtown","17–0","Sydney University","Sydney University","",""],
 [1907,"Glebe","13–0","Sydney University","Glebe","",""],
 [1906,"Glebe","No final","Sydney District","Glebe","",""],
 [1905,"South Sydney","No final","Glebe","South Sydney","",""],
 [1904,"Sydney University","No final","North Sydney","Sydney University","",""],
 [1903,"Eastern Suburbs","No final","Glebe","Eastern Suburbs","",""],
 [1902,"Western Suburbs","No final","Sydney University","Western Suburbs","",""],
 [1901,"Glebe & Sydney University","No final","","Sydney University","",""],
 [1900,"Glebe","No final","Sydney University","Glebe","",""],
 [1899,"Wallaroo","16–8","Randwick","Wallaroo","",""],
 [1898,"Pirates","9–3","Sydney","Wallaroo","",""],
 [1897,"Randwick","17–6","Pirates","Randwick","",""],
 [1896,"Randwick","12–3","Wentworth","Randwick","",""],
 [1895,"Randwick","13–8","Sydney University","Randwick","",""],
 [1894,"Randwick","8–0","Wallaroo","Wallaroo","",""],
 [1893,"Sydney University","3–0","Randwick","Sydney University","",""],
 [1892,"Wallaroo","3–0","Sydney University","Wallaroo","",""],
 [1891,"Sydney University","28–8","Zealandia","Sydney University","",""],
 [1890,"Sydney University","31–6","Strathfield","Sydney University","",""],
 [1889,"Sydney University","No final","Strathfield","","",""],
 [1888,"Sydney University","No final","Arfoma","","",""],
 [1887,"Sydney University","12–0","Arfoma","Sydney University","",""],
 [1886,"Gordon","No final","Sydney University","","",""],
 [1885,"Sydney University","No final","Wallaroo","","",""],
 [1884,"Burwood","No final","Sydney University","","",""],
 [1883,"Redfern","No final","Sydney University","","",""],
 [1882,"Sydney University","No final","Wallaroos","","",""],
 [1881,"Sydney University","No final","Wallaroos","","",""],
 [1880,"Wallaroo","No final","Sydney University","","",""],
 [1879,"Wallaroo","No final","Sydney University","","",""],
 [1878,"Wallaroo","No final","Waratah","","",""],
 [1877,"Wallaroo","No final","Sydney University","","",""],
 [1876,"Wallaroo","No final","Waratah","","",""],
 [1875,"Balmain","No final","","","",""],
 [1874,"Waratah","No final","","","",""]
];
function sydneyHistory(cup,years,url){
 const rows=sydneyHonours.filter(([y])=>(y>=2002&&y<=2006)===cup);
 for(const y of years)if(Number(y)>2026)rows.unshift([Number(y),'','Season results','','','','']);
 const note=cup?'The 2002–05 ladders are published totals. Individual scores cover the finals series only.':
  'Includes the predecessors of the Shute Shield, first awarded in 1923. The 1987–88 first-grade titles were NSW Championships. See the Tooheys New Cup tab for 2002–06.';
 return '<div style="grid-column:1/-1;min-width:0"><p class="small">'+note+'</p>'+
 '<div class="table-wrap" tabindex="0" style="overflow:auto;max-height:34rem"><table><thead><tr>'+
 ['Season','Premiers','Score','Runners-up','Minor premiers','Final venue','Crowd'].map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
 rows.map(([y,...cells])=>{
  const link=years.has(String(y))?'<a href="'+url(y)+'">'+y+'</a>':y;
  return '<tr><th scope="row">'+link+'</th>'+cells.map(v=>'<td>'+esc(v||'—')+'</td>').join('')+'</tr>';
 }).join('')+'</tbody></table></div>'+
 (cup?'':'<p class="small">For 1892–99, scores follow the RugbyArchive honours roll. Knockout trophies and premiership standings differed. The separate RAS finals included Randwick 13–8 Wallaroo (1895), Wentworth 9–0 Wallaroo (1896) and Pirates 10–0 Wallaroo (1899). In 1922 Manly took the title after a 6–6 draw.</p>')+'</div>';
}
const sydneyArchiveTables={
 2001:[
  ["northern_suburbs_prem","Northern Suburbs",77,16,0,2,619,426,13,0],
  ["sydney_university_prem","Sydney University",63,12,0,6,582,437,12,3],
  ["eastwood_prem","Eastwood",63,11,0,7,739,430,14,5],
  ["warringah_prem","Warringah",56,10,0,8,555,392,9,7],
  ["southern_districts_prem","Southern Districts",55,10,0,8,648,464,10,5],
  ["eastern_suburbs_prem","Eastern Suburbs",54,11,0,7,488,447,9,1],
  ["randwick_prem","Randwick",48,9,0,9,505,523,8,4],
  ["westharbour_prem","West Harbour",40,11,0,7,630,512,7,3],
  ["manly_prem","Manly",37,7,0,11,493,585,7,2],
  ["penrith_emus_prem","Penrith",27,5,0,13,365,802,5,2],
  ["gordon_prem","Gordon",24,4,0,14,375,641,4,4],
  ["two_blues_prem","Parramatta",16,2,0,16,340,680,3,5]
 ],
 2002:[
  ["eastwood_prem","Eastwood",51,10,0,1,427,185,11],
  ["sydney_university_prem","Sydney University",51,10,1,0,410,214,9],
  ["randwick_prem","Randwick",44,8,1,2,486,263,10],
  ["southern_districts_prem","Southern Districts",35,7,0,4,364,343,7],
  ["westharbour_prem","West Harbour",34,6,0,5,320,291,10],
  ["northern_suburbs_prem","Northern Suburbs",32,6,0,5,388,372,8],
  ["manly_prem","Manly",26,5,0,6,283,361,6],
  ["gordon_prem","Gordon",21,4,0,7,291,357,5],
  ["warringah_prem","Warringah",20,3,0,8,259,333,8],
  ["penrith_emus_prem","Penrith",19,3,0,8,331,498,7],
  ["eastern_suburbs_prem","Eastern Suburbs",14,2,0,9,222,414,6],
  ["two_blues_prem","Parramatta",11,1,0,10,199,449,7]
 ],
 2003:[
  ["eastwood_prem","Eastwood",51,10,0,1,579,225,11],
  ["randwick_prem","Randwick",50,10,0,1,616,251,10],
  ["sydney_university_prem","Sydney University",38,7,0,4,422,304,10],
  ["northern_suburbs_prem","Northern Suburbs",37,8,0,3,352,298,5],
  ["manly_prem","Manly",37,7,0,4,423,346,9],
  ["westharbour_prem","West Harbour",33,6,1,4,378,311,7],
  ["warringah_prem","Warringah",26,4,1,6,304,388,8],
  ["gordon_prem","Gordon",22,4,0,7,253,416,6],
  ["eastern_suburbs_prem","Eastern Suburbs",22,3,0,8,306,380,10],
  ["southern_districts_prem","Southern Districts",21,3,0,8,292,398,9],
  ["two_blues_prem","Parramatta",18,3,0,8,303,430,6],
  ["penrith_emus_prem","Penrith",2,0,0,11,182,663,2]
 ],

 2004:[
  ["randwick_prem","Randwick",63,12,0,0,624,176,11],
  ["eastwood_prem","Eastwood",51,9,0,3,465,244,11],
  ["manly_prem","Manly",44,8,0,4,391,265,8],
  ["canberra_vikings_prem","Canberra Vikings",42,7,0,5,415,260,10],
  ["sydney_university_prem","Sydney University",42,7,0,5,420,278,10],
  ["westharbour_prem","West Harbour",39,7,0,5,428,323,7],
  ["warringah_prem","Warringah",39,7,0,5,341,259,7],
  ["eastern_suburbs_prem","Eastern Suburbs",36,6,0,6,338,296,8],
  ["northern_suburbs_prem","Northern Suburbs",27,4,0,8,268,426,7],
  ["gordon_prem","Gordon",25,4,0,8,298,377,5],
  ["two_blues_prem","Parramatta",24,4,0,8,261,477,4],
  ["southern_districts_prem","Southern Districts",18,3,0,9,229,453,2],
  ["penrith_emus_prem","Penrith",6,0,0,12,122,766,2]
 ],
 2005:[
  ["sydney_university_prem","Sydney University",57,11,0,1,470,193,9],
  ["manly_prem","Manly",47,8,1,3,380,272,9],
  ["eastwood_prem","Eastwood",47,8,0,4,458,313,11],
  ["warringah_prem","Warringah",45,8,1,3,358,215,7],
  ["eastern_suburbs_prem","Eastern Suburbs",45,8,1,3,339,308,7],
  ["canberra_vikings_prem","Canberra Vikings",42,7,1,4,353,243,8],
  ["randwick_prem","Randwick",41,7,0,5,318,305,9],
  ["westharbour_prem","West Harbour",37,5,0,7,365,371,13],
  ["two_blues_prem","Parramatta",29,5,0,7,248,344,5],
  ["southern_districts_prem","Southern Districts",26,3,1,8,267,302,8],
  ["northern_suburbs_prem","Northern Suburbs",17,2,1,9,239,445,3],
  ["gordon_prem","Gordon",17,2,0,10,231,408,5],
  ["penrith_emus_prem","Penrith",11,1,0,11,201,508,3]
 ]
};
// Fallback honours for seasons without a scored final in the match feed.
const queenslandHonours=[
 ["2000","South Brisbane","34–30","West Brisbane"],
 ["1999","East Brisbane","16–15","West Brisbane"],
 ["1998","South Brisbane","34–18","West Brisbane"],
 ["1997","East Brisbane","18–16","South Brisbane"],
 ["1996","GPS Brisbane","12–6","South Brisbane"],
 ["1995","South Brisbane","27–11","East Brisbane"],
 ["1994","South Brisbane","19–8","Sunnybank"],
 ["1993","South Brisbane","27–8","Sunnybank"],
 ["1992","South Brisbane","44–10","University of Queensland"],
 ["1991","South Brisbane","22–15","West Brisbane"],
 ["1990","University of Queensland","19–10","Brothers Brisbane"],
 ["1989","University of Queensland","34–9","South Brisbane"],
 ["1988","University of Queensland","18–10","South Brisbane"],
 ["1987","Brothers Brisbane","20–19","South Brisbane"],
 ["1986","South Brisbane","31–13","Brothers Brisbane"],
 ["1985","West Brisbane","10–7","University of Queensland"],
 ["1984","Brothers Brisbane","18–3","East Brisbane"],
 ["1983","Brothers Brisbane","30–15","University of Queensland"],
 ["1982","Brothers Brisbane","25–16","University of Queensland"],
 ["1981","Brothers Brisbane","36–13","Teachers-North Brisbane"],
 ["1980","Brothers Brisbane","19–0","South Brisbane"],
 ["1979","University of Queensland","16–13","Brothers Brisbane"],
 ["1978","Brothers Brisbane","19–15","University of Queensland"],
 ["1977","West Brisbane","15–10","Brothers Brisbane"],
 ["1976","Teachers-North Brisbane","16–4","GPS Brisbane"],
 ["1975","Brothers Brisbane","23–6","GPS Brisbane"],
 ["1974","Brothers Brisbane","27–19","GPS Brisbane"],
 ["1973","Brothers Brisbane","20–10","GPS Brisbane"],
 ["1972","GPS Brisbane","23–18","University of Queensland"],
 ["1971","Brothers Brisbane","17–3","East Brisbane"],
 ["1970","University of Queensland","24–6","GPS Brisbane"],
 ["1969","University of Queensland","22–14","Brothers Brisbane"],
 ["1968","Brothers Brisbane","17–6","University of Queensland"],
 ["1967","University of Queensland","17–15","GPS Brisbane"],
 ["1966","Brothers Brisbane","36–9","University of Queensland"],
 ["1965","University of Queensland","17–15","GPS Brisbane"],
 ["1964","University of Queensland","29–9","Teachers"],
 ["1963","Teachers","28–6","University of Queensland"],
 ["1962","University of Queensland","18–12","South Brisbane"],
 ["1961","GPS Brisbane","19–13","University of Queensland"],
 ["1960","University of Queensland","11–6","Brothers Brisbane"],
 ["1959","Brothers Brisbane","13–11","University of Queensland"],
 ["1958","South Brisbane","9–5","University of Queensland"],
 ["1957","University of Queensland","23–18","South Brisbane"],
 ["1956","University of Queensland","19–6","GPS Brisbane"],
 ["1955","University of Queensland","18–16","South Brisbane"],
 ["1954","University of Queensland","19–3","GPS Brisbane"],
 ["1953","Brothers Brisbane","11–9","University of Queensland"],
 ["1952","University of Queensland","11–3","Brothers Brisbane"],
 ["1951","Brothers Brisbane","17–6","GPS Brisbane"],
 ["1950","Brothers Brisbane","21–10","University of Queensland"],
 ["1949","Brothers Brisbane","13–8","University of Queensland"],
 ["1948","University of Queensland","21–18","GPS Brisbane"],
 ["1947","University of Queensland","8–6","Brothers Brisbane"],
 ["1946","Brothers Brisbane","11–6","GPS Brisbane"]
];
function queenslandHistory(games,url){
 const years=new Map(queenslandHonours.map(([year,...cells])=>[year,cells]));
 const counts=new Map();
 for(const m of games){
  const year=String(m.season);
  counts.set(year,(counts.get(year)||0)+1);
  if(!years.has(year))years.set(year,['—','—','—']);
  if(!m.is_grand_final)continue;
  const home=m.home_score>m.away_score;
  years.set(year,[home?m.home_team_name:m.away_team_name,Math.max(m.home_score,m.away_score)+'–'+Math.min(m.home_score,m.away_score),home?m.away_team_name:m.home_team_name]);
 }
 return '<div style="grid-column:1/-1;min-width:0"><p class="small">Select a season for recorded matches. University won the 1979 replay 16–13 after a 24–24 draw. Earlier winners come from the <a href="https://en.wikipedia.org/wiki/Queensland_Premier_Rugby">Queensland Premier Rugby honours roll</a>.</p><div class="table-wrap" tabindex="0" style="overflow:auto;max-height:34rem"><table><thead><tr><th>Season</th><th>Premiers</th><th>Final</th><th>Runners-up</th><th>Matches</th></tr></thead><tbody>'+
 [...years].sort(([a],[b])=>Number(b)-Number(a)).map(([y,cells])=>'<tr><th scope="row">'+(counts.has(y)?'<a href="'+url(y)+'">'+esc(y)+'</a>':esc(y))+'</th>'+cells.map(v=>'<td>'+esc(v||'—')+'</td>').join('')+'<td>'+(counts.get(y)||'—')+'</td></tr>').join('')+'</tbody></table></div></div>';
}
const queenslandPlayoffNotes={
 1998:'Wests beat University in the major semi-final. Souths beat Easts in the minor semi-final and University in the preliminary final. Scores unavailable.',
 1999:'Semi-final pairings were Easts v Wests and Sunnybank v Souths. The semi-final outcomes and preliminary final are unconfirmed.',
 2000:'Wests beat Easts in the major semi-final. Souths beat University in the minor semi-final and Easts in the preliminary final. Scores unavailable.',
 2001:'Canberra beat GPS in the major semi-final. Gold Coast beat Sunnybank in the minor semi-final and GPS in the preliminary final. Scores unavailable.',
 2002:'On 8 September Canberra beat Easts and GPS beat Wests in the semi-finals. Scores unavailable. Souths are listed on 14 points although wins and bonuses total 18.'
};
const queenslandArchiveTables={"1998":[["westbrisbane_prem","Wests Bulldogs",57,11,1,4,471,250,11,0],["uqrfc_prem","University of Queensland",56,12,0,4,416,296,8,0],["southbrisbane_prem","Souths Rugby",55,10,1,5,475,286,13,0],["eastbrisbane_prem","Easts Tigers",53,10,1,5,380,275,11,0],["sunnybank_prem","Sunnybank",46,9,0,7,392,310,10,0],["brothersbrisbane_prem","Brothers",39,8,0,8,315,327,7,0],["gps_prem","GPS",21,4,0,12,217,393,5,0],["northbrisbane_prem","Brisbane Barbarians",20,4,1,11,251,473,2,0],["gold_coast_breakers_prem","Gold Coast Breakers",13,2,0,14,244,551,5,0]],"1999":[["eastbrisbane_prem","Easts Tigers",62,12,1,3,484,245,12,0],["westbrisbane_prem","Wests Bulldogs",56,11,0,5,428,252,12,0],["sunnybank_prem","Sunnybank",51,10,2,4,395,191,7,0],["southbrisbane_prem","Souths Rugby",49,9,3,4,439,279,7,0],["uqrfc_prem","University of Queensland",44,8,1,7,324,282,10,0],["brothersbrisbane_prem","Brothers",43,8,3,5,270,226,5,0],["gold_coast_breakers_prem","Gold Coast Breakers",20,3,0,13,188,364,8,0],["gps_prem","GPS",19,3,2,11,219,449,3,0],["northbrisbane_prem","North Brisbane R.C.",12,2,0,14,196,655,4,0]],"2000":[["westbrisbane_prem","Wests Bulldogs",63,13,1,2,507,296,9,0],["eastbrisbane_prem","Easts Tigers",59,13,0,3,382,260,7,0],["uqrfc_prem","University of Queensland",47,10,0,6,337,321,7,0],["southbrisbane_prem","Souths Rugby",46,9,1,6,539,377,8,0],["sunnybank_prem","Sunnybank",43,7,2,7,392,363,11,0],["gps_prem","GPS",40,7,0,9,391,334,12,0],["gold_coast_breakers_prem","Gold Coast Breakers",29,6,0,10,293,396,5,0],["brothersbrisbane_prem","Brothers",26,4,1,11,304,405,8,0],["northbrisbane_prem","North Brisbane R.C.",6,0,1,15,198,591,4,0]],"2001":[["gps_prem","GPS",67,12,1,5,576,374,17,0],["canberra_vikings_prem","Canberra Vikings",64,12,1,5,529,374,14,0],["gold_coast_breakers_prem","Gold Coast Breakers",57,11,1,6,467,365,11,0],["sunnybank_prem","Sunnybank",56,10,1,7,565,305,14,0],["eastbrisbane_prem","Easts Tigers",56,11,0,7,495,349,12,0],["westbrisbane_prem","Wests Bulldogs",48,10,0,8,478,378,8,0],["southbrisbane_prem","Souths Rugby",42,9,0,9,480,450,6,0],["uqrfc_prem","University of Queensland",33,5,2,11,422,455,9,0],["brothersbrisbane_prem","Brothers",33,7,0,11,300,452,5,0],["northbrisbane_prem","Norths-QUT",3,0,0,18,182,992,3,0]],"2002":[["canberra_vikings_prem","Canberra Vikings",40,8,0,1,464,172,8,0],["eastbrisbane_prem","Easts Tigers",38,8,0,1,326,184,6,0],["gps_prem","GPS",37,7,0,2,289,187,8,1],["westbrisbane_prem","Wests Bulldogs",32,6,0,3,264,216,7,1],["gold_coast_breakers_prem","Gold Coast Breakers",25,4,0,5,227,223,6,3],["brothersbrisbane_prem","Brothers",22,5,0,4,179,225,2,0],["sunnybank_prem","Sunnybank",18,2,0,7,310,294,6,4],["southbrisbane_prem","Souths Rugby",14,3,0,6,256,267,4,2],["uqrfc_prem","University of Queensland",6,1,0,8,202,335,2,0],["northbrisbane_prem","Norths-QUT",6,1,0,8,149,563,2,0]],"2003":[["uqrfc_prem","University of Queensland",40,8,0,1,336,147,7,1],["canberra_vikings_prem","Canberra Vikings",37,7,0,2,416,169,8,1],["westbrisbane_prem","Wests Bulldogs",33,7,0,2,325,208,5,0],["gold_coast_breakers_prem","Gold Coast Breakers",32,6,0,3,330,179,5,3],["brothersbrisbane_prem","Brothers",26,5,0,4,317,233,5,1],["sunnybank_prem","Sunnybank",21,3,1,5,244,330,7,0],["gps_prem","GPS",20,4,0,5,202,307,3,1],["southbrisbane_prem","Souths Rugby",15,2,0,7,266,344,7,0],["eastbrisbane_prem","Easts Tigers",14,2,1,6,186,292,2,2],["northbrisbane_prem","Norths-QUT",1,0,0,9,81,494,0,1]],"2006":[["sunnybank_prem","Sunnybank",76,16,0,2,613,268,12,0],
  ["westbrisbane_prem","Wests Bulldogs",64,13,0,5,615,325,9,3],
  ["brothersbrisbane_prem","Brothers",64,12,0,6,522,275,10,6],
  ["southbrisbane_prem","Souths Rugby",62,12,0,6,553,355,12,2],
  ["uqrfc_prem","University of Queensland",56,12,0,6,437,370,8,0],
  ["gps_prem","GPS",53,10,0,8,441,333,9,4],
  ["gold_coast_breakers_prem","Gold Coast Breakers",32,7,0,11,291,453,3,1],
  ["eastbrisbane_prem","Easts Tigers",16,3,0,15,252,553,2,2],
  ["northbrisbane_prem","Norths-QUT",16,2,1,15,325,646,2,4],
  ["sunshine_coast_stingrays_prem","Sunshine Coast Stingrays",12,2,1,15,208,679,0,2]],"2007":[["gps_prem","GPS",73,14,0,4,669,324,14,3],
  ["gold_coast_breakers_prem","Gold Coast Breakers",68,14,0,4,586,305,12,4],
  ["sunnybank_prem","Sunnybank",67,13,1,4,615,312,11,2],
  ["westbrisbane_prem","Wests Bulldogs",63,13,0,5,595,384,10,1],
  ["brothersbrisbane_prem","Brothers",55,10,1,7,552,360,9,4],
  ["eastbrisbane_prem","Easts Tigers",42,8,0,10,418,421,6,4],
  ["uqrfc_prem","University of Queensland",33,7,0,11,339,583,3,2],
  ["southbrisbane_prem","Souths Rugby",27,5,0,13,348,541,5,2],
  ["northbrisbane_prem","Norths-QUT",21,4,0,14,294,703,3,2],
  ["sunshine_coast_stingrays_prem","Sunshine Coast Stingrays",16,3,0,15,309,759,3,1]]};
function showArchiveLadder(panel,season,team,tables=sydneyArchiveTables){
 const rows=tables[season];
 if(!panel||!rows)return;
 panel.hidden=false;
 panel.innerHTML='<h2>'+esc(season)+' regular-season ladder</h2><p class="small">RugbyArchive standings. Only scored finals matches count towards ratings.</p>'+(tables===queenslandArchiveTables&&String(season)==='2007'?'<p class="small">Gold Coast Breakers received a four-point deduction. Published points for exceed points against by 33. The dates of all four finals are unknown.</p>':String(season)==='2001'?'<p class="small">Other recorded outcomes without scores: Sydney University defeated Eastwood and Northern Suburbs. Eastwood defeated Southern Districts and Northern Suburbs. The Warringah v Southern Districts qualifier is unresolved. West Harbour’s 40 points are as published.</p>':String(season)==='2002'?'<p class="small">The published points against exceed points for by 100 across the league. Figures are shown as supplied.</p>':'')+
 '<div class="table-wrap" tabindex="0" style="overflow-x:auto"><table><thead><tr>'+
 ['Pos','Club','Pts','P','W','D','L','F','A','+/−','TB','LB'].map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
 rows.map(([key,name,pts,w,d,l,pf,pa,tb,lb=0],i)=>'<tr><td>'+(i+1)+'</td><td>'+team(key,name)+'</td>'+
 [pts,w+d+l,w,d,l,pf,pa,pf-pa,tb,lb].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
// Shared profiles need matches from both source competitions.
const sydneyId='sru-shute-shield',tooheysId='sru-tooheys-new-cup';
const bundesligaId='rugby-bundesliga';
const bundesligaStandings2026=[
 ["de_sc_frankfurt_1880","SC Frankfurt 1880",90,18,18,0,0,1189,99,1090,18,0],
 ["de_sc_neuenheim","SC Neuenheim",73,18,14,1,3,760,352,408,15,0],
 ["de_rg_heidelberg","RG Heidelberg",64,18,13,0,5,728,449,279,13,1],
 ["de_tsv_handschuhsheim","TSV Handschuhsheim",49,18,9,0,9,557,588,-31,13,0],
 ["de_hannover_78","Hannover 78",47,18,9,0,9,403,606,-203,9,2],
 ["de_heidelberger_rk","Heidelberger RK",44,18,8,0,10,397,626,-229,11,1],
 ["de_muenchen_rfc","München RFC",37,18,6,0,12,457,680,-223,8,5],
 ["de_sc_germania_list","SC Germania List",36,18,6,0,12,375,731,-356,9,3],
 ["de_berliner_rc","Berliner Rugby Club",25,18,3,0,15,365,754,-389,8,5],
 ["lu_rc_luxembourg","RC Luxembourg",20,18,3,1,14,338,684,-346,4,2]
];
const saId='rugbysa-premier-grade';
const saStandings2026=[
 ["sa_brighton_prem","Brighton",80,16,16,0,0,830,185,645,16,0],
 ["sa_old_collegians_prem","Old Collegians",67,16,13,0,3,787,251,536,13,2],
 ["sa_burnside_prem","Burnside",65,16,12,1,3,693,251,442,13,2],
 ["sa_southern_suburbs_prem","Southern Suburbs",52,16,10,1,5,430,329,101,10,0],
 ["sa_onkaparinga_prem","Onkaparinga",40,16,8,0,8,439,457,-18,8,0],
 ["sa_port_adelaide_prem","Port Adelaide",35,16,6,0,10,424,574,-150,10,1],
 ["sa_woodville_prem","Woodville",20,16,3,0,13,277,578,-301,4,4],
 ["sa_barossa_rams_prem","Barossa Rams",20,16,3,0,13,332,672,-340,7,1],
 ["sa_adelaide_university_prem","Adelaide University",1,16,0,0,16,150,1065,-915,1,0]
];
function premierTable(rows,team){
 return '<div class="table-wrap" tabindex="0" style="overflow-x:auto"><table><thead><tr>'+
   ['Pos','Club','Pts','P','W','D','L','F','A','+/−','TB','LB'].map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(([key,name,...stats],j)=>'<tr><td>'+(j+1)+'</td><td>'+team(key,name)+'</td>'+stats.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
const waId='rugbywa-premier-grade';
// Published positions and bonus points include the union's administrative decisions.
const waStandings2026=[
 ["wa_cottesloe_prem","Cottesloe",65,15,14,0,1,525,327,198,7,1],
 ["wa_palmyra_prem","Palmyra",52,15,11,0,4,621,449,172,6,2],
 ["wa_wanneroo_prem","Wanneroo",44,15,9,0,6,481,397,84,4,4],
 ["wa_nedlands_prem","Nedlands",42,15,8,0,7,576,437,139,6,4],
 ["wa_uwa_prem","UWA",30,15,8,0,7,509,440,69,3,1],
 ["wa_associates_prem","Associates",25,15,5,0,10,391,565,-174,2,3],
 ["wa_wests_scarborough_prem","Wests Scarborough",32,14,7,0,7,394,390,4,2,2],
 ["wa_southern_lions_prem","Southern Lions",25,14,5,1,8,345,440,-95,1,2],
 ["wa_kalamunda_prem","Kalamunda",23,14,4,2,8,300,417,-117,1,2],
 ["wa_joondalup_brothers_prem","Joondalup Brothers",22,14,4,1,9,363,543,-180,2,2],
 ["wa_perth_bayswater_prem","Perth Bayswater",17,14,3,0,11,349,459,-110,0,5]
];
function showWaStandings(panel,team){
 if(!panel)return;
 panel.hidden=false;
 panel.innerHTML='<h2>2026 regular-season ladders</h2>'+
 ['A','B'].map((group,i)=>{
  const rows=i?waStandings2026.slice(6):waStandings2026.slice(0,6);
  return '<h3>Conference '+group+'</h3>'+premierTable(rows,team);
 }).join('')+
 '<p class="small">The top two in Conference A advanced to the semi-finals. Third and fourth in A and the top two in B reached the quarter-finals. Associates were relegated.</p>'+
 '<p class="small">UWA lost six competition points. Wanneroo received a default win over Nedlands on 4 July after the 21–50 result was overturned. The published ladder totals differ by 10 points across the two conferences. WCR excludes the default from Elo.</p>';
}
const profileId=document.getElementById('leagueRows')?.dataset.competition;
const includeDefaults=[waId,bundesligaId].includes(profileId);
const leagueData=()=>XVN.load('../',{includeUnratedMatches:includeDefaults});
if(profileId==='aru-gallaher-shield'){
 const target=new URL('auckland-club-rugby.html',location.href);
 target.search=location.search;target.hash=location.hash;target.searchParams.set('division','D1');
 location.replace(target.href);
}else{
(!includeDefaults&&profileId!==sydneyId&&profileId!=='auckland-club-rugby'&&window.WCRMatchStore?.profile?window.WCRMatchStore.profile('league',leagueData):leagueData()).then(async data=>{
 const body=document.getElementById('leagueRows'),id=XVN.competitionKey(body?.dataset.competition);if(!body||!id)return;
 const parent=XVN.conferences?.find(p=>p.children.includes(id));
 if(parent){
  const query=new URLSearchParams(location.search);
  query.set('body',data.competitionsById.get(id).governing_body);
  return location.replace(parent.parent_conference_id+'.html?'+query+location.hash);
 }
 const acr=id==='auckland-club-rugby',canterbury=id==='crfu-bascik-transport-cup';
 const sydney=id===sydneyId;
 const belongs=m=>(sydney&&m.competition_id===tooheysId)||XVN.competitionKey(m.competition_id||XVN.sourceLeagueIds[m.league_id])===id||(acr&&m.competition_id==='aru-gallaher-shield');
 const archives=acr?data.seasonArchives||{}:{};
 let comp=data.competitionsById.get(id);
 if(!comp)throw Error('Competition not found in competitions_meta.csv');
 if(sydney)comp={...comp,description:comp.description+' The Tooheys New Cup was a separate premiership from 2002 to 2006. Select its tab for the 2002–2006 seasons.'};
 if(acr)comp={...comp,description:'Auckland senior club rugby, including the Premier Gallaher Shield, lower divisions, AR Cup and preseason knockouts.',format:'Premier, lower divisions and knockout competitions'};
 if(canterbury)comp={...comp,description:'Canterbury senior club rugby. Select Metro or Country to explore recorded seasons.',format:'Metro and Country club rugby'};
 document.title=comp.competition_name+' | World Club Rugby';
 const heading=document.getElementById('competitionName');
 if(heading)heading.textContent=comp.competition_name; const conf=heading?.parentNode.querySelector('.eyebrow'); if(conf&&!usaPage)conf.textContent=[comp.city,comp.country].filter(Boolean).join(', ');
 const description=document.getElementById('competitionDescription');if(description){description.textContent=comp.description||'Competition information will be added soon.';if(['craa-d1a-california','craa-d1a-rocky-mountain'].includes(id)){const a=document.createElement('a');a.href='craa-d1a-pac.html';a.textContent=' Historical PAC Rugby archive';description.append(a);}}
 // Collegiate competition profiles use the same standalone crest as their directory cards.
 if(comp.rugby_category==='collegiate'&&heading){
  const hero=heading.closest('.competition-hero');
  if(hero){
   const logo=document.createElement('img');
   const path=String(comp.logo||'').trim().replace(/^(?:\.\/|\/)/,'');
   const fallback='../assets/wcr-collegiate.png';
   logo.className='collegiate-profile-crest';
   logo.alt='';
   logo.width=176;logo.height=176;
   logo.onerror=()=>{logo.onerror=null;logo.src=fallback;};
   logo.src=path?'../'+path:fallback;
   hero.classList.add('collegiate-profile-hero');
   hero.prepend(logo);
  }
 }
 const website=safeUrl(comp.website);
 const fields=[['Union',comp.union],['City',comp.city],['Region',comp.region],['State',comp.state],['Country',comp.country],['Format',comp.format],['Official website',website?'<a href="'+esc(website)+'" target="_blank" rel="noopener noreferrer">Visit website ↗</a>':'']];
 const map=document.getElementById('competitionMap');const interactive=map?.classList.contains('wcr-interactive-map'),includeCampus=map?.dataset.campusReferences==='true';const cityMap=interactive?document.getElementById('cityMap'):map;
 if(cityMap){const query=[comp.city,comp.country].filter(Boolean).join(', ');cityMap.innerHTML='<iframe loading="lazy" title="Map of '+esc(query)+'" src="https://www.google.com/maps?q='+encodeURIComponent(query)+'&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';} const facts=document.getElementById('competitionFacts');if(facts)facts.innerHTML=fields.filter(([,v])=>String(v||'').trim()).map(([k,v])=>'<div class="competition-fact"><span>'+esc(k)+'</span><strong>'+(k==='Official website'?v:esc(v))+'</strong></div>').join('');
 const bucs=id==='bucs-super-rugby';
 const splitSeason=bucs||id===bundesligaId||id==='all-ireland-league-d1a';
 const gradeLabel=d=>sydney&&d==='D1'?'Shute Shield':sydney&&d==='Tooheys'?'Tooheys New Cup':d==='UNVERIFIED'?'Unconfirmed division':acr&&d==='D1'?'Premier Gallaher Shield':canterbury&&d==='D1'?'Canterbury Metro Premier':canterbury&&d==='Country'?'Canterbury Country Premier':d==='AR-Cup'?'AR Cup':d==='Preseason'?'Preseason':XVN.premierDivision(d,comp)?'Premier':bucs&&d==='D1AA'?'Premier 1':bucs&&d==='D2'?'Premier 2':bucs&&d==='D1A'?'Super Rugby':divisionLabel(d);
 const college=comp.rugby_category==='collegiate';
 const club=comp.rugby_category==='club';
 const requestedGrade=new URLSearchParams(location.search).get('division');
 const filtered=club||college;
 const crumbs=college?document.createElement('nav'):null;
 if(crumbs){
  crumbs.setAttribute('aria-label','Breadcrumb');
  crumbs.style.padding='18px 0';
  document.querySelector('main').prepend(crumbs);
 }
 // The compact profile collapses overlapping BIG 10 memberships. Recover both
 // pathways for a division link without changing the default profile or ratings.
 if(id==='ncr-big-ten-d1'&&requestedGrade){
  try{
  const {summary}=await WCRMatchStore.view('../',{category:'collegiate'});
  for(const row of summary.metadata.memberships.filter(m=>m.competition_id==='craa-d1a-big-ten')){
   if(!data.teamCompetitions.some(m=>m.competition_id===id&&m.team_id===row.team_id&&m.division===row.division&&m.season===row.season))
    data.teamCompetitions.push({...row,competition_id:id,source_competition_id:row.competition_id});
  }
  }catch(error){console.warn('Using compact BIG 10 membership data',error);}
 }
 const seasonLabel=s=>splitSeason||(id==='craa-d1a-california'&&+s>=2019)?(Number(s)-1)+'–'+String(s).slice(-2):s;
 if(college&&!document.getElementById("competitionDivision")){
  const label=document.getElementById('competitionSeason').closest('label');
  const noun=college?'Team':'Club';
  label.insertAdjacentHTML('afterend','<label>Division <select id="competitionDivision" class="select"></select></label><label>'+noun+' <input id="competitionSearch"  class="select" type="search" placeholder="Search '+noun.toLowerCase()+'s"></label>');
 }
 const members=data.teamCompetitions.filter(belongs);
 const leagueGames=data.matches.filter(belongs);
 const yearOrder=(a,b)=>b.localeCompare(a,'en',{numeric:true});
 const seasons=[...new Set([...members,...(club?leagueGames:[])].map(m=>String(m.season)))].sort(yearOrder);
 const select=document.getElementById('competitionSeason');
 const requested=new URLSearchParams(location.search).get('season');
 function years(values,preferred){
  select.replaceChildren(...values.map(s=>new Option(seasonLabel(s)+' season',s)));
  select.value=values.includes(preferred)?preferred:values[0]||'';
  select.disabled=!values.length;
 }
 years(seasons,requested);
 const division=document.getElementById('competitionDivision');
 let search=document.getElementById('competitionSearch');
 let active='',tabs;
 // Keep games in their own grade even when a cup shares a team's regular-season division.
 function grade(m){
  if(sydney&&m.competition_id===tooheysId)return 'Tooheys';
  if(acr&&/^AR_CUP_/.test(m.match_type))return 'AR-Cup';
  if(acr&&/^AKL_KNOCKOUT_/.test(m.match_type))return 'Preseason';
  const code=m.division||m.level||'';
  if(canterbury&&code==='D1'&&/country/i.test([m.conference,m.league_id,m.source_values?.division].join(' ')))return 'Country';
  return code;
 }
 const codesFor=m=>[...new Set([grade(m),...(!acr&&!canterbury&&!sydney?[m.home_source_division,m.away_source_division]:[])].flatMap(d=>String(d||'').split('/')).filter(Boolean))];
 const cup=d=>d==='AR-Cup'||d==='Preseason';
 const inGrade=(m,d)=>!d||codesFor(m).includes(d);
 const clubMembers=members.filter(m=>!acr||m.competition_id==='aru-gallaher-shield'||m.division!=='D1');
 if(club){
  division?.closest('label')?.remove();
  if(!search){
   select.closest('label').insertAdjacentHTML('afterend','<label>Club <input id="competitionSearch" class="select" type="search" placeholder="Search clubs"></label>');
   search=document.getElementById('competitionSearch');
  }
  const grades=new Set([...clubMembers,...leagueGames].flatMap(codesFor));
  if(canterbury){grades.add('D1');grades.add('Country');}
  const order=d=>d==='D1'?0:d==='Country'||d==='Tooheys'?1:cup(d)?3:2;
  const codes=[...grades].sort((a,b)=>order(a)-order(b)||a.localeCompare(b,'en',{numeric:true}));
  // Ungraded memberships must remain visible even if only one named grade exists.
  if(!sydney&&!acr&&!canterbury&&(codes.length>1||clubMembers.some(m=>!m.division)))codes.unshift('');
  active=codes.includes(requestedGrade)?requestedGrade:codes[0]||'';
  tabs=document.createElement('div');tabs.className='club-grade-tabs';
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Competition division');
  const style=document.createElement('style');
  style.textContent='.club-grade-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0}.club-grade-tabs button{font:inherit;font-size:15px;font-weight:700;cursor:pointer;padding:10px 16px;background:white;color:#075653;border:1px solid #b9d3d1;border-radius:10px}.club-grade-tabs button:hover{border-color:#007f7f}.club-grade-tabs button[aria-pressed=true]{background:#075653;color:white;border-color:#075653}.club-grade-tabs button:focus-visible{outline:3px solid #00a79d;outline-offset:3px}';
  document.head.append(style);
  heading.closest('.competition-hero').after(tabs);
  for(const d of codes){
   const button=document.createElement('button');button.type='button';button.dataset.grade=d;
   button.textContent=d?gradeLabel(d):'All divisions';
   button.onclick=()=>{active=d;search.value='';setDivisions();draw(select.value);};
   tabs.append(button);
  }
 }
 const metaFor=m=>data.metaById.get(XVN.key(m.team_id))||{};
 const matchesSearch=m=>{
  const t=metaFor(m),q=search?.value.trim().toLowerCase();
  return !q||[t.team_name,t.city,t.state,t.stadium,t.geographic_union,t.local_area_union].join(' ').toLowerCase().includes(q);
 };
 function setDivisions(){
  if(club){
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.grade===active));
   const available=[...new Set([...clubMembers,...leagueGames].filter(m=>inGrade(m,active)).map(m=>String(m.season)))].sort(yearOrder);
   years(available,select.value);
   if(!available.length)select.add(new Option('No seasons recorded',''));
   const url=new URL(location.href);
   if(active)url.searchParams.set('division',active);else url.searchParams.delete('division');
   if(select.value)url.searchParams.set('season',select.value);else url.searchParams.delete('season');
   window.history.replaceState(null,'',url);
   return;
  }
  if(!filtered)return;
  const previous=division.value||(!division.dataset.ready?requestedGrade:'');
  division.dataset.ready='1';
  const codes=[...new Set(members.filter(m=>String(m.season)===select.value).map(m=>m.division).filter(Boolean))].sort();
  division.replaceChildren(new Option('All divisions',''),...codes.map(d=>new Option(XVN.divisionFilterLabel(d,gradeLabel(d)),d)));
  if(college)for(const d of ['D2','D3'])if(!codes.includes(d)&&codes.includes('D2/D3')){
   codes.push(d);division.add(new Option(gradeLabel(d),d));
  }
  if(bucs)for(const [value,name] of [['Premier','Premier 1 and 2'],['Finals','National Championships']]){
   codes.push(value);division.add(new Option(name,value));
  }
  division.value=codes.includes(previous)?previous:'';
 }
 const links=new Map();
 if(interactive)for(const group of XVN.clubGroups(data.teams)){
  for(const team of group.teams)if(group.club.slug)links.set(XVN.key(team.team_id),'../clubs/'+XVN.clubProfilePath(group,team));
 }
 function unionCell(team,meta,m){
  if(!usaPage)return esc([m.movement,XVN.competitionHistoryLabel(m.source_competition_id)].filter(Boolean).join(' · ')||'—');
  const label=team?.geographic_union||meta.geographic_union||'—';
  const home=team?.home_union_id;
  if(home&&home!==id)return '<a class="home-union" href="'+encodeURIComponent(home)+'.html">'+esc(label)+'</a>';
  return esc(id==='mwru-mens-premiership'&&meta.local_area_union||label);
 }
 const australian=id==='australian-club-championship';
 const history=document.getElementById('competitionHistory');
 const resultsPage=comp.rugby_category==='collegiate'?'collegiate-results.html':'club-results.html';
 const selectedId=()=>sydney&&active==='Tooheys'?tooheysId:id;
 const resultsUrl=year=>'../'+resultsPage+'?competition='+encodeURIComponent(acr&&active==='D1'?'aru-gallaher-shield':selectedId())+'&amp;season='+encodeURIComponent(year);
 const historyLink=year=>'<a class="competition-history-item" href="'+resultsUrl(year)+'" title="View '+esc(year)+' results"><strong>'+esc((id===bundesligaId||id==='craa-d1a-california')?seasonLabel(year):year)+'</strong> · ';
 if(history&&!club){history.innerHTML=seasons.map(s=>{const rows=members.filter(m=>String(m.season)===s);const divisions=[...new Set(rows.map(m=>m.division).filter(Boolean))].sort();return historyLink(s)+new Set(rows.map(m=>XVN.key(m.team_id))).size+(usaPage?' teams · ':' clubs · ')+esc(divisions.map(gradeLabel).join(', ')||'Division not set')+'</a>';}).join('');}
 if(id==='act-john-i-dent-cup' && history){
  const finals=new Map(data.matches.filter(m=>m.competition_id===id && m.is_grand_final).map(m=>[String(m.season),m]));
  const label=(m,side)=>{
   const key=XVN.key(m[side+'_team_id']);
   if(key==='gungahlin_prem' && m.season<=1995)return 'Daramalan Eagles';
   return esc(m[side+'_team_name'] || data.metaById.get(key)?.team_name || key);
  };
  history.innerHTML=seasons.map(year=>{
   const m=finals.get(year);
   const start=historyLink(year);
   if(!m)return start+'No final recorded</a>';
   const [a,b]=m.home_score>=m.away_score?['home','away']:['away','home'];
   const shared=m.home_score===m.away_score;
   return start+(shared?'Shared title · ':'')+label(m,a)+' '+m[a+'_score']+'–'+m[b+'_score']+' '+label(m,b)+(year==='1951'?' (score disputed)':'')+'</a>';
  }).join('');
 }
 if(australian&&history){
  const finals=data.matches.filter(m=>m.competition_id===id).sort((a,b)=>b.season-a.season);
  const club=(m,side)=>{
   const team=data.byId.get(XVN.key(m[side+'_team_id']));
   const label=esc(m[side+'_team_name']);
   return team?.slug?'<a href="../clubs/'+encodeURIComponent(team.slug)+'.html">'+label+'</a>':label;
  };
  const cells=finals.map(m=>{
   const home=m.home_score>m.away_score;
   const date=m.date_precision==='year'?m.season:window.WCRMatchStore.formatResultDate(m.date_utc);
   const score=Math.max(m.home_score,m.away_score)+'–'+Math.min(m.home_score,m.away_score);
   return '<tr><td><a class="text-link" href="'+resultsUrl(m.season)+'">'+esc(date)+'</a></td><td><strong>'+club(m,home?'home':'away')+'</strong></td><td>'+score+(m.source_values?.extra_time?' (AET)':'')+'</td><td>'+club(m,home?'away':'home')+'</td><td>'+esc(m.venue_name)+'</td></tr>';
  });
  history.className='table-wrap';
  history.innerHTML='<table><thead><tr><th>Date</th><th>Champion</th><th>Score</th><th>Runner-up</th><th>Venue</th></tr></thead><tbody>'+cells.join('')+'</tbody></table><p class="small">The 1987 final was tied 10–10 after 80 minutes. The unions did not sanction the 1997 match. The championship was not contested in 2012 or 2022.</p>';
 }
 const store=window.WCRMatchStore;
 let guide;
 if(acr){
  guide=document.createElement('section');
  guide.className='panel section';
  guide.innerHTML=
   '<h2>How the Premier finals work</h2>'+
   '<p>The round robin determines which trophy each club can contest. In a four-team section, the two semifinal winners meet in the final. Only the top section can win the Auckland Premier championship.</p>'+
   '<p><strong>Gallaher Shield · 1st overall</strong><br>The winner of the top section is Auckland’s Premier champion.</p>'+
   '<p><strong>Jubilee Trophy · 5th overall</strong><br>The second section plays for fifth place. Auckland Rugby introduced the trophy in 1933 to mark its 50th anniversary.</p>'+
   '<p><strong>Portola Trophy · 9th overall</strong><br>The winner of the third section finishes ninth. First awarded in 1955, it was originally called the Portola Festival Trophy.</p>'+
   '<p>Formats vary by season. In 2019, teams played in two pools before splitting into a top eight and a bottom eight. The fourth section played for the President’s Cup.</p>';
  document.getElementById('competitionFacts')?.after(guide);
 }
 const allegheny=id==='ncr-allegheny-d2';
 // League profiles normally omit unrated results. Include reported administrative scores here.
 const conferenceMatches=allegheny?(await WCRMatchStore.view('../',{category:'collegiate',includeMatches:true,includeUnratedMatches:true})).matches.filter(m=>m.competition_id===id):data.matches;

 const ladders=sydney?[]:store?.seasonTables?.(leagueGames,id,XVN.key)||[];
 function draw(season){
  const choice=club?active:filtered?division.value:'';
  const shield=acr&&choice==='D1';
  if(guide)guide.hidden=!shield;
  if(club&&history&&!australian&&id!=='act-john-i-dent-cup'){
   if(id==='qpr-hospital-cup'&&(!choice||choice==='D1')){
    history.innerHTML=queenslandHistory(leagueGames.filter(m=>inGrade(m,'D1')),resultsUrl);
   }else if(sydney||id===tooheysId){
    const played=new Set(leagueGames.filter(m=>inGrade(m,choice)).map(m=>String(m.season)));
    const currentCup=selectedId()===tooheysId;
    if(history.dataset.sydneyTab!==String(currentCup)){
     history.innerHTML=sydneyHistory(currentCup,played,resultsUrl);
     history.dataset.sydneyTab=String(currentCup);
    }
   }else history.innerHTML=Array.from(select.options).filter(o=>o.value).map(o=>{
    const year=o.value;
    const ids=new Set(clubMembers.filter(m=>String(m.season)===year&&inGrade(m,choice)).map(m=>XVN.key(m.team_id)));
    const games=leagueGames.filter(m=>String(m.season)===year&&inGrade(m,choice));
    if(!ids.size)for(const game of games)for(const team of [game.home_team_id,game.away_team_id])if(team)ids.add(XVN.key(team));
    if(id===bundesligaId&&year==='2026')return historyLink(year)+'SC Frankfurt 1880 35–10 SC Neuenheim · '+ids.size+' clubs · '+games.length+' fixtures</a>';
    if(id===saId&&year==='2026')return historyLink(year)+'Brighton 38–14 Burnside · '+ids.size+' clubs · '+games.length+' matches</a>';
    if(id===waId&&year==='2026')return historyLink(year)+'Cottesloe 39–21 Wanneroo · '+ids.size+' clubs · '+games.length+' fixtures</a>';
    return historyLink(year)+ids.size+' clubs · '+games.length+' matches</a>';
   }).join('')||'<p>No recorded seasons.</p>';
  }
  const selectedGames=club?leagueGames.filter(m=>String(m.season)===String(season)&&inGrade(m,choice)):leagueGames;
  const visibleTables=club&&choice?store.seasonTables(selectedGames,selectedId(),XVN.key):ladders;
  const fits=d=>!choice||choice===d||(college&&String(d).split('/').includes(choice))||
   (bucs&&(choice==='Premier'?['D1AA','D2'].includes(d):choice==='Finals'&&d==='D1A'));
  if(crumbs){
   const home='../collegiate-competitions.html';
   const paths=[...new Set(members.filter(m=>String(m.season)===String(season)&&fits(m.division))
    .flatMap(m=>m.division.split('/').filter(d=>/^D[0-9]+A*$/.test(d)&&(!choice||d===choice)).map(d=>m.governing_body+' '+d)))];
   const trail=bucs||/cup|national/.test(id)?'':paths.map(p=>'<a href="'+home+'?division='+encodeURIComponent(comp.country+'-'+p.replace(' ','-'))+'">'+esc(p)+'</a>').join(' / ');
   crumbs.innerHTML='<a href="'+home+'">Collegiate</a> › <a href="'+home+'?country='+encodeURIComponent(comp.country)+'">'+esc(comp.country)+'</a> › '+(trail?trail+' › ':'')+esc(comp.competition_name)+(bucs&&choice?' · '+esc(division.selectedOptions[0].textContent):'');
  }
  store?.showTables?.(body,club?visibleTables:ladders.filter(t=>choice!=='Finals'&&fits(t.division)),season,seasonLabel(season),
   key=>resultTeamLink(data,key,links),g=>g.pool||(XVN.premierDivision(g.division,comp)?'Premier':g.division),esc);
 if(id===bundesligaId&&String(season)==='2026'&&(!choice||choice==='D1')){
  const panel=document.getElementById('seasonLadder');
  if(panel){
   panel.hidden=false;
   panel.innerHTML='<h2>2025–26 regular-season ladder</h2><p class="small">Frankfurt and Neuenheim qualified for the final. Frankfurt received a 50–0 win by default and RG Heidelberg lost two competition points. The walkover carries no Elo points.</p>'+
    premierTable(bundesligaStandings2026,(key,name)=>resultTeamLink(data,key,links,name))+
    '<p class="small">RC Luxembourg retained their place after both Bundesliga 2 finalists withdrew.</p>';
  }
 }
 if(id===saId&&String(season)==='2026'&&(!choice||choice==='D1')){
  const panel=document.getElementById('seasonLadder');
  if(panel){
   panel.hidden=false;
   panel.innerHTML='<h2>2026 regular-season ladder</h2><p class="small">Brighton and Old Collegians qualified for the major semi-final. Burnside and Southern Suburbs qualified for the minor semi-final.</p>'+premierTable(saStandings2026,(key,name)=>resultTeamLink(data,key,links,name));
  }
 }
 if(id===waId&&String(season)==='2026'&&(!choice||choice==='D1'))showWaStandings(document.getElementById('seasonLadder'),(key,name)=>resultTeamLink(data,key,links,name));
 if(selectedId()==='qpr-hospital-cup'&&queenslandArchiveTables[season])showArchiveLadder(document.getElementById('seasonLadder'),season,
  (key,name)=>resultTeamLink(data,key,links,name),queenslandArchiveTables);
 if(selectedId()==='qpr-hospital-cup'&&queenslandPlayoffNotes[season]){
  document.getElementById('seasonLadder')?.insertAdjacentHTML('beforeend','<p class="small">'+esc(queenslandPlayoffNotes[season])+'</p>');
 }
 if((selectedId()===tooheysId&&Number(season)>=2002)||(sydney&&choice==='D1'&&String(season)==='2001'))showArchiveLadder(document.getElementById('seasonLadder'),season,
  (key,name)=>resultTeamLink(data,key,links,name));
 if(allegheny&&String(season)==='2026'){
  // Published totals include postseason games and one Division IV standings credit.
  const standings={
 "D2": [
  ["iup_uni",32,6,1,0,182,284,102],
  ["dayton_uni",19,3,2,1,74,225,151],
  ["ohio_university_uni",14,2,2,1,21,153,132],
  ["kent_state_uni",10,2,4,0,-68,175,243],
  ["west_virginia_uni",1,0,4,0,-164,53,217]
 ],
 "D3": [
  ["slippery_rock_uni",30,6,0,0,298,352,54],
  ["franciscan_uni",20,4,2,0,164,260,96],
  ["xavier_uni",20,4,3,0,-96,173,269],
  ["robert_morris_uni",16,3,4,0,-131,141,272],
  ["hillsdale_uni",4,1,3,0,-121,36,157],
  ["john_carroll_uni",1,0,5,0,-152,35,187]
 ],
 "D4": [
  ["slippery_rock_xv2_uni",24,5,0,0,300,350,50],
  ["cedarville_uni",22,4,1,0,152,218,66],
  ["grove_city_uni",17,3,3,0,20,137,117],
  ["geneva_uni",10,2,3,0,18,171,153],
  ["suny_fredonia_uni",5,1,4,0,-327,33,360],
  ["pitt_johnstown_uni",3,0,4,0,-142,43,185]
 ]
};
  const panel=document.getElementById('seasonLadder');
  if(panel){
   panel.hidden=false;
   panel.innerHTML='<h2>2026/27 conference standings</h2><p class="small">Includes postseason results. Non-standings games are excluded. Slippery Rock XV 2 received a 28–0 standings credit. Reported 28–0 scores are unrated pending confirmation.</p>'+
    Object.entries(standings).filter(([d])=>fits(d)).map(([d,teams])=>
     '<h3>'+esc(d)+'</h3><div class="table-wrap" style="overflow-x:auto"><table><thead><tr>'+
     ['Pos','Team','Pts','W','L','T','PD','PS','PA'].map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
     teams.map(([key,...values],i)=>'<tr><td>'+(i+1)+'</td><td>'+resultTeamLink(data,key,links)+'</td>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>').join('');
  }
 }
 const finalists=bucs&&choice==='Finals'?new Set(leagueGames.filter(m=>String(m.season)===season&&/quarter|semi|national championship/i.test(m.match_type)).flatMap(m=>[m.home_team_id,m.away_team_id])):null;
 const aucklandArchive=archives[season];
 const roster=club?clubMembers.filter(m=>String(m.season)===String(season)&&inGrade(m,choice)):members;
 if(club&&(!roster.length||cup(choice))){
  const seen=new Set(roster.map(m=>XVN.key(m.team_id)));
  for(const m of selectedGames)for(const team_id of [m.home_team_id,m.away_team_id]){
   if(!team_id||seen.has(XVN.key(team_id)))continue;
   seen.add(XVN.key(team_id));roster.push({team_id,season,division:choice||grade(m),competition_id:id});
  }
 }
 const rows=roster.filter(m=>String(m.season)===String(season)&&
  (!filtered||((club||fits(m.division))&&(!finalists||finalists.has(m.team_id))&&matchesSearch(m)))).sort((a,b)=>{const rank=m=>{const r=data.byId.get(XVN.key(m.team_id))?.rank;return r!=null&&Number.isFinite(Number(r))&&Number(r)>0?Number(r):Infinity;};return rank(a)-rank(b)||String(data.metaById.get(XVN.key(a.team_id))?.team_name||a.team_id).localeCompare(String(data.metaById.get(XVN.key(b.team_id))?.team_name||b.team_id));});
  if(interactive){
   const teams=[...new Set(rows.map(m=>XVN.key(m.team_id)))].map(team_id=>{const t=data.byId.get(team_id),meta=data.metaById.get(team_id)||{};return {...meta,team_id,name:meta.team_name||t?.name||team_id};});
   const note=document.getElementById('competitionMapNote'),missing=document.getElementById('competitionMapMissing');
   if(window.WCRProMap){
    if(!map.dataset.initialized){map.replaceChildren();map.dataset.initialized='true';}
    if(cityMap){
     const hasPins=window.WCRProMap.locations(teams,{includeCampus}).groups.length>0;
     map.hidden=!hasPins;
     cityMap.closest('details').open=!hasPins;
    }
    if(usaPage)map.hidden=false;
    window.WCRProMap.render(map,teams,note,missing,{
     profile:t=>links.get(t.team_id)||'',
     includeCampus,
     locationNote:id===bundesligaId?'SC Neuenheim and Heidelberger RK use approximate pins at the rugby museum and on Harbigweg respectively. Other pins represent home grounds or sports complexes.':usaPage?'Pins show recorded grounds or sports complexes. Venues can change between seasons.':'Representative recorded home grounds and sports-complex locations, not necessarily the grounds used in the selected season.'
    });
    if(usaPage&&!window.WCRProMap.locations(teams).groups.length){
     map.hidden=true;
     note.textContent=teams.length?'No mapped grounds for this selection.':'No teams match these filters.';
    }
   }else{map.textContent='Interactive map unavailable.';if(cityMap)cityMap.closest('details').open=true;}
  }
  body.innerHTML=rows.map(m=>{const t=data.byId.get(XVN.key(m.team_id)),meta=data.metaById.get(XVN.key(m.team_id))||{},name=meta.team_name||m.team_id,rank=t?.rank??'—';let logo=String(meta.logo||'');if(logo.startsWith('./'))logo=logo.slice(2);if(logo.startsWith('/'))logo=logo.slice(1);logo=logo?'../'+logo:'';const url=usaPage&&links.get(XVN.key(m.team_id))||t&&'../clubs/'+encodeURIComponent(t.slug)+'.html';const teamCell=t?'<a class="teamcell" href="'+esc(url)+'"><span class="badge">'+(logo?'<img '+smallLogoAttrs(logo)+' alt="" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.parentElement.textContent=\''+esc(initials(name))+'\'">':initials(name))+'</span>'+esc(name)+'</a>':'<span class="teamcell"><span class="badge">'+(logo?'<img '+smallLogoAttrs(logo)+' alt="" onerror="if(this.dataset.original){const original=this.dataset.original;delete this.dataset.original;this.src=original;return;}this.parentElement.textContent=\''+esc(initials(name))+'\'">':initials(name))+'</span>'+esc(name)+'</span>';return '<tr><td>'+rank+'</td><td>'+teamCell+'</td><td>'+esc(gradeLabel(club&&choice?choice:m.division))+'</td><td>'+unionCell(t,meta,m)+'</td><td>'+(t?.rank!=null?Number(t.wcr_rating).toFixed(1):'—')+'</td></tr>';}).join('')||'<tr><td colspan="5" class="empty">'+(usaPage?'No teams match these filters.':'No team membership recorded for this season.')+'</td></tr>';
  const old=document.getElementById('conferenceResults');if(old)old.remove();
  const afterLadder=section=>(document.getElementById('seasonLadder')||body.closest('.table-wrap')).after(section);
  if(club&&!season){
   document.getElementById('seasonNote').textContent='No seasons or results recorded yet for '+gradeLabel(choice)+'.';
   return;
  }
  if(australian){
   const m=data.matches.find(x=>x.competition_id===id&&String(x.season)===String(season));
   if(m){
    const winner=m.home_score>m.away_score?m.home_team_name:m.away_team_name;
    document.getElementById('seasonNote').textContent=season+' champion · '+winner+' · '+Math.max(m.home_score,m.away_score)+'–'+Math.min(m.home_score,m.away_score)+(m.source_values?.extra_time?' after extra time':'')+' · '+m.venue_name;
   }
  }
  const teamSet=new Set(rows.map(m=>XVN.key(m.team_id)));
  const searched=m=>!search?.value.trim()||teamSet.has(XVN.key(m.home_team_id))||teamSet.has(XVN.key(m.away_team_id));
  if((club&&!acr&&id!=='fiji-skipper-cup')||bucs){
   const teamIds=new Set(rows.map(m=>XVN.key(m.team_id)));
   const fixtures=club?selectedGames.filter(searched):leagueGames.filter(m=>String(m.season)===String(season)&&
    fits(m.level)&&(choice!=='Finals'||/quarter|semi|national championship/i.test(m.match_type))&&searched(m));
   if(!australian)document.getElementById('seasonNote').textContent=teamIds.size+(teamIds.size===1?' team · ':' teams · ')+seasonLabel(season)+' season. Rankings and ratings are current.';
   const section=document.createElement('section');section.id='conferenceResults';section.className='section';
   fixtures.sort((a,b)=>String(b.date_utc||'').localeCompare(String(a.date_utc||''))||String(a.match_id).localeCompare(String(b.match_id)));
   const stageFor=store.resultStages(selectedGames);
   const results=fixtures.map(m=>{
    const stage=club?(m.is_grand_final?'Final':m.source_round||m.round||stageFor(m)):m.is_grand_final?'Final':m.source_round||m.round||(splitSeason&&m.match_type!=='Regular Season'?m.match_type:'');
    const label=[bucs?gradeLabel(m.level):m.level==='UNVERIFIED'?'':m.level,stage].filter(Boolean).join(' · ');
    return '<tr><td>'+esc(m.date_precision==='year'?String(m.season):window.WCRMatchStore.formatResultDate(m.date_utc))+'<small>'+esc(label)+'</small></td><td>'+resultTeamLink(data,m.home_team_id,links)+'</td><td><strong>'+esc(m.match_status==='unscored-forfeit'&&includeDefaults?'Home win by default':m.home_score+'–'+m.away_score)+'</strong>'+(m.match_status==='scored-forfeit'?'<small>Forfeit</small>':'')+'</td><td>'+resultTeamLink(data,m.away_team_id,links)+'</td></tr>';
   }).join('');
   section.innerHTML='<div class="section-head"><h2>Results</h2><span class="small">'+(includeDefaults?fixtures.length+' fixtures · '+fixtures.filter(m=>m.rating_eligible).length+' rated':fixtures.length+(fixtures.length===1?' match':' matches')+' included in WCR ratings')+'</span></div>'+
    (results?'<div class="table-wrap"><table><thead><tr><th>Date</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+results+'</tbody></table></div>':'<p class="small">No rated results for this selection.</p>');
   afterLadder(section);
   return;
  }
  if(id==='fiji-skipper-cup'){
   const fixtures=selectedGames.filter(searched).sort((a,b)=>b.date_utc.localeCompare(a.date_utc)||a.match_id.localeCompare(b.match_id));
   const final=fixtures.find(m=>m.is_grand_final);
   if(final){
    const winner=final.home_score>final.away_score?final.home_team_id:final.away_team_id;
    document.getElementById('seasonNote').textContent=season+' champion · '+XVN.teamName(data,winner)+' · '+Math.max(final.home_score,final.away_score)+'–'+Math.min(final.home_score,final.away_score);
   }
   const section=document.createElement('section');section.id='conferenceResults';section.className='section panel';
   section.innerHTML='<div class="section-head"><h2>Results</h2><span class="small">'+fixtures.length+' matches</span></div><div class="table-wrap"><table><thead><tr><th>Date</th><th>Stage</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+
    fixtures.map(m=>'<tr><td>'+esc(store.formatResultDate(m.date_utc))+'</td><td>'+esc(m.source_round||store.resultStages(fixtures)(m))+'</td><td>'+resultTeamLink(data,m.home_team_id,links)+'</td><td><strong>'+esc(m.home_score+'–'+m.away_score)+'</strong></td><td>'+resultTeamLink(data,m.away_team_id,links)+'</td></tr>').join('')+'</tbody></table></div><p class="small">Senior men’s results only. Some dates use the reported round weekend; official bonus points are not available for every match.</p>';
   afterLadder(section);
   return;
  }
  if(acr){
   const seasonRows=selectedGames.filter(searched);
   const defaults=(aucklandArchive?.defaults||[]).filter(m=>searched(m)&&(cup(choice)?grade(m)===choice:shield&&!cup(grade(m))));
   const games=[...new Map([...defaults,...seasonRows].map(m=>[m.match_id||[m.date_utc,m.home_team_id,m.away_team_id].join('/'),m])).values()]
    .sort((a,b)=>b.date_utc.localeCompare(a.date_utc));
   const section=document.createElement('section');
   section.id='conferenceResults';section.className='section panel';
   const stage=store.resultStages(games);
   const group=m=>/^AR_CUP_/.test(m.match_type)?'AR Cup':/^AKL_KNOCKOUT_/.test(m.match_type)?'Preseason':shield?'Premier Gallaher Shield':gradeLabel(choice);
   const event=m=>{
    const trophy=(m.match_type||'').match(/(?:^|_)(JUBILEE|PORTOLA|PRESIDENTS|PLATE|BOWL|POLLARD|WAKA_NATHAN)(?:_|$)/)?.[1];
    const names={JUBILEE:'Jubilee Trophy',PORTOLA:'Portola Trophy',PRESIDENTS:'President’s Cup',PLATE:'Plate',BOWL:'Bowl',POLLARD:'Pollard',WAKA_NATHAN:'Waka Nathan'};
    const round=shield&&aucklandArchive?.rounds?.[m.match_id];
    const pool=shield&&aucklandArchive?.pools?.[m.match_id];
    const trophyRound=shield&&aucklandArchive?.trophy_rounds?.[m.match_id];
    return [acr&&m.level,names[trophy],pool,trophyRound?'Trophy round '+trophyRound:round?'Round '+round:stage(m)].filter(Boolean).join(' · ');
   };
   const score=m=>m.home_outcome?m.home_outcome+' – '+m.away_outcome:Number.isInteger(m.home_score)?m.home_score+'–'+m.away_score:m.match_status||'Unscored';
   section.innerHTML=(shield&&aucklandArchive?.status_note?'<p>'+esc(aucklandArchive.status_note)+'</p>':'')+
    [gradeLabel(choice)].map(title=>{
     const entries=games.filter(m=>group(m)===title);
     if(!entries.length)return '';
     return '<h2>'+title+' results</h2><div class="table-wrap"><table><thead><tr><th>Date</th><th>Stage</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+
      entries.map(m=>'<tr><td>'+esc(store.formatResultDate(m.date_utc))+'</td><td>'+esc(event(m))+'</td><td>'+(m.home_team_id?resultTeamLink(data,m.home_team_id):esc(m.home_name))+'</td><td>'+esc(score(m))+'</td><td>'+(m.away_team_id?resultTeamLink(data,m.away_team_id):esc(m.away_name))+'</td></tr>').join('')+'</tbody></table></div>';
    }).join('')+(defaults.length?'<p class="small">LBD and WBD indicate a loss or win by default.</p>':'');
   if(!section.innerHTML)section.innerHTML='<h2>Results</h2><p>No recorded results for this selection.</p>';
   afterLadder(section);
  }else{
  const isConference=type=>['CONFERENCE','CONFERENCE_PLAYOFF','CONFERENCE_FINAL'].includes(type);
  const assoc=new Set(data.matchCompetitions.filter(x=>x.competition_id===id&&isConference(x.match_type)).map(x=>x.match_id));
  const fixtures=conferenceMatches.filter(m=>String(m.season)===String(season)&&
   (!college||((fits(m.level)||(allegheny&&[m.home_source_division,m.away_source_division].some(fits)))&&(!search.value.trim()||rows.some(r=>[m.home_team_id,m.away_team_id].includes(r.team_id)))))&&
   ((college&&XVN.competitionKey(m.competition_id)===id&&(allegheny||/national|cup/.test(id)||isConference(m.match_type)))||assoc.has(m.match_id)||(isConference(m.match_type)&&(m.league_id===comp.competition_name||XVN.competitionKey(XVN.sourceLeagueIds[m.league_id])===id))));if(fixtures.length){const section=document.createElement('section');section.id='conferenceResults';section.className='section panel';section.innerHTML='<h2>'+(/national|cup/.test(id)?'Results':'Conference results')+'</h2>'+(aucklandArchive?.status_note?'<p>'+esc(aucklandArchive.status_note)+'</p>':'')+'<div style="overflow-x:auto"><table><thead><tr><th>Date</th><th>Home</th><th>Score</th><th>Away</th></tr></thead><tbody>'+fixtures.map(m=>'<tr><td>'+esc(window.WCRMatchStore.formatResultDate(m.date_utc))+(allegheny?'<div class="small">'+esc(m.source_round)+(m.rating_eligible?'':' · Unrated')+'</div>':'')+(aucklandArchive?.rounds?.[m.match_id]?'<div class="small">Round '+esc(aucklandArchive.rounds[m.match_id])+(aucklandArchive.pools?.[m.match_id]?' · '+esc(aucklandArchive.pools[m.match_id]):'')+'</div>':'')+(aucklandArchive?.trophy_rounds?.[m.match_id]?'<div class="small">Trophy round '+esc(aucklandArchive.trophy_rounds[m.match_id])+' · '+esc(aucklandArchive.pools[m.match_id])+'</div>':'')+(XVN.competitionHistoryLabel(XVN.sourceLeagueIds[m.league_id])?'<div class="small">'+esc(XVN.competitionHistoryLabel(XVN.sourceLeagueIds[m.league_id]))+'</div>':'')+'</td><td>'+(m.home_team_id?resultTeamLink(data,m.home_team_id):esc(m.home_name||'Unknown'))+'</td><td>'+esc(m.home_score+'–'+m.away_score)+'</td><td>'+(m.away_team_id?resultTeamLink(data,m.away_team_id):esc(m.away_name||'Unknown'))+'</td></tr>').join('')+'</tbody></table></div>';body.closest('table').parentElement.after(section);}
  }
  const note=document.getElementById('seasonNote');if(note)note.textContent=club?rows.length+' teams · '+seasonLabel(season)+' season. Rankings and ratings are current.':'Showing '+rows.length+' team memberships for the '+seasonLabel(season)+' season.';
 }
 if(filtered){
  setDivisions();
  if(!club)division.addEventListener('change',()=>draw(select.value));
  search.addEventListener('input',()=>draw(select.value));
 }
 select?.addEventListener('change',()=>{setDivisions();draw(select.value);});draw(select?.value||data.currentSeason);
 // The static directory is a fallback. Keep it visible if rendering fails.
 if(!usaPage && heading && comp.competition_name){
  const fallback=document.querySelector?.('main > section[data-wcr-seo="true"]');
  if(fallback){
   fallback.hidden=true;
   heading.setAttribute('aria-level','1');
   const label=heading.closest('.competition-hero')?.previousElementSibling;
   if(label?.classList.contains('eyebrow') && label.textContent.trim()==='World Club Rugby competition profile')label.hidden=true;
  }
 }
}).catch(e=>{if(usaPage){document.getElementById('competitionMap').hidden=true;document.getElementById('competitionMapNote').textContent='Club grounds unavailable. See the recorded teams below.';}const b=document.getElementById('leagueRows');if(b)b.innerHTML='<tr><td colspan="5" class="empty">'+esc(e.message)+'</td></tr>';});
}
