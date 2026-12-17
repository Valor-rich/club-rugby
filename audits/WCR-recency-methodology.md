# WCR recency and championship reward — 18 December 2026

User approved one official continuous team rating with stronger recent performance influence and higher grand-final winner points.

## Decision

Retain unified Elo and calibrated initial seed. Use gap-triggered regression with 90-day grace and 180-day full effect, capped at one offseason per gap; retention professional 95%, amateur club 90%, collegiate 85%. Base stage K remains 20/30/35 with category multipliers 1/1.25/1.5; cross-category mean is symmetric. Championship winner bonuses double from 20/15/10/5 to 40/30/20/10 in existing eligible divisions. No new bonus eligibility, separate rankings, change to match facts, or calendar-season reset. Historical ratings are recalculated by the same replay.

## Limited pre-change backtest

Sample from GitHub canonical competition-season files. Chronological single-competition replay, same seed within each competition, predict outcomes in 2025–2026 using earlier available matches. Squared expected-score error (Brier-style; draw target 0.5), lower better. This is a simplified sensitivity study, not the full production replay (no inter-competition fixtures, membership resolution or historical calibration); missing shards were not treated as completed seasons.

2023–2026 sample: Super Rugby Pacific 166 evaluation matches, prior 0.21079 vs aggressive retention 0.21229; Wellington 214, prior 0.18097 vs aggressive 0.20048; Rugby East 44, prior 0.15194 vs aggressive 0.20308. Aggressive rates were 60/35/25%, with gap exponent beyond 90 days uncapped, category K multipliers 1/1.25/1.5 and D1 bonus 40.

2022–2026 expanded sample with gentler 95/90/85%, same category K and bonus 40, still uncapped gap exponent: Super Rugby 0.20991 -> 0.20942; Wellington 0.17974 -> 0.18085; Rugby East 0.12870 -> 0.14750. Rugby East's 2025 shard was unavailable in this sample, making its long apparent gap unreliable. These results did not establish predictive superiority. Chose conservative retention and capped gap effect as a safeguard; exact final parameters require a full multi-competition backtest. Higher final bonuses intentionally reward title wins rather than optimise prediction alone.

Focused local Python checks of the proposed mathematical functions passed: category K, grace/cap, symmetric regression, seed preservation, winner-only bonus and draws. Added production replay and history regression tests. Full publication/Pages verification remains separate.

## Limitations

An initial anchor can become stale following promotion, relegation or a changed competitive environment. Missing match coverage can also resemble an offseason. Current rating stays at the last played match until return, not a daily timer. Existing match-stage classification, draw handling and historical coverage limitations are unchanged.
