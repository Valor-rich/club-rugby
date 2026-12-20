# USA club XVs · 20 December 2026

[Starting revision](https://github.com/Valor-rich/club-rugby/commit/1073676b369c773424d99fd0ccc2e3b0508a07e8) · [Match and membership changes](USA-club-squads-2026-12-20.json) · [Identity register](../data/usa-club-identities.json)

## What changed

All 7,251 records across 24 active USA men's club competitions were reviewed by club, squad, source label, season, group, date and opponent. The original 556 team entries comprised 417 clubs, including 128 with more than one side. Separate records for Lansdowne II, Union II and the Yakima Crows bring the register to 559 sides and 131 multi-side clubs. The Challenger Series division remains unverified. Its four Yakima fixtures stay outside Elo.

| Check | Result |
|---|---|
| Changed side assignments | 137 appearances in 117 fixtures across 17 clubs. 96 fixtures were eligible for Elo. |
| Duplicate imports | Four 2025 Miami Tridents ARP fixtures consolidated into their original match IDs. Source IDs, labels and URLs are retained. |
| Division corrections | 34 records in the 2024 Empire, Atlantic and Rocky Mountain competitions |
| Membership changes | 24 added, 8 corrected and 6 removed. Each added entry has a corresponding fixture. |
| Final archive | 7,247 matches including 6,443 eligible for Elo. 2,313 season entries. |
| Rating replay | 413 existing USA club ratings changed, including opponents and later fixtures. Two additional D4 sides received histories. No change to rating rules, scored forfeit exclusions, professional data or existing ratings outside USA club rugby. Other teams can move in the global order. |

The JSON audit records each reassignment as match ID, home or away, previous team, corrected team and eligibility. Division arrays give the level followed by home and away grades. Membership rows give season, team, competition and previous and corrected grades. A null means the entry was absent. Duplicate rows give retired and surviving match IDs and date. The legacy ordering file is unchanged.

## Evidence and judgement calls

- [Old Blue spring schedule](https://www.oldbluerugby.com/schedules/39275) lists the Empire D2 final against Buffalo and D1 game against NYAC on 18 April. The [autumn schedule](https://www.oldbluerugby.com/schedules/47614) distinguishes the D2 league from a D1 game at Mystic River. The seven existing Empire 2026–27 records for Old Blue MD2 follow the second XV. Five are rated and two are forfeits. The 5 September score retains the Rugby Xplorer result of 53–26 to NYAC, also reported by [USA Club Rugby](https://usaclub.rugby/2026/10/02/mens-division-2-september-2026-recap/). The club lists a different score. This is an identity audit, with no new fixtures or score changes.
- Older Empire data reused one registration across simultaneous grades. Competition groups and concurrent dates split Buffalo, Lansdowne, NYRC, Rochester Aardvarks, South Buffalo, Syracuse, Union and White Plains. The D3 playoffs follow the NYAC D3 side. See [Buffalo's two squads](https://www.buffalorising.com/2023/08/new-season-new-challenges-for-buffalo-rugby-club/), [Syracuse](https://syracuserugby.com/about), [White Plains](https://www.whiteplainsrugby.club/recruiting) and the [Atlantic D2 semifinal report](https://usaclub.rugby/2024/04/24/2024-atlantic-super-region-recap/). For the 2023–24 combined groups the working grades are D2 for Buffalo and NYRC and D3 for the other first sides, using playoff pathways and adjacent seasons. These are WCR classifications where the group alone does not state each club’s grade.
- Denver Barbarians B has its own D3 history. The [Midwest union's 2024 playoff list](https://midwest.rugby/updated-details-for-2024-club-northern-super-regional/) identifies Denver as D2 and Park City as D1 in the hybrid schedule. Atlanta Old White's D3 side stays separate from the D2 national campaign.
- Florida's Fort Lauderdale, Pelicans, Orlando and Tampa fielded both D2 and D3 sides. The [USA Club Rugby recap](https://usaclub.rugby/2026/11/05/mens-division-3-october-2026-recap/) confirms the four clubs. Some of the 2026 D3 source labels also say “1st XV”. Concurrent entries and the D2 history take precedence in the WCR assignment.
- The four Miami duplicates match the same dates, opponents, scores and competition. The two Rocky Gorge v Norfolk 42–0 results on 9 March 2024 have distinct D1 and D3 sides. Both remain. Unresolved overlaps in a single grade, and the separately labelled 2025 NorCal D1 and D2 sides, have not been merged on the strength of similar names or scores.
- The [national union map](https://usaclub.rugby/union-map/) informs WCR's geographic grouping. Kansas City Blues and St. Louis Bombers share Mid-America across their squads and play Midwest D1. Georgia is the geographic grouping for [Atlanta Old White](https://www.atlantarugby.com/history), Atlanta Premier and Life's senior club. Charleston is grouped with the Carolinas. These seven team metadata changes are geographic assignments, not a claim that each club's current registration paperwork was independently verified. Competition entries remain under the organising union. The [Empire directory](https://xplorer.rugby/empire/club-directory-men) and [NERFU](https://nerfu.rugby/) support the Atlantic North home links.

## Future imports

Use `Registry(root).resolve(rx_club, label, source_season, source_group)` from [usa_club_identity.py](../usa_club_identity.py) before writing a Rugby Xplorer side. Pass the source club code and original label. Preserve the annual team key on the fixture as evidence. The publisher verifies both sides before creating SQLite or replaying Elo.

The register is keyed by permanent WCR parent. Each entry pins the home union page, source club and squad aliases. Add a new spelling only after checking the side. Where a label serves multiple sides, use a scoped row with label, source season, group and WCR team ID for each observed combination. Unseen combinations require review. A change of division alone does not determine XV order. Update the register and all affected metadata together for a confirmed union transfer. Keep historical fixture groups intact.

Run the season-store tests, publisher, SQLite verification, unified browser tests and SEO generation and verification. The feed tests exercise the USA pages, season links, map and filters, both Old Blue club views and the four national pathways.
