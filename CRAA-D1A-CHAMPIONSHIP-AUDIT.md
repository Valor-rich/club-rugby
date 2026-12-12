# CRAA D1A national championship backfill — 12 December 2026

Ten completed men's D1A national playoff fixtures added to matches.csv, with corresponding match associations and season memberships. Existing results, stable IDs and rating formulas preserved. No new team identity created. Home/away follows the published hosts, dates are local match dates (existing CSV convention); venue fields left blank where not confirmed. First-round byes are bracket labels, not matches.

| Match ID | Date | Home | Away | Score | Evidence |
|---|---|---|---|---|---|
| CRAA-NAT-HIST-2023-001 | 2023-04-08 | BYU | Arizona | 71–33 | [Cal Athletics](https://calbears.com/news/2023/4/21/rugby-cal-hosts-byu-in-national-semifinals) |
| CRAA-NAT-HIST-2023-002 | 2023-04-08 | Life varsity | Texas A&M | 82–0 | [Life Athletics](https://liferunningeagles.com/news/2023/4/8/mens-rugby-life-u-rains-down-tries-in-82-0-victory-to-open-usa-rugby-d1a-playoffs.aspx) |
| CRAA-NAT-HIST-2023-003 | 2023-04-15 | Central Washington | BYU | 31–62 | [CWU Athletics](https://wildcatsports.com/news/2023/4/15/mens-rugby-wildcats-fall-into-early-hole-suffer-season-ending-31-62-loss-to-byu-in-d1a-quarterfinal.aspx) |
| CRAA-NAT-HIST-2024-004 | 2024-04-06 | Arkansas State | Davenport | 23–17 | [Davenport Athletics](https://dupanthers.com/sports/mens-rugby/opponent-history/arkansas-state-university/376) |
| CRAA-NAT-HIST-2024-005 | 2024-04-05 | BYU | UCLA | 48–15 | [Goff Rugby Report](https://www.goffrugbyreport.com/news/some-big-scores-d1a-western-bracket), [2024 bracket archive](https://en.wikipedia.org/wiki/2024_Division_1-A_Rugby_Championship) (exact date from archive; independent university confirmation not retrieved) |
| CRAA-NAT-HIST-2024-006 | 2024-04-06 | Central Washington | Arizona | 23–17 | [CWU Athletics](https://wildcatsports.com/news/2024/4/11/mens-rugby-2-wildcats-set-to-host-3-byu-in-second-round-matchup-of-the-d1a-college-rugby-national-championship-playoffs.aspx) |
| CRAA-NAT-HIST-2024-007 | 2024-04-13 | Central Washington | BYU | 24–40 | [CWU Athletics](https://wildcatsports.com/news/2024/4/13/mens-rugby-mens-rugby-season-comes-to-a-close-in-second-round-of-d1a-mens-college-rugby-national-championship-playoff.aspx) |
| CRAA-NAT-HIST-2025-008 | 2025-04-05 | Life varsity | Davenport | 92–7 | [CRAA results](https://craa.rugby/2025/04/03/how-to-watch/) |
| CRAA-NAT-HIST-2025-009 | 2025-04-05 | Cal Poly | Arizona | 19–47 | [CRAA results](https://craa.rugby/2025/04/03/how-to-watch/) |
| CRAA-NAT-HIST-2025-010 | 2025-04-05 | Central Washington | BYU | 53–26 | [CWU Athletics](https://wildcatsports.com/news/2025/4/5/mens-rugby-3-central-washington-advances-after-dominant-performance-against-6-byu.aspx) |

2023 official [bracket discussion](https://craa.rugby/2023/03/27/the-goff-effect-who-are-the-bracket-busters-in-d1a-championship-playoffs/): 12 teams, four first-round byes (Navy, Lindenwood, Saint Mary's, Central Washington). 2024 and 2025 brackets have 16 teams; see [2024 draw](https://goffrugbyreport.com/news/d1a-playoff-matchups-confirmed) and [2025 CRAA draw](https://craa.rugby/2025/03/24/d1a-announces-2024-2025-playoff-brackets/). 2025 Army–Mount St Mary's discrepancy (existing 25–13 vs one archive 25–15) not changed; needs separate official verification. No blanket independent re-verification of pre-existing scores. 2022 has eight recorded matches, not audited for completeness; absent predecessors explicitly labeled rather than fabricated.

Tests before commit: team metadata IDs present, no same-date same-pair duplicates, expected counts 11/15/15/15 for 2023–26, graph placement of every recorded game for 2022–26 and expected champion, 2023 four bye slots. Browser visual check not performed. Separate publishing blocker: existing Australian latest-pool test failed because select_latest_pool filtered only NZ; restore documented Oceania country scope, with targeted Australian and NZ regression checks. No Elo formula changes.
