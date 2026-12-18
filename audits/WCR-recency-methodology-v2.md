# WCR recency and championship reward v2 — 18 December 2026

User requested stronger grand-final rewards and more offseason decay for amateur clubs and colleges. This revision builds on [v1](WCR-recency-methodology.md). Repository baseline: [637c3239](https://github.com/Valor-rich/club-rugby/commit/637c3239d13af4dff2036bfcb34ef8a1ea3375a9).

## Parameters

| Grand final division | Prior winner-only Elo | New winner-only Elo |
|---|---:|---:|
| D1/D1A, including professional | 40 | 60 |
| D1AA / D1-AA | 30 | 45 |
| D2 | 20 | 30 |
| D2/D3, D3 | 10 | 15 |
| Developmental, D4, unknown | 0 | 0 |

The reward is additive, separate from the ordinary zero-sum match exchange; no bonus for finalists who lose, draws or non-grand-final fixtures. Existing grand-final flags and eligibility are unchanged. No new bonus on league-table titles.

| Category | Prior full-gap retention | New full-gap retention | New regression |
|---|---:|---:|---:|
| Professional | 95% | 95% | 5% |
| Amateur club | 90% | 80% | 20% |
| Collegiate | 85% | 70% | 30% |

When a team next plays an eligible match, adjust its previous Elo toward its own calibrated initial Elo using
`seed + (previous - seed) × retention^min(1, max(0, (gap_days - 90)/90))`.
The 90-day grace, full effect at 180 days and cap for longer gaps remain unchanged. This is symmetric regression: above-seed teams lose some accumulated advantage, below-seed teams regain some lost ground. No rating reset, calendar-season penalty, or off-field change during inactivity. Example at 180 days, starting anchor 1500 and previous rating 1700: professional 1690, club 1660, collegiate 1640 (previously 1690, 1680, 1670).

One stable team rating, calibrated entry seed, category K multipliers, match ordering, HGA, margin multiplier, stage policy, archived facts and ranking eligibility remain unchanged. Professional final bonuses do change; professional offseason retention does not.

## Full-data validation and observed prediction comparison

Both the professional and club/collegiate browser feeds at the baseline were downloaded and Git blob SHA verified; combined 33,436 records, 31,082 eligible. Metadata and league strengths matched the baseline Git blob hashes. Replayed exactly the same production input cleaning, sorting, membership, strength-family aliases and category rules. Old configuration reproduced every currently published Elo balance with maximum difference **0.0**. New configuration replayed all 31,082 eligible matches for all 1,231 rated teams (684 club, 380 collegiate, 167 professional) with identical seed provenance, appearance IDs and history continuity. Validated the winning-side bonus for every eligible fixture (57 club, 76 collegiate, 148 professional awarded finals) and per-appearance offseason and exchange accounting.

Sequential pre-match squared prediction error (Brier-style score; draws encoded 0.5), all 2022–2026 available eligible matches and the subset where either side returned after >90 days. Lower is better; prior and proposed model use all earlier available evidence.

| Category | All n | Prior | New | Return n | Prior return | New return |
|---|---:|---:|---:|---:|---:|---:|
| Club | 9084 | .1892841 | .1903246 | 1401 | .1963448 | .1984989 |
| Collegiate | 1903 | .1807761 | .1851225 | 395 | .1622375 | .1694917 |
| Professional | 4038 | .1968633 | .1978671 | 191 | .2172979 | .2197920 |

These are historical sequential comparisons, not independent prospective outcomes. New settings marginally worsen observed forecast error, especially collegiate return matches; the user's goal is stronger title recognition and reduced prior-season carryover, not minimum forecast error alone. No claim of predictive improvement is made. Missing coverage can resemble inactivity and a fixed initial anchor can become stale. Chosen 50% bonus increase and doubled club/college regression are provisional discretionary tuning.

Mean absolute change in current underlying Elo: club 10.78, collegiate 9.07, professional 13.36; maximum absolute changes 68.04, 134.93, 53.40 respectively. The stronger title reward adds Elo into the system, while repeated regression shrinks rating gaps; historical standings and the public 0–100 transformation are recomputed by the standard publisher. The two changes can offset each other for past champions.

Tests: 26 Python ranking/cache tests passed locally, including all grade/category/winner/draw cases and continuous, capped gap regression. Full replay validated all eligible match histories. Expanded JS regression checks the exact formula and winner-only bonus for every published history point, with the new method version `category-gap-retention-v2`. Full canonical database rebuild and website QA run in GitHub Actions.
