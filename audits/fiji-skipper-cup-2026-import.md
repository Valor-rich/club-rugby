# Fiji Skipper Cup — 2026 senior men's XVs import

Imported 30 December 2026. Competition ID: `fiji-skipper-cup`. Includes all 12 senior teams, 66 round-robin fixtures (11 rounds, six games per round), four quarter-finals, two semi-finals and the final. Every pair meets once in the regular season. No Under-20, Marama, Vodafone Vanua, 2027 promotion, or separately played Farebrother Challenge matches are imported. Concurrent trophies, if applicable, are not counted twice.

## Sources and reconciliation

- [Fiji Rugby Union](https://www.fijirugby.com/competition/provincial/skipper-cup/) identifies the senior provincial championship, established in 1963. Its overview describes a top-four format, but contemporaneous 2026 reports confirm an eight-team playoff.
- [Fijivillage 2026 scoreboard](https://fijivillage.com/Skipper-Cup-2026/) supplies much of the fixture coverage. It mislabels the opening round and one round-five senior match as U20, repeats some youth scores, has unresolved round-11 placeholders, lists wrong teams in its heading and mislabels semi-finals as quarter-finals. Do not bulk-import it.
- [Opening round](https://fijinationalnews.com/sport/2026-08-01-new-teams-make-strong-skipper-cup-debut-despite-opening-losses), [round four](https://www.fijivillage.com/t/taveuni-shock-nadroga-32-22-in-skipper-cup-dd31ed/), [round five](https://www.fbcnews.com.fj/sports/suva-back-to-winning-ways-2/), [round six](https://www.fijivillage.com/news-feature/tailevu-u20-snatch-late-win-over-rewa-21-20-in-skipper-cup-94c062/), [round seven](https://www.fijivillage.com/feature/nadi-turn-on-the-heat-to-overcome-a-determined-ba-side-57-36-a1aff1/), [round eight](https://www.fbcnews.com.fj/sports/rugby/nadroga-beat-nadi-in-thriller/), [round nine](https://www.fijivillage.com/new/naitasiri-maintains-winning-run-with-35-20-win-over-nadroga-478675/), [round ten](https://www.fbcnews.com.fj/sports/rugby/nadi-outclasses-naitasiri-at-home/), [round eleven Friday](https://www.fijivillage.com/news-fe/navosa-stun-suva-44-24-in-skipper-cup-38f5cf/), [round eleven Saturday](https://www.fijivillage.com/feature/nadroga-fight-back-to-beat-kadavu-32-19-in-skipper-cup-clash-ff2bbb/), [quarter-finals](https://www.fbcnews.com.fj/sports/top-four-teams-confirmed/), [semi-finals](https://www.fijivillage.com/indepth/nadi-and-nadroga-to-clash-in-skipper-cup-grand-final-next-saturday-689c72/), [final](https://fijisun.com.fj/sports/rugby/nadroga-eye-double-title).
- [Round ten standings](https://www.fijitimes.com.fj/nadi-tops-skipper-cup-points-table-after-round-10/) agree with the imported W/D/L for Nadi (8/1/1), Naitasiri (7/0/3), Tailevu (6/3/1), Nadroga (7/1/2) and Ba (2/0/8). Nadi's PF 299 and PA 226 match exactly; Nadroga's reported PF 355 differs from the reconstructed 335. Do not silently alter an individual score to force agreement. Recheck against a complete FRU match sheet.
- [Final regular-season table and playoff draw](https://fijisun.com.fj/sports/rugby/nadi-ready-to-face-ba-in-skipper-cup-quarter-final) confirm Nadi 45 competition points, Tailevu 43, Nadroga 41, Naitasiri 40, Malolo 34, Suva and Navosa 29, and Ba qualifying eighth. Per-match try and losing bonus data are incomplete; WCR uses a provisional results-only table, not official bonus points.
- Match-specific references and qualifications are recorded in each JSON record. Use the FRU match sheet where available, then detailed senior match reports, then the senior scoreboard. Where only a round weekend is known, use its Saturday as a date convention and record that basis. Nadi–Rewa round 11 uses 9 October from the Friday schedule and Saturday morning results; a later photo caption lists 10 October.
- Competition metadata uses D1, Club, Traditional (provincial unions rather than individual local clubs), 0 initial league offset and unrated strength tier until calibrated inter-competition evidence is available. The existing D1 1,500 seed and standard 60-point title bonus apply. No changes to rating formula. Published fixture host used unless known out-of-province/shared or neutral venue; those selected neutral decisions are conservative Elo assumptions, not claims about the venue's formal designation. Some venue assignments, fixture dates and team logos/coordinates remain unverified; no invented coordinates or logos.

## Score-derived regular-season record

| Team | P | W | D | L | PF | PA |
|---|---:|---:|---:|---:|---:|---:|
| Nadi | 11 | 9 | 1 | 1 | 361 | 229 |
| Tailevu | 11 | 7 | 3 | 1 | 270 | 207 |
| Nadroga | 11 | 8 | 1 | 2 | 367 | 244 |
| Naitasiri | 11 | 7 | 0 | 4 | 334 | 258 |
| Malolo | 11 | 6 | 1 | 4 | 244 | 247 |
| Suva | 11 | 4 | 1 | 6 | 272 | 285 |
| Navosa | 11 | 5 | 0 | 6 | 268 | 317 |
| Ba | 11 | 3 | 0 | 8 | 316 | 343 |
| Taveuni | 11 | 4 | 1 | 6 | 231 | 268 |
| Lautoka | 11 | 3 | 1 | 7 | 236 | 289 |
| Kadavu | 11 | 4 | 1 | 6 | 167 | 245 |
| Rewa | 11 | 1 | 0 | 10 | 210 | 344 |

Display order above is not an official table where bonus-point information is missing. All 12 played exactly 11.

## Playoffs

| Stage | Home/designated first | Score | Away/designated second |
|---|---|---:|---|
| Quarter-final | Nadi | 38–23 | Ba |
| Quarter-final | Tailevu | 23–16 | Navosa |
| Quarter-final | Nadroga | 35–23 | Suva |
| Quarter-final | Naitasiri | 15–11 | Malolo |
| Semi-final | Nadi | 26–19 | Naitasiri |
| Semi-final | Tailevu | 32–37 | Nadroga |
| Final | Nadroga | 24–22 | Nadi |

Nadroga won the championship 24–22 over Nadi at Churchill Park, Lautoka, on 31 October. The final is the sole championship-bonus fixture.
