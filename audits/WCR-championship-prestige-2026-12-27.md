# WCR professional tiers and championship prestige — 27 December 2026

Baseline: 980e87b188acb51ff60fa80652e730f537908342. User approved three professional seeds and title prestige multipliers. The three independent ladders, rating eligibility, stable team IDs, K, HGA, recency, division seeds, WCR conversion and amateur offsets remain unchanged.

| Primary tier | Seed | Competitions |
|---|---:|---|
| 1 | 1800 | Top 14, PREM, URC, Super Rugby |
| 2 | 1650 | Japan Rugby League One D1 |
| 3 | 1500 | MLR, SRA |

Historical French First Division and Top 16 inherit Top 14 calibration. Existing Super Rugby historical family rules remain, with Trans-Tasman excluded from primary seeding. Domestic historical competition names retain their canonical IDs. Cups never supply an independent primary league seed.

| Title | Multiplier | D1/D1A total extra Elo |
|---|---:|---:|
| Domestic | 1.0 | 60 |
| USA Super Regionals | 1.25 | 75 |
| USA Club Nationals, CRAA/NCR national titles, historical Varsity Cup | 1.5 | 90 |
| EPCR Challenge Cup | 1.5 | 90 |
| Champions Cup | 2.0 | 120 |

Multiply the existing division bonus (60/45/30/15; D4, developmental and unknown zero), not the normal exchange. This preserves equal and opposite match exchange after excluding the winner-only bonus. Draws and non-finals receive no championship bonus. CRAA Challenger Cup and NCR Scholars Cup are separate secondary collegiate tournaments, not the specified national division titles; their previously eligible final bonus stays unchanged. Historical National Collegiate Rugby Championship shares the CRAA D1A canonical ID; Varsity Cup was a separate national title and receives 1.5x. NCR lower-division source IDs retain their own division basis even though the public page groups them.

## USA Super Regional eligibility

The source archive marked every regional match playoff, including decisive title games; the generic source round "Finals" also appeared on semifinals and placement games. The 36 D1–D3 deciders in the accompanying JSON evidence were identified by unique last played round within the regional season and division, decisive winner, and recorded subsequent national championship appearance of the winning team in the same division and season. All were already Elo-eligible played results; 34 were labelled Finals and two Gulf Coast 2024 games Round 2 with the bracket progression corroboration. Only is_grand_final and stage were corrected to true/final; scores, IDs, eligibility, source fields and other rounds were preserved. As title finals these matches use the existing grand-final K, plus the 1.25x title bonus. D4 and ambiguous/non-title games remain unchanged. No claim of independently verifying every original score or incomplete regional season.

## Full replay validation

Local read of all 595 canonical season shards from the pinned baseline, with the audited 36 stage corrections. SQLite validation and season-store tests passed. Production replay for all three ladders processed 33,560 records, of which 31,190 are eligible (9,736 club, 3,750 collegiate, 17,704 professional). 1,240 rated identities, 62,380 history points, all eligible matches represented exactly twice, continuous balances, symmetric match exchanges net of the bonus, correct winner-only bonuses and professional tier seed provenance. 95 professional teams seeded at 1800, 30 at 1650 and 42 at 1500. Focused Python tests and JavaScript syntax passed; generated-data browser checks and site publication are performed in the GitHub publisher workflow. No eligible match count changed.

Prestige awards: Champions Cup 31, USA Club Nationals 12, Super Regionals 36, CRAA D1A 45, NCR D1 4 and D1AA/D2/D3 one each, Varsity Cup 4. No eligible decisive Challenge Cup or CRAA D1AA national finals are recorded in this baseline. Their configured multipliers apply when such finals are imported. These are user-directed reward settings, not a claim of predictive superiority.
