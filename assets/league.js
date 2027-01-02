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
const bundesligaTitles={
 "1972": "TSV Victoria Linden · 17–16 v SC Neuenheim",
 "1973": "Heidelberger RK · 3–0 v SV 08 Ricklingen",
 "1974": "SV 08 Ricklingen · 15–9 v Heidelberger TV",
 "1975": "TSV Victoria Linden · 12–4 v Heidelberger RK",
 "1976": "Heidelberger RK · 35–0 v TSV Victoria Linden",
 "1977": "SC Germania List · 16–9 v Heidelberger RK",
 "1978": "FV 1897 Linden · 24–16 v TSV Handschuhsheim",
 "1979": "SC Germania List · 9–0 v Heidelberger TV",
 "1980": "RG Heidelberg · 16–10 v FV 1897 Linden",
 "1981": "SC Germania List · 28–19 v Heidelberger RK",
 "1982": "Hannover 78 · 15–6 v RG Heidelberg",
 "1983": "Hannover 78 · 16–12 v RG Heidelberg",
 "1984": "Hannover 78 · 27–6 v TSV Victoria Linden",
 "1985": "Hannover 78 · 24–9 v RG Heidelberg",
 "1986": "Heidelberger RK · 15–9 v Hannover 78",
 "1987": "TSV Victoria Linden · 24–0 v Hannover 78",
 "1988": "DRC Hannover · 12–9 v Hannover 78",
 "1989": "TSV Victoria Linden · 20–6 v Berliner Rugby Club",
 "1990": "Hannover 78 · 31–4 v SC Neuenheim",
 "1991": "Hannover 78 · 6–3 v TSV Victoria Linden",
 "1992": "TSV Victoria Linden · 59–3 v SV 08 Ricklingen",
 "1993": "TSV Victoria Linden · 18–14 v Hannover 78",
 "1994": "TSV Victoria Linden · 15–3 v Heidelberger TV",
 "1995": "SC Neuenheim · 14–13 v TSV Victoria Linden",
 "1996": "TSV Victoria Linden · 9–8 v RG Heidelberg",
 "1997": "RG Heidelberg · 15–13 v TSV Victoria Linden",
 "1998": "DRC Hannover · 25–20 v TSV Victoria Linden",
 "1999": "DRC Hannover · 24–10 / 11–22 v RG Heidelberg",
 "2000": "DRC Hannover · 45–12 / 34–3 v TSV Victoria Linden",
 "2001": "DRC Hannover · 28–16 / 8–13 v SC Neuenheim",
 "2002": "DRC Hannover · won the league without a final",
 "2003": "SC Neuenheim · 18–9 v DRC Hannover",
 "2004": "SC Neuenheim · 23–18 v DRC Hannover",
 "2005": "DRC Hannover · 21–9 v TSV Handschuhsheim",
 "2006": "RG Heidelberg · 13–9 v SC Neuenheim",
 "2007": "RG Heidelberg · 23–15 v SC Frankfurt 1880",
 "2008": "SC Frankfurt 1880 · 28–13 v RG Heidelberg",
 "2009": "SC Frankfurt 1880 · 11–8 v Heidelberger RK",
 "2010": "Heidelberger RK · 39–22 v SC Frankfurt 1880",
 "2011": "Heidelberger RK · 12–9 v SC Frankfurt 1880",
 "2012": "Heidelberger RK · 20–16 v TV Pforzheim",
 "2013": "Heidelberger RK · 41–10 v SC Neuenheim",
 "2014": "Heidelberger RK · 43–20 v TV Pforzheim",
 "2015": "Heidelberger RK · 53–27 v TV Pforzheim",
 "2016": "TV Pforzheim · 41–36 v Heidelberger RK",
 "2017": "Heidelberger RK · 39–35 v TV Pforzheim",
 "2018": "Heidelberger RK · 47–12 v RG Heidelberg",
 "2019": "SC Frankfurt 1880 · 22–12 v TSV Handschuhsheim",
 "2020": "Season abandoned · no champion",
 "2021": "Season not held · no champion",
 "2022": "SC Frankfurt 1880 · 29–17 v TSV Handschuhsheim",
 "2023": "SC Frankfurt 1880 · 30–16 v SC Neuenheim",
 "2024": "SC Frankfurt 1880 · 20–14 v SC Neuenheim",
 "2025": "SC Frankfurt 1880 · 43–5 v TSV Handschuhsheim"
};
const bundesligaTables={
 1999:[["Championship round",[["de_drc_hannover","DRC Hannover",28,10,null,null,null,329,88,241],["de_rg_heidelberg","RG Heidelberg",26,10,null,null,null,395,154,241],["de_hannover_78","Hannover 78",24,10,null,null,null,235,161,74],["de_sc_neuenheim","SC Neuenheim",18,10,null,null,null,231,242,-11],["de_tsv_victoria_linden","TSV Victoria Linden",12,10,null,null,null,116,273,-157],["de_asv_koeln","ASV Köln",11,10,null,null,null,67,455,-388]]]],
 2000:[["North",[["de_drc_hannover","DRC Hannover",28,10,null,null,null,637,76,561],["de_tsv_victoria_linden","TSV Victoria Linden",25,10,null,null,null,269,174,95],["de_hannover_78","Hannover 78",20,10,null,null,null,199,210,-11],["de_sc_germania_list","SC Germania List",17,10,null,null,null,213,287,-74],["de_berliner_rc","Berliner Rugby Club",15,10,null,null,null,101,336,-235],["de_vfr_doehren_06_schwalbe","VfR Döhren 06/Schwalbe",11,10,null,null,null,63,389,-326]]],["South",[["de_tsv_handschuhsheim","TSV Handschuhsheim",29,10,null,null,null,408,113,295],["de_sc_neuenheim","SC Neuenheim",25,10,null,null,null,242,118,124],["de_rg_heidelberg","RG Heidelberg",24,10,null,null,null,311,126,185],["de_asv_koeln","ASV Köln",18,10,null,null,null,162,280,-118],["de_heidelberger_rk","Heidelberger RK",14,10,null,null,null,152,257,-105],["de_rk_heusenstamm","RK Heusenstamm",9,10,null,null,null,101,483,-382]]],["Championship round",[["de_drc_hannover","DRC Hannover",30,10,null,null,null,355,119,236],["de_tsv_victoria_linden","TSV Victoria Linden",22,10,null,null,null,166,133,33],["de_sc_neuenheim","SC Neuenheim",22,10,null,null,null,145,162,-17],["de_hannover_78","Hannover 78",18,10,null,null,null,153,192,-39],["de_rg_heidelberg","RG Heidelberg",14,10,null,null,null,155,201,-46],["de_tsv_handschuhsheim","TSV Handschuhsheim",14,10,null,null,null,128,293,-165]]]],
 2001:[["North",[["de_drc_hannover","DRC Hannover",30,10,null,null,null,539,82,457],["de_hannover_78","Hannover 78",26,10,null,null,null,446,156,290],["de_tsv_victoria_linden","TSV Victoria Linden",22,10,null,null,null,327,238,89],["de_sc_germania_list","SC Germania List",16,10,null,null,null,159,249,-90],["de_sv_stahl_hennigsdorf","SV Stahl Hennigsdorf",16,10,null,null,null,200,354,-154],["de_vfr_doehren_06","VfR Döhren 06",9,10,null,null,null,51,643,-592]]],["South",[["de_tsv_handschuhsheim","TSV Handschuhsheim",28,10,null,null,null,323,115,208],["de_sc_neuenheim","SC Neuenheim",25,10,null,null,null,422,115,307],["de_rg_heidelberg","RG Heidelberg",23,10,null,null,null,357,128,229],["de_muenchen_rfc","München RFC",16,10,null,null,null,145,377,-232],["de_rc_bonn_rhein_sieg","RC Bonn Rhein-Sieg",16,10,null,null,null,219,239,-20],["de_asv_koeln","ASV Köln",9,10,null,null,null,61,559,-498]]],["Championship round",[["de_sc_neuenheim","SC Neuenheim",26,10,null,null,null,300,125,175],["de_drc_hannover","DRC Hannover",26,10,null,null,null,350,97,253],["de_rg_heidelberg","RG Heidelberg",24,10,null,null,null,216,142,74],["de_tsv_handschuhsheim","TSV Handschuhsheim",17,10,null,null,null,157,228,-71],["de_tsv_victoria_linden","TSV Victoria Linden",15,10,null,null,null,130,332,-202],["de_hannover_78","Hannover 78",11,10,null,null,null,151,380,-229]]]],
 2002:[["Regular season",[["de_drc_hannover","DRC Hannover",38,14,null,null,null,421,169,252],["de_rg_heidelberg","RG Heidelberg",36,14,null,null,null,412,189,223],["de_sc_neuenheim","SC Neuenheim",32,14,null,null,null,294,191,103],["de_tsv_handschuhsheim","TSV Handschuhsheim",31,14,null,null,null,335,253,82],["de_tsv_victoria_linden","TSV Victoria Linden",23,14,null,null,null,197,304,-107],["de_hannover_78","Hannover 78",22,14,null,null,null,208,453,-245],["de_berliner_rc","Berliner Rugby Club",22,14,null,null,null,216,403,-187],["de_bsc_offenbach","BSC Offenbach",20,14,null,null,null,181,302,-121]]]],
 2003:[["Regular season",[["de_drc_hannover","DRC Hannover",35,14,null,null,null,592,235,357],["de_sc_neuenheim","SC Neuenheim",35,14,null,null,null,462,220,242],["de_hannover_78","Hannover 78",34,14,null,null,null,497,227,270],["de_rg_heidelberg","RG Heidelberg",32,14,null,null,null,413,217,196],["de_tsv_handschuhsheim","TSV Handschuhsheim",30,14,null,null,null,387,226,161],["de_tsv_victoria_linden","TSV Victoria Linden",21,14,null,null,null,238,485,-247],["de_berliner_rc","Berliner Rugby Club",18,14,null,null,null,235,515,-280],["de_muenchen_rfc","München RFC",11,14,null,null,null,85,784,-699]]]],
 2004:[["Regular season",[["de_sc_neuenheim","SC Neuenheim",38,14,null,null,null,494,153,341],["de_drc_hannover","DRC Hannover",38,14,null,null,null,532,233,299],["de_rg_heidelberg","RG Heidelberg",34,14,null,null,null,508,199,309],["de_tsv_handschuhsheim","TSV Handschuhsheim",34,14,null,null,null,533,237,296],["de_berliner_rc","Berliner Rugby Club",26,14,null,null,null,327,411,-84],["de_tsv_victoria_linden","TSV Victoria Linden",22,14,null,null,null,240,393,-153],["de_sc_germania_list","SC Germania List",17,14,null,null,null,172,584,-412],["de_hannover_78_08_ricklingen","Hannover 78/08 Ricklingen",15,14,null,null,null,132,728,-596]]]],
 2005:[["Regular season",[["de_tsv_handschuhsheim","TSV Handschuhsheim",38,14,null,null,null,535,204,331],["de_drc_hannover","DRC Hannover",38,14,null,null,null,481,161,320],["de_rg_heidelberg","RG Heidelberg",34,14,null,null,null,521,175,346],["de_sc_neuenheim","SC Neuenheim",34,14,null,null,null,394,222,172],["de_berliner_rc","Berliner Rugby Club",26,14,null,null,null,409,331,78],["de_tsv_victoria_linden","TSV Victoria Linden",20,14,null,null,null,134,523,-389],["de_rk_03_berlin","RK 03 Berlin",16,14,null,null,null,193,515,-322],["de_sc_germania_list","SC Germania List",16,14,null,null,null,124,660,-536]]]],
 2006:[["Regular season",[["de_rg_heidelberg","RG Heidelberg",36,14,null,null,null,512,194,318],["de_sc_neuenheim","SC Neuenheim",34,14,null,null,null,344,164,180],["de_drc_hannover","DRC Hannover",34,14,null,null,null,410,173,237],["de_tsv_handschuhsheim","TSV Handschuhsheim",32,14,null,null,null,330,205,125],["de_heidelberger_rk","Heidelberger RK",30,14,null,null,null,304,310,-6],["de_berliner_rc","Berliner Rugby Club",25,14,null,null,null,335,252,83],["de_hannover_78_08_ricklingen","Hannover 78/08 Ricklingen",18,14,null,null,null,144,584,-440],["de_tsv_victoria_linden","TSV Victoria Linden",13,14,null,null,null,87,584,-497]]]],
 2007:[["Regular season",[["de_sc_frankfurt_1880","SC Frankfurt 1880",39,14,null,null,null,648,135,513],["de_rg_heidelberg","RG Heidelberg",34,14,null,null,null,404,199,205],["de_drc_hannover","DRC Hannover",32,14,null,null,null,308,231,77],["de_sc_neuenheim","SC Neuenheim",31,14,null,null,null,270,200,70],["de_berliner_rc","Berliner Rugby Club",26,14,null,null,null,302,282,20],["de_tsv_handschuhsheim","TSV Handschuhsheim",24,14,null,null,null,204,278,-74],["de_heidelberger_rk","Heidelberger RK",19,14,null,null,null,194,516,-322],["de_hannover_78_08_ricklingen","Hannover 78/08 Ricklingen",16,14,null,null,null,172,661,-489]]]],
 2008:[["Regular season",[["de_sc_frankfurt_1880","SC Frankfurt 1880",38,14,null,null,null,561,195,366],["de_rg_heidelberg","RG Heidelberg",33,14,null,null,null,490,242,248],["de_tsv_handschuhsheim","TSV Handschuhsheim",33,14,null,null,null,276,276,0],["de_berliner_rc","Berliner Rugby Club",28,14,null,null,null,301,340,-39],["de_sc_neuenheim","SC Neuenheim",25,14,null,null,null,204,236,-32],["de_heidelberger_rk","Heidelberger RK",25,14,null,null,null,228,274,-46],["de_drc_hannover","DRC Hannover",22,14,null,null,null,228,410,-182],["de_rk_heusenstamm","RK Heusenstamm",20,14,null,null,null,241,556,-315]]]],
 2009:[["Regular season",[["de_sc_frankfurt_1880","SC Frankfurt 1880",70,16,14,0,2,693,227,466],["de_heidelberger_rk","Heidelberger RK",56,16,12,0,4,464,212,252],["de_sc_neuenheim","SC Neuenheim",49,16,10,0,6,423,287,136],["de_berliner_rc","Berliner Rugby Club",48,16,10,0,6,441,328,113],["de_rg_heidelberg","RG Heidelberg",46,16,10,0,6,323,281,42],["de_tsv_handschuhsheim","TSV Handschuhsheim",46,16,9,0,7,521,377,144],["de_rk_heusenstamm","RK Heusenstamm",29,16,5,0,11,336,515,-179],["de_rk_03_berlin","RK 03 Berlin",11,16,2,0,14,195,688,-493],["de_drc_hannover","DRC Hannover",0,16,0,0,16,176,657,-481]]]],
 2010:[["Regular season",[["de_sc_frankfurt_1880","SC Frankfurt 1880",66,16,14,0,2,716,143,573],["de_rg_heidelberg","RG Heidelberg",57,16,11,2,3,512,307,205],["de_heidelberger_rk","Heidelberger RK",54,16,10,2,4,575,221,354],["de_tsv_handschuhsheim","TSV Handschuhsheim",49,16,9,2,5,383,292,91],["de_sc_neuenheim","SC Neuenheim",47,16,9,1,6,347,320,27],["de_berliner_rc","Berliner Rugby Club",29,16,5,0,11,364,414,-50],["de_rk_03_berlin","RK 03 Berlin",27,16,5,1,10,259,589,-330],["de_rk_heusenstamm","RK Heusenstamm",14,16,3,0,13,233,719,-486],["de_hannover_78","Hannover 78",10,16,2,0,14,156,540,-384],["de_asv_koeln","ASV Köln",0,0,0,0,0,0,0,0]]]],
 2011:[["Regular season",[["de_heidelberger_rk","Heidelberger RK",75,16,15,0,1,924,120,804],["de_sc_frankfurt_1880","SC Frankfurt 1880",68,16,14,0,2,849,237,612],["de_tsv_handschuhsheim","TSV Handschuhsheim",53,16,11,0,5,468,439,29],["de_rg_heidelberg","RG Heidelberg",44,16,9,0,7,512,264,248],["de_sc_neuenheim","SC Neuenheim",44,16,9,0,7,380,395,-15],["de_berliner_rc","Berliner Rugby Club",34,16,7,0,9,281,471,-190],["de_hannover_78","Hannover 78",20,16,4,0,12,265,594,-329],["de_rk_03_berlin","RK 03 Berlin",10,16,2,0,14,195,688,-493],["de_rk_heusenstamm","RK Heusenstamm",7,16,1,0,15,183,849,-666]]]],
 2012:[["Regular season",[["de_heidelberger_rk","Heidelberger RK",85,18,17,0,1,1100,209,891],["de_sc_frankfurt_1880","SC Frankfurt 1880",74,18,15,0,3,837,275,562],["de_tv_pforzheim","TV Pforzheim",74,18,15,1,2,834,348,486],["de_sc_neuenheim","SC Neuenheim",54,18,11,0,7,469,390,79],["de_tsv_handschuhsheim","TSV Handschuhsheim",48,18,8,1,9,511,593,-82],["de_rg_heidelberg","RG Heidelberg",32,18,7,1,10,327,507,-180],["de_hannover_78","Hannover 78",28,18,5,1,12,278,629,-351],["de_rk_03_berlin","RK 03 Berlin",27,18,5,0,13,372,898,-526],["de_berliner_rc","Berliner Rugby Club",17,18,2,0,16,321,653,-332],["de_rk_heusenstamm","RK Heusenstamm",16,18,3,0,15,283,830,-547]]]],
 2013:[["Preliminary · North",[["de_hannover_78","Hannover 78",20,4,4,0,0,319,8,311],["de_fc_st_pauli","FC St. Pauli",15,4,3,0,1,146,102,44],["de_sc_germania_list","SC Germania List",9,3,2,0,1,81,142,-61],["de_tsv_victoria_linden","TSV Victoria Linden",5,3,1,0,2,44,138,-94],["de_hamburger_rc","Hamburger RC",0,4,0,0,4,27,227,-200]]],["Preliminary · East",[["de_berliner_rc","Berliner Rugby Club",20,4,4,0,0,317,25,292],["de_rk_03_berlin","RK 03 Berlin",15,4,3,0,1,258,76,182],["de_usv_potsdam","USV Potsdam",10,4,2,0,2,137,121,16],["de_berliner_sv_92","Berliner SV 92",5,4,1,0,3,76,289,-213],["de_rc_leipzig","RC Leipzig",0,4,0,0,4,16,293,-277]]],["Preliminary · South",[["de_heidelberger_rk","Heidelberger RK",25,5,5,0,0,338,41,297],["de_sc_neuenheim","SC Neuenheim",16,5,3,1,1,130,109,21],["de_rg_heidelberg","RG Heidelberg",13,5,2,1,2,166,153,13],["de_tv_pforzheim","TV Pforzheim",12,5,2,0,3,195,173,22],["de_tsv_handschuhsheim","TSV Handschuhsheim",9,5,2,0,3,104,136,-32],["de_heidelberger_tv","Heidelberger TV",0,5,0,0,5,41,362,-321]]],["Preliminary · West",[["de_sc_frankfurt_1880","SC Frankfurt 1880",25,5,5,0,0,264,47,217],["de_rk_heusenstamm","RK Heusenstamm",21,5,4,0,1,290,43,247],["de_rc_mainz","RC Mainz",10,5,2,0,3,127,156,-29],["de_asv_koeln","ASV Köln",8,4,2,0,2,72,151,-79],["lu_rc_luxembourg","RC Luxembourg",2,4,1,0,3,68,248,-180],["de_rc_aachen","RC Aachen",1,5,0,0,5,29,205,-176]]],["Championship · North/East",[["de_hannover_78","Hannover 78",69,14,14,0,0,1040,89,951],["de_berliner_rc","Berliner Rugby Club",59,14,12,0,2,771,137,634],["de_rk_03_berlin","RK 03 Berlin",44,14,9,0,5,459,317,142],["de_fc_st_pauli","FC St. Pauli",41,14,8,0,6,382,361,21],["de_sc_germania_list","SC Germania List",28,14,6,0,8,449,442,7],["de_usv_potsdam","USV Potsdam",19,14,3,0,11,243,747,-504],["de_tsv_victoria_linden","TSV Victoria Linden",13,14,2,0,12,179,592,-413],["de_berliner_sv_92","Berliner SV 92",8,14,2,0,12,147,985,-838]]],["Championship · South/West",[["de_heidelberger_rk","Heidelberger RK",65,14,14,0,0,1100,104,996],["de_sc_neuenheim","SC Neuenheim",51,14,10,1,3,709,221,488],["de_tv_pforzheim","TV Pforzheim",47,14,10,0,4,944,290,654],["de_rg_heidelberg","RG Heidelberg",43,14,8,1,5,555,401,154],["de_sc_frankfurt_1880","SC Frankfurt 1880",35,14,7,0,7,408,506,-98],["de_rk_heusenstamm","RK Heusenstamm",25,14,4,0,10,361,695,-334],["de_asv_koeln","ASV Köln",9,14,2,0,12,133,998,-865],["de_rc_mainz","RC Mainz",2,14,0,0,14,106,1101,-995]]]],
 2014:[["Preliminary · North",[["de_hannover_78","Hannover 78",25,5,5,0,0,439,26,413],["de_fc_st_pauli","FC St. Pauli",18,5,4,0,1,135,95,40],["de_sc_germania_list","SC Germania List",13,5,3,0,2,87,153,-66],["de_tsv_victoria_linden","TSV Victoria Linden",11,5,2,0,3,94,180,-86],["de_sg_ricklingen_wunstorf","SG Ricklingen/Wunstorf",8,5,1,0,4,84,187,-103],["de_hamburger_rc","Hamburger RC",1,5,0,0,5,59,257,-198]]],["Preliminary · East",[["de_berliner_rc","Berliner Rugby Club",25,5,5,0,0,356,21,335],["de_rk_03_berlin","RK 03 Berlin",18,5,4,0,1,348,76,272],["de_berliner_sv_92","Berliner SV 92",9,5,2,0,3,132,185,-53],["de_rc_leipzig","RC Leipzig",9,5,2,0,3,78,283,-205],["de_veltener_rc","Veltener RC",6,5,1,0,4,83,304,-221],["de_usv_potsdam","USV Potsdam",4,5,1,0,4,108,236,-128]]],["Preliminary · South",[["de_heidelberger_rk","Heidelberger RK",25,5,5,0,0,293,41,252],["de_tv_pforzheim","TV Pforzheim",18,5,4,0,1,305,79,226],["de_tsv_handschuhsheim","TSV Handschuhsheim",11,5,2,1,2,112,198,-86],["de_rg_heidelberg","RG Heidelberg",10,5,2,0,3,132,177,-45],["de_sc_neuenheim","SC Neuenheim",7,5,1,1,3,115,112,3],["de_heidelberger_tv","Heidelberger TV",-2,5,0,0,5,47,397,-350]]],["Preliminary · West",[["de_rk_heusenstamm","RK Heusenstamm",24,5,5,0,0,325,43,282],["de_sc_frankfurt_1880","SC Frankfurt 1880",20,5,4,0,1,251,54,197],["de_asv_koeln","ASV Köln",12,5,3,0,2,75,162,-87],["de_rc_mainz","RC Mainz",9,5,2,0,3,125,200,-75],["de_rc_aachen","RC Aachen",6,5,1,0,4,75,216,-141],["de_tus_95_duesseldorf","TuS 95 Düsseldorf",0,5,0,0,5,18,194,-176]]],["Championship · North/East",[["de_hannover_78","Hannover 78",59,12,12,0,0,754,127,627],["de_berliner_rc","Berliner Rugby Club",44,12,9,0,3,466,179,287],["de_rk_03_berlin","RK 03 Berlin",41,12,8,0,4,472,179,293],["de_sc_germania_list","SC Germania List",27,12,6,0,6,319,399,-80],["de_fc_st_pauli","FC St. Pauli",24,12,5,0,7,264,315,-51],["de_tsv_victoria_linden","TSV Victoria Linden",9,12,1,0,11,187,443,-256],["de_berliner_sv_92","Berliner SV 92",2,12,1,0,11,75,895,-820],["de_sg_ricklingen_wunstorf","SG Ricklingen/Wunstorf",0,0,0,0,0,0,0,0]]],["Championship · South/West",[["de_heidelberger_rk","Heidelberger RK",70,14,14,0,0,1108,68,1040],["de_tv_pforzheim","TV Pforzheim",58,14,12,0,2,922,213,709],["de_sc_neuenheim","SC Neuenheim",40,14,8,1,5,420,326,94],["de_rg_heidelberg","RG Heidelberg",38,14,8,0,6,390,392,-2],["de_rk_heusenstamm","RK Heusenstamm",30,14,6,0,8,342,601,-259],["de_tsv_handschuhsheim","TSV Handschuhsheim",23,14,4,1,9,285,473,-188],["de_sc_frankfurt_1880","SC Frankfurt 1880",16,14,3,0,11,231,733,-502],["de_asv_koeln","ASV Köln",-2,14,0,0,14,97,989,-892]]]],
 2015:[["Preliminary · North",[["de_hannover_78","Hannover 78",20,4,4,0,0,193,35,158],["de_sc_germania_list","SC Germania List",13,4,2,0,2,165,79,86],["de_fc_st_pauli","FC St. Pauli",9,4,2,0,2,75,137,-62],["de_hamburger_rc","Hamburger RC",5,4,1,0,3,57,136,-79],["de_tsv_victoria_linden","TSV Victoria Linden",4,4,1,0,3,54,157,-103]]],["Preliminary · East",[["de_rk_03_berlin","RK 03 Berlin",24,5,5,0,0,286,32,254],["de_berliner_rc","Berliner Rugby Club",21,5,4,0,1,164,29,135],["de_sg_siemensstadt_grizzlies","SG Siemensstadt/Grizzlies",10,5,3,0,2,118,123,-5],["de_ru_hohen_neuendorf","RU Hohen Neuendorf",10,5,2,0,3,87,146,-59],["de_berliner_sv_92","Berliner SV 92",4,5,1,0,4,43,256,-213],["de_rc_leipzig","RC Leipzig",1,5,0,0,5,57,169,-112]]],["Preliminary · South",[["de_heidelberger_rk","Heidelberger RK",25,5,5,0,0,346,8,338],["de_tv_pforzheim","TV Pforzheim",18,5,4,0,1,291,90,201],["de_rg_heidelberg","RG Heidelberg",14,5,3,0,2,97,166,-69],["de_sc_neuenheim","SC Neuenheim",10,5,2,0,3,122,127,-5],["de_tsv_handschuhsheim","TSV Handschuhsheim",5,5,1,0,4,57,198,-141],["de_heidelberger_tv","Heidelberger TV",-4,5,0,0,5,28,352,-324]]],["Preliminary · West",[["de_rk_heusenstamm","RK Heusenstamm",15,3,3,0,0,159,20,139],["de_sc_frankfurt_1880","SC Frankfurt 1880",10,3,2,0,1,101,64,37],["de_asv_koeln","ASV Köln",4,3,1,0,2,28,98,-70],["de_rc_aachen","RC Aachen",0,3,0,0,3,25,131,-106]]],["Championship · North/East",[["de_hannover_78","Hannover 78",60,12,12,0,0,703,94,609],["de_rk_03_berlin","RK 03 Berlin",43,12,9,0,3,437,193,244],["de_sc_germania_list","SC Germania List",39,12,7,0,5,346,281,65],["de_berliner_rc","Berliner Rugby Club",32,12,6,0,6,260,280,-20],["de_hamburger_rc","Hamburger RC",22,12,5,0,7,200,371,-171],["de_fc_st_pauli","FC St. Pauli",13,12,3,0,9,179,418,-239],["de_ru_hohen_neuendorf","RU Hohen Neuendorf",1,12,0,0,12,76,564,-488],["de_sg_siemensstadt_grizzlies","SG Siemensstadt/Grizzlies",0,0,0,0,0,0,0,0]]],["Championship · South/West",[["de_heidelberger_rk","Heidelberger RK",70,14,14,0,0,1038,93,945],["de_tv_pforzheim","TV Pforzheim",59,14,12,0,2,800,203,597],["de_sc_neuenheim","SC Neuenheim",41,14,9,0,5,374,284,90],["de_rg_heidelberg","RG Heidelberg",38,14,8,0,6,343,397,-54],["de_tsv_handschuhsheim","TSV Handschuhsheim",25,14,5,0,9,203,445,-242],["de_rk_heusenstamm","RK Heusenstamm",24,14,4,0,10,322,454,-132],["de_sc_frankfurt_1880","SC Frankfurt 1880",20,14,4,0,10,193,634,-441],["de_asv_koeln","ASV Köln",0,14,0,0,14,95,858,-763]]]],
 2016:[["North/East",[["de_rk_03_berlin","RK 03 Berlin",69,14,14,0,0,575,116,459],["de_sc_germania_list","SC Germania List",54,14,10,1,3,568,206,362],["de_hannover_78","Hannover 78",49,14,9,2,3,449,190,259],["de_berliner_rc","Berliner Rugby Club",38,14,7,2,5,340,286,54],["de_fc_st_pauli","FC St. Pauli",29,14,6,0,8,255,438,-183],["de_rc_leipzig","RC Leipzig",21,14,4,0,10,215,437,-222],["de_hamburger_rc","Hamburger RC",11,14,2,1,11,168,320,-152],["de_ru_hohen_neuendorf","RU Hohen Neuendorf",5,14,1,0,13,145,722,-577]]],["South/West",[["de_heidelberger_rk","Heidelberger RK",70,14,14,0,0,1001,135,866],["de_tv_pforzheim","TV Pforzheim",57,14,12,0,2,629,256,373],["de_rg_heidelberg","RG Heidelberg",41,14,8,1,5,423,365,58],["de_sc_neuenheim","SC Neuenheim",36,14,7,1,6,340,405,-65],["de_tsv_handschuhsheim","TSV Handschuhsheim",33,14,6,0,8,364,481,-117],["de_sc_frankfurt_1880","SC Frankfurt 1880",27,14,5,2,7,238,396,-158],["de_rk_heusenstamm","RK Heusenstamm",12,14,2,0,12,149,467,-318],["de_asv_koeln","ASV Köln",3,14,0,0,14,150,789,-639]]]],
 2017:[["North/East",[["de_rk_03_berlin","RK 03 Berlin",61,14,12,2,0,558,176,382],["de_sc_germania_list","SC Germania List",57,14,10,2,2,659,250,409],["de_hannover_78","Hannover 78",57,14,11,0,3,556,218,338],["de_berliner_rc","Berliner Rugby Club",35,14,7,0,7,398,289,109],["de_rc_leipzig","RC Leipzig",32,14,6,0,8,366,348,18],["de_hamburger_rc","Hamburger RC",29,14,6,0,8,235,381,-146],["de_fc_st_pauli","FC St. Pauli",10,14,2,0,12,177,529,-352],["de_tsv_victoria_linden","TSV Victoria Linden",-1,14,0,0,14,67,825,-758]]],["South/West",[["de_heidelberger_rk","Heidelberger RK",60,14,12,0,2,721,152,569],["de_tv_pforzheim","TV Pforzheim",58,14,11,0,3,608,237,371],["de_rg_heidelberg","RG Heidelberg",46,14,9,0,5,515,274,241],["de_tsv_handschuhsheim","TSV Handschuhsheim",30,14,6,0,8,274,422,-148],["de_rk_heusenstamm","RK Heusenstamm",28,14,6,0,8,274,418,-144],["de_sc_frankfurt_1880","SC Frankfurt 1880",26,14,6,0,8,241,396,-155],["de_sc_neuenheim","SC Neuenheim",24,14,5,0,9,227,444,-217],["lu_rc_luxembourg","RC Luxembourg",6,14,1,0,13,152,669,-517]]]],
 2018:[["North/East",[["de_hannover_78","Hannover 78",66,14,14,0,0,495,170,325],["de_sc_germania_list","SC Germania List",53,14,10,0,4,579,268,311],["de_rk_03_berlin","RK 03 Berlin",37,14,7,1,6,399,334,65],["de_berliner_rc","Berliner Rugby Club",31,14,7,0,7,274,336,-62],["de_hamburger_rc","Hamburger RC",27,14,5,0,9,285,350,-65],["de_rc_leipzig","RC Leipzig",20,14,4,0,10,234,435,-201],["de_rc_berlin_grizzlies","RC Berlin Grizzlies",20,14,5,1,8,210,382,-172],["de_sg_odin_vfr_doehren","SG Odin/VfR Döhren",16,14,2,2,10,294,495,-201]]],["South/West",[["de_heidelberger_rk","Heidelberger RK",65,14,13,0,1,976,195,781],["de_rg_heidelberg","RG Heidelberg",59,14,12,0,2,616,427,189],["de_tv_pforzheim","TV Pforzheim",50,14,9,1,4,649,317,332],["de_sc_frankfurt_1880","SC Frankfurt 1880",42,14,7,2,5,398,412,-14],["de_tsv_handschuhsheim","TSV Handschuhsheim",32,14,6,0,8,337,439,-102],["de_neckarsulmer_su","Neckarsulmer SU",20,14,3,2,9,299,559,-260],["de_rk_heusenstamm","RK Heusenstamm",15,14,2,1,11,242,642,-400],["de_sc_neuenheim","SC Neuenheim",11,14,1,0,13,233,759,-526]]]],
 2019:[["North/East",[["de_hannover_78","Hannover 78",64,14,13,0,1,642,165,477],["de_berliner_rc","Berliner Rugby Club",56,14,11,0,3,502,227,275],["de_rk_03_berlin","RK 03 Berlin",45,14,9,0,5,324,405,-81],["de_rc_leipzig","RC Leipzig",40,14,7,0,7,444,348,96],["de_sc_germania_list","SC Germania List",36,14,7,0,7,399,446,-47],["de_rc_berlin_grizzlies","RC Berlin Grizzlies",29,14,5,0,9,312,429,-117],["de_hamburger_rc","Hamburger RC",20,14,3,0,11,240,495,-255],["de_fc_st_pauli","FC St. Pauli",12,14,1,0,13,231,579,-348]]],["South/West",[["de_sc_frankfurt_1880","SC Frankfurt 1880",63,14,13,0,1,660,180,480],["de_tsv_handschuhsheim","TSV Handschuhsheim",59,14,11,0,3,606,287,319],["de_heidelberger_rk","Heidelberger RK",48,14,9,0,5,599,347,252],["de_rg_heidelberg","RG Heidelberg",43,14,8,0,6,482,495,-13],["de_rk_heusenstamm","RK Heusenstamm",30,14,6,0,8,355,380,-25],["lu_rc_luxembourg","RC Luxembourg",24,14,4,0,10,292,608,-316],["de_sg_tv_cfr_pforzheim","SG TV/CFR Pforzheim",22,14,3,0,11,324,568,-244],["de_neckarsulmer_su","Neckarsulmer SU",12,14,2,0,12,248,701,-453]]]],
 2020:[["North/East",[["de_hannover_78","Hannover 78",37,8,8,0,0,308,102,206],["de_rc_leipzig","RC Leipzig",28,8,5,1,2,248,173,75],["de_rk_03_berlin","RK 03 Berlin",26,8,5,0,3,243,178,65],["de_berliner_rc","Berliner Rugby Club",25,8,4,0,4,284,183,101],["de_sc_germania_list","SC Germania List",20,8,4,1,3,185,166,19],["de_rc_berlin_grizzlies","RC Berlin Grizzlies",15,8,3,0,5,169,221,-52],["de_hamburger_rc","Hamburger RC",12,8,2,0,6,167,271,-104],["de_sg_odin_vfr_doehren","SG Odin/VfR Döhren",5,8,0,0,8,140,450,-310]]],["South/West",[["de_sc_frankfurt_1880","SC Frankfurt 1880",39,9,8,0,1,442,116,326],["de_tsv_handschuhsheim","TSV Handschuhsheim",33,8,7,0,1,308,106,202],["de_rg_heidelberg","RG Heidelberg",28,8,6,0,2,201,128,73],["de_sc_neuenheim","SC Neuenheim",21,8,4,0,4,213,167,46],["de_heidelberger_rk","Heidelberger RK",21,8,4,0,4,197,199,-2],["de_sg_tv_cfr_pforzheim","SG TV/CFR Pforzheim",14,8,2,1,5,191,241,-50],["lu_rc_luxembourg","RC Luxembourg",4,9,1,0,8,104,487,-383],["de_rk_heusenstamm","RK Heusenstamm",4,8,0,1,7,139,351,-212]]]],
 2022:[["North/East",[["de_hannover_78","Hannover 78",55,12,12,0,0,414,164,250],["de_rk_03_berlin","RK 03 Berlin",39,12,8,0,4,349,236,113],["de_berliner_rc","Berliner Rugby Club",37,12,7,0,5,383,182,201],["de_sc_germania_list","SC Germania List",33,12,6,0,6,380,233,147],["de_rc_leipzig","RC Leipzig",29,12,5,0,7,338,294,44],["de_hamburger_rc","Hamburger RC",21,12,4,0,8,238,368,-130],["de_vfr_doehren_06","VfR Döhren 06",-1,12,0,0,12,90,715,-625]]],["South/West",[["de_sc_frankfurt_1880","SC Frankfurt 1880",65,14,13,0,1,795,170,625],["de_tsv_handschuhsheim","TSV Handschuhsheim",57,14,11,0,3,718,152,566],["de_sc_neuenheim","SC Neuenheim",55,14,11,0,3,588,188,400],["de_rg_heidelberg","RG Heidelberg",35,14,7,0,7,412,435,-23],["de_heidelberger_rk","Heidelberger RK",24,14,5,1,8,214,558,-344],["de_rk_heusenstamm","RK Heusenstamm",22,14,4,1,9,224,597,-373],["lu_rc_luxembourg","RC Luxembourg",14,14,3,0,11,248,632,-384],["de_sg_tv_cfr_pforzheim","SG TV/CFR Pforzheim",13,14,1,0,13,213,680,-467]]]],
 2023:[["North/East",[["de_hannover_78","Hannover 78",61,14,12,0,2,527,190,337],["de_berliner_rc","Berliner Rugby Club",59,14,12,0,2,526,119,407],["de_rc_leipzig","RC Leipzig",41,14,8,0,6,403,312,91],["de_sc_germania_list","SC Germania List",36,14,7,0,7,357,356,1],["de_hamburger_rc","Hamburger RC",29,14,5,0,9,265,366,-101],["de_rk_03_berlin","RK 03 Berlin",22,14,4,0,10,203,504,-301],["de_tsv_victoria_linden","TSV Victoria Linden",19,14,4,0,10,280,456,-176],["de_fc_st_pauli","FC St. Pauli",18,14,3,0,11,222,480,-258]]],["South/West",[["de_sc_frankfurt_1880","SC Frankfurt 1880",65,14,13,1,0,655,175,480],["de_sc_neuenheim","SC Neuenheim",61,14,12,1,1,630,160,470],["de_tsv_handschuhsheim","TSV Handschuhsheim",50,14,10,0,4,697,191,506],["de_offenbacher_scr","Offenbacher SCR",27,14,5,1,8,258,398,-140],["de_rg_heidelberg","RG Heidelberg",27,14,5,1,8,318,534,-216],["de_muenchen_rfc","München RFC",24,14,4,1,9,325,641,-316],["de_rk_heusenstamm","RK Heusenstamm",22,14,4,1,9,232,555,-323],["de_heidelberger_rk","Heidelberger RK",2,14,0,0,14,215,676,-461]]]],
 2024:[["North/East",[["de_hannover_78","Hannover 78",60,14,12,0,2,666,180,486],["de_berliner_rc","Berliner Rugby Club",58,14,11,0,3,615,235,380],["de_sc_germania_list","SC Germania List",52,14,10,0,4,572,271,301],["de_rc_leipzig","RC Leipzig",50,14,10,0,4,492,357,135],["de_hamburger_rc","Hamburger RC",29,14,5,0,9,322,432,-110],["de_fc_st_pauli","FC St. Pauli",19,14,3,0,11,239,669,-430],["de_rk_03_berlin","RK 03 Berlin",16,14,2,0,12,193,597,-404],["de_tsv_victoria_linden","TSV Victoria Linden",10,14,3,0,11,224,582,-358]]],["South/West",[["de_sc_frankfurt_1880","SC Frankfurt 1880",67,14,13,1,0,837,198,639],["de_sc_neuenheim","SC Neuenheim",52,14,10,1,3,707,219,488],["de_tsv_handschuhsheim","TSV Handschuhsheim",51,14,10,0,4,616,219,397],["de_muenchen_rfc","München RFC",33,14,7,0,7,305,592,-287],["de_offenbacher_scr","Offenbacher SCR",27,14,7,0,7,295,375,-80],["de_rg_heidelberg","RG Heidelberg",23,14,4,0,10,246,544,-298],["de_rk_heusenstamm","RK Heusenstamm",13,14,2,0,12,237,757,-520],["de_rsv_koeln","RSV Köln",13,14,2,0,12,218,557,-339]]]],
 2025:[["North/East",[["de_hannover_78","Hannover 78",59,14,12,0,2,577,218,359],["de_sc_germania_list","SC Germania List",58,14,11,1,2,598,214,384],["de_rc_leipzig","RC Leipzig",51,14,10,0,4,517,275,242],["de_berliner_rc","Berliner Rugby Club",42,14,8,0,6,403,346,57],["de_rk_03_berlin","RK 03 Berlin",28,14,6,0,8,270,434,-164],["de_hamburger_rc","Hamburger RC",22,14,5,1,8,271,413,-142],["de_fc_st_pauli","FC St. Pauli",11,14,2,0,12,162,675,-513],["de_berliner_sv_92","Berliner SV 92",8,14,1,0,13,211,434,-223]]],["South/West",[["de_sc_frankfurt_1880","SC Frankfurt 1880",60,14,12,0,2,754,207,547],["de_tsv_handschuhsheim","TSV Handschuhsheim",58,14,12,0,2,578,293,285],["de_sc_neuenheim","SC Neuenheim",56,14,11,0,3,776,185,591],["de_muenchen_rfc","München RFC",31,14,6,1,7,328,564,-236],["de_heidelberger_rk","Heidelberger RK",27,14,5,0,9,307,450,-143],["lu_rc_luxembourg","RC Luxembourg",24,14,4,1,9,294,356,-62],["de_rg_heidelberg","RG Heidelberg",23,14,4,0,10,345,666,-321],["de_rsv_koeln","RSV Köln",3,14,1,0,13,150,811,-661]]]]
};
function bundesligaHistory(years){
 const entries=Object.keys(bundesligaTitles).concat('2026').sort((a,b)=>b-a);
 return entries.map(year=>{
  const title=year==='2026'?'SC Frankfurt 1880 · 35–10 v SC Neuenheim':bundesligaTitles[year];
  const label=(Number(year)-1)+'–'+year.slice(-2);
  const body='<strong>'+label+'</strong> · '+esc(title);
  return years.has(year)?'<a class="competition-history-item" href="?season='+year+'#seasonLadder">'+body+'</a>':
   '<div class="competition-history-item">'+body+'</div>';
 }).join('')+'<p class="small"><a href="https://de.wikipedia.org/wiki/Rugby-Bundesliga#Meisterschaftsfinale">Championship archive</a> · Two scores indicate a two-leg final.</p>';
}
function showBundesligaArchive(panel,year,team){
 if(!panel)return;
 const label=(Number(year)-1)+'–'+String(year).slice(-2);
 const notes={
  1999:'Only the championship ladder and the two final legs are recorded.',
  2000:'Partial results include both legs of the final.',
  2001:'Results cover the championship round and both final legs. Sources disagree on the first leg. The season summary records 28–16.',
  2002:'DRC Hannover won the title on league points.',
  2010:'ASV Köln withdrew. Their fixtures are excluded.',
  2013:'Partial preliminary results. Scores carried into the championship round appear once. The Frankfurt win over Neuenheim was awarded after a 15–59 result.',
  2014:'The West preliminary schedule is incomplete. Carried results appear once.',
  2015:'Carried results appear once. The championship table excludes the withdrawn Siemensstadt/Grizzlies side.',
  2020:'Standings at abandonment. No champion was declared.',
  2022:'The North/East table excludes the withdrawn Berlin Grizzlies.',
  2023:'Frankfurt advanced by default against Germania List. Leipzig’s 39–6 win over Victoria Linden was overturned.',
  2025:'The qualification results below cover meetings between first-division clubs. Berliner RC also beat RC Rottweil 56–19 and München advanced by default against Victoria Linden.'
 };
 const path=(year-1)+'/'+(Number(year)===2000?'2000':String(year).slice(-2));
 panel.hidden=false;
 panel.innerHTML='<h2>'+label+' ladders</h2><p>'+esc(bundesligaTitles[year])+'</p>'+
  (notes[year]?'<p class="small">'+esc(notes[year])+'</p>':'')+
  bundesligaTables[year].map(([title,rows])=>'<h3>'+esc(title)+'</h3><div class="table-wrap"><table><thead><tr>'+
   ['Pos','Club','Pts','P','W','D','L','For','Against','Diff'].map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(([key,name,...stats],i)=>'<tr><td>'+(i+1)+'</td><td>'+team(key,name)+'</td>'+stats.map(v=>'<td>'+(v??'—')+'</td>').join('')+'</tr>').join('')+
   '</tbody></table></div>').join('')+
  '<p class="small">Sources include <a href="https://rugbyweb.de/archive/index.php">RugbyWeb</a>, <a href="https://de.wikipedia.org/wiki/Rugby-Bundesliga_'+path+'">season tables</a> and NDR. Published standings can differ from recorded scores. A dash means the figure is unavailable. Undated results and potential defaults are excluded from ratings.</p>';
}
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
const dewarId='dewar-shield';
// The second phase carries forward all nine first-phase games and bonus points.
const dewarStandings2026=[
 ["vic_power_house_prem","Power House",45,9,9,0,0,425,226,199,9,0],
 ["vic_harlequins_prem","Harlequins",41,9,8,0,1,474,168,306,8,1],
 ["vic_melbourne_university_prem","Melbourne University",31,9,5,1,3,383,257,126,7,2],
 ["vic_footscray_prem","Footscray",29,9,5,0,4,360,280,80,8,1],
 ["vic_endeavour_hills_prem","Endeavour Hills",29,9,5,0,4,325,247,78,6,3],
 ["vic_melbourne_unicorns_prem","Melbourne Unicorns",25,9,5,0,4,293,261,32,5,0],
 ["vic_box_hill_prem","Box Hill",17,9,3,0,6,234,298,-64,4,1],
 ["vic_brimbank_prem","Brimbank",16,9,2,1,6,234,391,-157,5,1],
 ["vic_moorabbin_prem","Moorabbin",8,9,1,0,8,146,445,-299,2,2],
 ["vic_kiwi_hawthorn_prem","Kiwi Hawthorn",6,9,1,0,8,156,457,-301,2,0],
 ["vic_power_house_prem","Power House",62,13,12,0,1,597,333,264,13,1],
 ["vic_harlequins_prem","Harlequins",58,13,11,0,2,715,251,464,12,2],
 ["vic_melbourne_university_prem","Melbourne University",42,13,7,1,5,470,440,30,10,2],
 ["vic_footscray_prem","Footscray",37,13,6,0,7,462,471,-9,11,2],
 ["vic_melbourne_unicorns_prem","Melbourne Unicorns",34,13,6,0,7,421,427,-6,9,1],
 ["vic_endeavour_hills_prem","Endeavour Hills",49,13,9,0,4,582,371,211,10,3],
 ["vic_box_hill_prem","Box Hill",34,13,6,0,7,457,382,75,8,2],
 ["vic_brimbank_prem","Brimbank",28,13,4,1,8,350,501,-151,8,2],
 ["vic_moorabbin_prem","Moorabbin",16,13,2,0,11,249,648,-399,5,3],
 ["vic_kiwi_hawthorn_prem","Kiwi Hawthorn",7,13,1,0,12,211,690,-479,3,0]
];
function showDewarStandings(panel,team){
 if(!panel)return;
 const table=(start,end)=>premierTable(dewarStandings2026.slice(start,end),team);
 panel.hidden=false;
 panel.innerHTML='<h2>2026 ladders</h2>'+
  '<h3>First phase</h3>'+table(0,10)+
  '<p class="small">The split used combined First XV and Second XV competition points. Melbourne Unicorns qualified for the Dewar Shield and Endeavour Hills entered the Ward Shield.</p>'+
  '<h3>Second phase · Dewar Shield</h3>'+table(10,15)+
  '<p><strong>Dewar Shield final</strong> · Power House 39–36 Harlequins</p>'+
  '<h3>Second phase · Ward Shield</h3>'+table(15,20)+
  '<p><strong>Ward Shield final</strong> · Endeavour Hills 91–5 Moorabbin</p>'+
  '<p class="small">Both second-phase ladders include the first nine rounds. In each group the leader advanced to the major semi-final. Second played third in the major quarter-final and fourth played fifth in the minor quarter-final.</p>';
}
const saId='rugbysa-premier-grade';
// RugbySA F Kenneth Milne Trophy roll. Scored finals come from the season store.
const saHonours={
 "1933": "Navy",
 "1934": "University",
 "1935": "Waratahs",
 "1936": "Waratahs",
 "1937": "Woodville",
 "1939": "Woodville",
 "1940": "Competition Suspended – World War 2",
 "1941": "Competition Suspended – World War 2",
 "1942": "Competition Suspended – World War 2",
 "1943": "Competition Suspended – World War 2",
 "1944": "Competition Suspended – World War 2",
 "1945": "West Torrens",
 "1946": "Port Adelaide",
 "1947": "Woodville",
 "1949": "Woodville",
 "1950": "Woodville/University (Joint)",
 "1952": "West Torrens",
 "1953": "Woodville",
 "1954": "Woodville",
 "1956": "Old Collegians",
 "1957": "Woodville",
 "1961": "West Torrens",
 "1962": "Woodville",
 "1973": "Glenelg def Old Collegians",
 "1976": "Glenelg def Old Collegians",
 "1982": "Old Collegians",
 "1987": "Onkaparinga def Burnside",
 "1988": "West Torrens def Burnside"
};
function saHistory(matches,historyLink){
 const finals=new Map(matches.filter(m=>m.is_grand_final).map(m=>[String(m.season),m]));
 const years=[...new Set([...Object.keys(saHonours),...matches.map(m=>String(m.season))])].sort((a,b)=>Number(b)-Number(a));
 const note='<p class="small" style="grid-column:1/-1">RugbySA Premier Grade · <a class="text-link" href="https://sa.rugby/about/about-us/history">F Kenneth Milne Trophy</a>. Before 2020, coverage is limited to finals and two early club games. University is Adelaide University. Glenelg became Brighton. Unlinked years have no recorded score.</p>';
 return note+years.map(year=>{
  const m=finals.get(year);
  if(!m&&saHonours[year])return '<span class="competition-history-item"><strong>'+year+'</strong>'+esc(saHonours[year])+'</span>';
  const games=matches.filter(g=>String(g.season)===year);
  const [a,b]=m&&m.away_score>m.home_score?['away','home']:['home','away'];
  const title=m?esc(m[a+'_team_name'])+' '+m[a+'_score']+'–'+m[b+'_score']+' '+esc(m[b+'_team_name'])+' · ':'';
  return historyLink(year)+title+(games.length===1?'Final only':games.length+' results')+'</a>';
 }).join('');
}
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
const includeDefaults=[saId,waId,bundesligaId].includes(profileId);
const leagueData=()=>XVN.load('../',{includeUnratedMatches:includeDefaults,includeBundesligaArchive:profileId===bundesligaId});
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
 const seasonLabel=s=>id==='american-rugby-premiership'&&[2014,2015].includes(+s)?s+'–'+String(+s+1).slice(-2):splitSeason||(id==='craa-d1a-california'&&+s>=2019)?(Number(s)-1)+'–'+String(s).slice(-2):s;
 if(college&&!document.getElementById("competitionDivision")){
  const label=document.getElementById('competitionSeason').closest('label');
  const noun=college?'Team':'Club';
  label.insertAdjacentHTML('afterend','<label>Division <select id="competitionDivision" class="select"></select></label><label>'+noun+' <input id="competitionSearch"  class="select" type="search" placeholder="Search '+noun.toLowerCase()+'s"></label>');
 }
 const members=data.teamCompetitions.filter(belongs);
 const leagueGames=data.matches.filter(belongs);
 if(id==='american-rugby-premiership'){
  // Northern ARP fixtures already stored in the split-season Empire archive.
  // Project them into their autumn season without duplicating rating events.
  for(const m of data.matches)if(XVN.sharedArpMatch(m))leagueGames.push({...m,season:Number(m.date_utc.slice(0,4)),competition_id:id});
 }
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
   }else if(id===saId){
    history.innerHTML=saHistory(leagueGames,historyLink);
   }else if(id===bundesligaId){
    history.innerHTML=bundesligaHistory(new Set(seasons));
   }else history.innerHTML=Array.from(select.options).filter(o=>o.value).map(o=>{
    const year=o.value;
    const ids=new Set(clubMembers.filter(m=>String(m.season)===year&&inGrade(m,choice)).map(m=>XVN.key(m.team_id)));
    const games=leagueGames.filter(m=>String(m.season)===year&&inGrade(m,choice));
    if(!ids.size)for(const game of games)for(const team of [game.home_team_id,game.away_team_id])if(team)ids.add(XVN.key(team));
    if(id===dewarId&&year==='2026')return historyLink(year)+'Dewar Shield · Power House 39–36 Harlequins<br>Ward Shield · Endeavour Hills 91–5 Moorabbin · '+ids.size+' clubs · '+games.length+' matches</a>';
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
 if(id===bundesligaId&&bundesligaTables[season])showBundesligaArchive(document.getElementById('seasonLadder'),season,
  (key,name)=>resultTeamLink(data,key,links,name));
 if(id===bundesligaId&&String(season)==='2026'&&(!choice||choice==='D1')){
  const panel=document.getElementById('seasonLadder');
  if(panel){
   panel.hidden=false;
   panel.innerHTML='<h2>2025–26 regular-season ladder</h2><p class="small">Frankfurt and Neuenheim qualified for the final. Frankfurt received a 50–0 win by default and RG Heidelberg lost two competition points. The walkover carries no Elo points.</p>'+
    premierTable(bundesligaStandings2026,(key,name)=>resultTeamLink(data,key,links,name))+
    '<p class="small">RC Luxembourg retained their place after both Bundesliga 2 finalists withdrew.</p>';
  }
 }
 if(id===dewarId&&String(season)==='2026'&&(!choice||choice==='D1'))showDewarStandings(document.getElementById('seasonLadder'),(key,name)=>resultTeamLink(data,key,links,name));
 if(id===saId&&Number(season)<2020){
  const panel=document.getElementById('seasonLadder');
  if(panel)panel.hidden=true;
 }
 if(id===saId&&Number(season)>=2020&&Number(season)<2026){
  document.getElementById('seasonLadder')?.insertAdjacentHTML('beforeend','<p class="small">Reconstructed from rated games. Forfeits and results with unconfirmed status are excluded.'+(String(season)==='2020'?' RugbySA lists all five opening games as 0–0. These are omitted pending confirmation.':'')+'</p>');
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
   const cityReferences=JSON.parse(map.dataset.cityReferences||'{}');
   const teams=[...new Set(rows.map(m=>XVN.key(m.team_id)))].map(team_id=>{const t=data.byId.get(team_id),meta=data.metaById.get(team_id)||{};return {...meta,team_id,cityReference:cityReferences[team_id],name:meta.team_name||t?.name||team_id};});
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
     locationNote:id===bundesligaId?'Pins represent documented club grounds, sports complexes or approximate reference points; joint and historical clubs may use a partner or successor club ground, not necessarily the venue used in the selected season.':usaPage?'Pins show recorded grounds or sports complexes. Venues can change between seasons.':'Representative recorded home grounds and sports-complex locations, not necessarily the grounds used in the selected season.'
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
   if(id===saId&&Number(season)<2020)document.getElementById('seasonNote').textContent=season+' · '+(String(season)==='1932'?'Selected early club games and Navy Cup final.':'Only the grand final is recorded. Exact date unknown.');
   const section=document.createElement('section');section.id='conferenceResults';section.className='section';
   fixtures.sort((a,b)=>String(b.date_utc||'').localeCompare(String(a.date_utc||''))||String(a.match_id).localeCompare(String(b.match_id)));
   const stageFor=store.resultStages(selectedGames);
   const results=fixtures.map(m=>{
    const stage=club?(m.is_grand_final?'Final':m.source_round||m.round||stageFor(m)):m.is_grand_final?'Final':m.source_round||m.round||(splitSeason&&m.match_type!=='Regular Season'?m.match_type:'');
    const label=[bucs?gradeLabel(m.level):m.level==='UNVERIFIED'?'':m.level,stage].filter(Boolean).join(' · ');
    return '<tr><td>'+esc(m.date_precision==='season'?seasonLabel(m.season)+' · date unknown':m.date_precision==='year'?String(m.season):window.WCRMatchStore.formatResultDate(m.date_utc))+'<small>'+esc(label)+'</small></td><td>'+resultTeamLink(data,m.home_team_id,links)+'</td><td><strong>'+esc(m.match_status==='unscored-forfeit'&&includeDefaults?'Home win by default':m.home_score+'–'+m.away_score)+'</strong>'+(m.match_status==='scored-forfeit'?'<small>Forfeit</small>':m.match_status==='unconfirmed'?'<small>Result type unconfirmed</small>':'')+'</td><td>'+resultTeamLink(data,m.away_team_id,links)+'</td></tr>';
   }).join('');
   section.innerHTML='<div class="section-head"><h2>Results</h2><span class="small">'+(includeDefaults?fixtures.length+(fixtures.length===1?' fixture · ':' fixtures · ')+fixtures.filter(m=>m.rating_eligible).length+' rated':fixtures.length+(fixtures.length===1?' match':' matches')+' included in WCR ratings')+'</span></div>'+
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
