# USA men's club XVs competition review

20 December 2026 · [Reviewed WCR data](https://github.com/Valor-rich/club-rugby/tree/f502ead02c9d32e226fdbedef3d4eecb11d47dbb) · [USA Club Rugby XVs](https://usaclub.rugby/xvs/)

## How to find a competition

WCR groups divisions by union. A title such as Texas Club Rugby describes a collection of competitions. The Red River Premiership and Texas Division 4 both appear there. The Rugby Xplorer group and original league labels remain in the season files. A league ID ending in D1 can now cover lower divisions too. Changing the public title leaves URLs, crest filenames, association IDs and Elo seeds intact.

| Super Regional | WCR union pages | Additional competitions |
| --- | --- | --- |
| [Pacific](https://www.worldclubrugby.com/leagues/usa-club-pacific-super-regional.html) | Pacific Northwest, Northern California, Southern California, Southwest | The Pacific Northwest Premiership, Championship and Challenger share one page. |
| [Atlantic](https://www.worldclubrugby.com/leagues/usa-club-atlantic-super-regional.html) | New England, Capital, Eastern Pennsylvania, Empire | Atlantic North Men's D1 Spring and Mid-Atlantic Conference Men's D1 |
| [Gulf Coast](https://www.worldclubrugby.com/leagues/usa-club-gulf-coast-super-regional.html) | Texas, Florida, True South, Georgia, Carolinas | Georgia’s Matrix includes some fixtures without a confirmed division. |
| [Northern](https://www.worldclubrugby.com/leagues/usa-club-northern-super-regional.html) | Mid-America, Rocky Mountain, Midwest | Midwest is a territorial union. Its premiership and lower divisions share one page. |

The [Midwest directory](https://midwest.rugby/admin/local-area-unions/) and national directory identify eight local area unions. Allegheny, Chicago Area, Indiana, Iowa, Michigan, Minnesota, Ohio and Wisconsin are linked from the Midwest page. They do not create new league records. The [Midwest league](https://midwest.rugby/league-info/) crosses state lines. A club's competition entry alone does not prove administrative affiliation.

The four regional pages link to the [national championships](https://www.worldclubrugby.com/leagues/usa-club-xvs-nationals.html). The Series includes the qualifying stages. The national page covers the final tournament for men's D1, D2 and D3. D4 regional results stay in their own stage. Formats vary, including the Midwest D1 route described in the [September recap](https://usaclub.rugby/2026/10/02/mens-division-1-september-2026-recap/). The historical Michigan archive has no league memberships and remains separate.

## Checking the two eastern competitions

- Rugby Xplorer calls competition `fiNEcf37PWA3HhPnN` **Atlantic North Men's D1 Spring**. All 12 fixtures in the [2026 season file](../data/matches/usa-club-atlantic-north-d1/2026.json) use this group. The four teams played each opponent home and away. Old Blue beat Mystic River [71–10 on 14 March](https://xplorer.rugby/empire/match-centre/88ce9373f140733ac) and [57–21 on 4 April](https://xplorer.rugby/mystic-river-rugby/match-centre/e6b5dad468be3b7a2). USA Club Rugby describes the [Empire/New England qualifier](https://usaclub.rugby/2026/04/30/atlantic-super-regional-2026-preview/). Earlier meetings, including the [2025 spring competition](https://xplorer.rugby/potomac-exiles/match-centre/EursmfWFcBSywyJBa), remain under Empire.
- The [American Rugby Premiership](https://usaclub.rugby/2026/10/02/mens-division-1-september-2026-recap/) is a separate autumn competition. A team label ending in ARP does not change its spring fixtures. The membership archive uses the ending year for split seasons and the calendar year for ARP.
- [Capital administers MAC D1](https://rugby.org/promotion-relegation-mens-clubs/). Its [2026–27 structure](https://rugby.org/competition-structure/) places six Capital clubs alongside [EPRU member Schuylkill River](https://epru.rugby/teams-contacts/). WCR keeps those competition appearances, including the second XV's Capital schedule, separate from club affiliation.
- The [Empire senior directory](https://xplorer.rugby/empire/club-directory-men) lists Old Blue, NYAC, Buffalo and White Plains. White Plains also [describes Empire play](https://www.whiteplainsrugby.club/recruiting). These listings and the existing reserve affiliation take precedence over a September recap grouping White Plains with NERFU. [NERFU lists Mystic River](https://nerfu.rugby/club-directory/).
- Union names and abbreviations follow the national XVs directory. Where a Midwest side lacked a local union, the same club's existing unambiguous affiliation was carried across participating XVs. Michiana Moose had different local listings, so both were retained. Sixteen Midwest entries lack a confirmed local union. Atlanta Premier Rugby's [ARP participation](https://www.atlantapremierrugby.com/) alone does not establish a geographic union. Existing union fields for other clubs have not all been independently revalidated.

## Data and map checks

The 24 pages cover 101 competition seasons, 2,295 membership rows and 7,251 records. The results lists use the normal WCR feed of 6,447 rating-eligible matches. Competition pages and the results filter use the stored competition ID, including union playoffs, Super Regionals and Nationals. There are no edits to scores, memberships or ranking logic.

The map follows the selected membership season, division and search. It uses the professional Leaflet renderer, groups shared locations and lists teams with missing coordinates. Sixteen additional team entries now use ten documented locations. The 556 participating team IDs include additional XVs. Of these, 144 have mapped grounds at 93 distinct coordinates. Every unfiltered season has a pin. A club location can represent a facility or park and may differ from a particular match venue. White Plains uses the [club's listed Loucks Stadium](https://www.whiteplainsrugby.club/home-fields) at the high school, even though its 2026 spring home listings used Travers Island. Sacramento uses the recorded Danny Nunn Park fixture as a representative venue. Coordinates and source links are in [team metadata](../teams_meta.csv).

Local checks used the published category feeds to reconstruct a test copy of the match records. The resulting master, both feeds and ranking history matched the repository's recorded output hashes. Team rankings and all season memberships were unchanged. The page regression test uses the real data loaders and a Leaflet test double. It checks marker grouping, season changes, filters, missing-library fallback and links without fetching map tiles.
