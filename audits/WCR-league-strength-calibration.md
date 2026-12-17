# WCR primary league and division calibration — 17 December 2026

User approved replacement of tier-based match multipliers with primary-league strength seeds across professional, club and collegiate rugby. The previously approved persistent Elo architecture and eligibility are unchanged.

## Calibration

- Elo centre 1500, home advantage 50 (neutral 0), regular K 20, playoff K 30, final K 35, natural-log margin cap 1.8, existing championship bonuses and public sigmoid mapping unchanged. Existing stage policies and zero draw exchange retained. No seasonal regression adopted; no reset or repeated seed.
- Professional Top 14/PREM/URC/Super Rugby +300; Japan League One/MLR/SRA +0. All are provisional calibration assumptions, not empirically measured gaps. Historical French and Super Rugby families inherit the primary league offset; Super Rugby Trans-Tasman is treated as an event for seeding.
- Club prior LSI 30/15 primary leagues +100/+50, others +0. Collegiate primary leagues +0 pending evidence for conference-specific strengths. All retain division adjustments. Mixed labels prefer side-specific source evidence, then same-season membership; unresolved mixed-grade seeds use midpoint adjustments, without changing eligibility.
- Cup, archive and primary classifications explicitly configured in league_strengths.csv; prestige does not affect seeds. Historical affiliation fallback is flagged, never a repeated or qualification-based bonus. Unknown strength is provisional.
- History first point includes seed provenance; compatibility weight remains 1.0 and CSV LSI is now the one-time league offset.

## Pre-publication validation

Independent replay of published match master at c54de343d4da51f7ae588b3e9c7202573b03c9c3: 17,666 eligible professional matches (167 rated, 79 currently ranked), 13,120 eligible club/collegiate matches (967 rated, 819 currently ranked). Elo conservation passed within 2e-9 after accounting for championship bonuses. Six focused Python seed resolution scenarios passed separately. Independent replay is not a substitute for the full canonical Python publication workflow.

Professional simulated top 5: Leinster 2236.85, Toulouse 2198.35, Hurricanes 2152.78, Bordeaux 2149.17, Glasgow Warriors 2128.07. Wild Knights 13 (2033.74), Kobe 19 (2015.02), Kubota 25 (1984.21). Both Japanese clubs retain their within-league ordering: no tier multiplier existed for Japan already. This does not resolve relative recency or championship dominance; no special champion ordering imposed.

Club/collegiate simulated leaders: California 2182.71, Ponsonby 2082.98, Navy 2067.06, Saint Mary's 2043.49, Auckland University 2007.36. Professional and club/collegiate ranking pools retain existing boundaries.

Professional seed source counts: 126 primary-first, 27 earliest-primary fallback, 14 division-only provisional. Club/collegiate: 787 primary-first, 59 same-season membership, 91 earliest-primary fallback, 30 division-only provisional. Later primary evidence used for initial affiliation is provisional, not an outcome-based rating adjustment; historical membership completeness remains a limitation. Absolute ratings in disconnected networks cannot be calibrated from domestic results alone. Full publisher and Pages deployment must be verified separately.
