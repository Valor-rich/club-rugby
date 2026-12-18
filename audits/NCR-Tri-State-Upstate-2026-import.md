# NCR Tri-State and Upstate New York — autumn 2026

Import date: 18 December 2026. Source: user-supplied Exposure Rugby Events 2026/27 schedules, standings and Upstate postseason bracket. The WCR calendar-year season is 2026, not 2027. Existing WCR match/rating rules are unchanged.

| Conference | Submitted listings | New canonical records | Elo eligible | Administrative / suspected | Unscored |
|---|---:|---:|---:|---:|---:|
| Tri-State | 33 | 32 | 15 | 7 | 10 |
| Upstate New York | 18 | 18 | 8 | 10 | 0 |
| Mid-American (repost) | 15 | 0 | 0 | 0 | 0 |
| Total | 66 | 50 | 23 | 17 | 10 |

One unidentified extra Tri-State listing is evidence-only; the 15 Mid-American listings are already accounted for in the previous import (14 canonical fixtures, one unidentified credit listing). No new MAC matches or changes to its scores.

## Registry and reconciliation

Two new conference competition IDs, 16 new team identities and 18 season memberships. USMMA and RPI retain their existing identities. Fairfield Development XV has a separate linked reserve identity, with the parent crest inherited. Existing USMMA national championship membership is unchanged. Montclair and RPI's national division is classified as D2 from the NCR directory; otherwise retain local A/developmental divisions and existing team classifications where applicable. Default league-strength index is 0.

Two Tri-State (Apply Credit) rows resolve to SUNY Maritime (5–0, 217–90 source points) and Fairfield Development XV (1–1, 52–52). Participant list, field information, Hofstra calendar, Vassar match reports and exact aggregate standings support the mappings; unscored fixtures inferred from fields/standings are provisional. One additional unscored Vassar listing has no reliable opponent, so it is audit-only rather than a fabricated match. All 20 supplied numerical standings rows reconcile before official score/date corrections. Source scores and source standings remain in the structured evidence and canonical source listings.

## Confirmed corrections

- Montclair–Vassar on 20 September: 0–43 submitted; Vassar official report says 0–42.
- Vassar–SUNY Maritime on 3 October: 15–32 submitted; Vassar official report says 15–39.
- Vassar–Seton Hall: scheduled 24 October in Exposure, official Vassar schedule lists 25 October (38–64).
- Vassar's official schedule confirms the USMMA and Hofstra forfeits, not played 28–0 scores.

Repeated 28–0 Tri-State scores and repeated 41–0 Upstate scores are retained as supplied but excluded from Elo unless independently established as played. Two are confirmed forfeits; the other 15 are suspected administrative results, not asserted to be actual forfeits. In Upstate, this includes both 31 October semifinals. The 7 November final, St. Lawrence 0–40 Clarkson, is explicitly supplied as the championship and recorded as such; Clarkson is the champion. No Tri-State postseason supplied. Source venue codes are preserved; actual kickoff UTC conversion and individual match/venue verification remain pending.

## Supporting sources

- Exposure Rugby Events participant lists/schedules and bracket, linked in the canonical records and structured evidence.
- Official Vassar match reports and schedule, plus Hofstra calendar, linked in affected records.
- NCR's official conference directories for membership/division classification.
- [Previous six-conference batch audit](NCR-six-conferences-2025-2026-import.md), including Mid-American.
- [Structured evidence and original standings](NCR-Tri-State-Upstate-2026-evidence.json).

## Validation

All 50 new IDs and date/team pairs were checked against the then-current published 15,322-row club/collegiate feed. Canonical validation and focused SQLite build of all 55 staged 2025/26 shards passed (1,620 records); database integrity and foreign-key checks passed. Clarkson is the sole recorded Upstate title winner. Season-store and championship regression tests passed. Full rebuild/publication follows via GitHub Actions.
