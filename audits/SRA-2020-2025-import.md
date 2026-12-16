# SLAR / Super Rugby Americas 2020–2025 historical import

221 new canonical records, 203 played and Elo-eligible. With 2026, 262 played across seven seasons. Original 2026 file unchanged. All seasons represented, 2020 abandoned.

| Season | Records | Played | Cancelled | Administrative | Neutral | Champion |
|---|---:|---:|---:|---:|---:|---|
| 2020 | 20 | 3 | 17 | 0 | 0 | None |
| 2021 | 33 | 32 | 0 | 1 | 26 | pro_sra_jaguares_xv |
| 2022 | 33 | 33 | 0 | 0 | 20 | pro_sra_penarol |
| 2023 | 45 | 45 | 0 | 0 | 0 | pro_sra_penarol |
| 2024 | 45 | 45 | 0 | 0 | 0 | pro_sra_dogos |
| 2025 | 45 | 45 | 0 | 0 | 0 | pro_sra_penarol |

## Identity and venue decisions
- Ceibos 2020 mapped to Dogos (Córdoba revival), Corinthians to Cobras (Brazil national franchise rebranding), Olimpia Lions to Yacaré (same Paraguayan franchise). Source-era names retained. Evidence: https://www.americasrugbynews.com/2025/09/29/super-rugby-americas-expansion-brings-4th-argentine-pro-team/; https://narugbydb.com/can-a-cup-competition-between-major-league-rugby-and-super-rugby-americas-work/.
- American Raptors 2023–24 reuse existing `pro_mlr_colorado_raptors` (continuation), historical status and original metadata preserved, no duplicate team. Existing profile uses primary competition history filter; SRA results are associated via match membership but profile Elo chart may only show MLR. Jaguares XV registered separately from Super Rugby Jaguares because UAR previously operated the XV development team, while their professional lineage overlaps; provisional identity decision, not a verified independent franchise. Evidence: https://uar.com.ar/equipos-uar/jaguares/. Cafeteros Pro registered historical; neither an invented 2020 game nor a home stadium. No new logos/coordinates.
- 2021–22 hub fixtures where designated home plays outside its country flagged neutral. Where designated away is actual host, neutral rather than swapping source designation; only true home-designated hosts receive home advantage. Finals use actual venue and this same policy. This is an approximation within existing binary neutral flag. Local dates retained, UTC not converted.
- 2020 three played, 17 unplayed identified regular fixtures (including postponed Olimpia–Corinthians) preserved as cancelled, null scores, no fabricated postseason or champion. https://www.americasrugbynews.com/2020/03/17/slar-suspended-until-2021/. 2021 Jaguares–Cobras 20–0 awarded, retained with null played scores, excluded from Elo. https://www.americasrugbynews.com/2021/03/28/slar-el-partido-postergado-se-considerara-triunfo-de-jaguares-xv/.

## Source reconciliation
- 2025 seven teams, 42 regular and three knockout matches, not eight teams/84 matches. Missing Tarucas–Cobras 45–6 supplied by federation and match report. Capibaras debuts 2026. 2025 Peñarol–Cobras 57–23 (not 52–23). Seeding corrected in interpretation: Pampas first, Peñarol second, Selknam third, Dogos fourth; actual semifinals unchanged. Federation aggregate totals contain residual inconsistencies and were not forced into match scores.
- 2023 Peñarol–Yacaré semifinal 30–17 rather than supplied 32–17, confirmed by league itself. Selknam–Cobras 6 May played at Estadio La Granja, Curicó. 2024 retain 14–47 Raptors–Pampas and 15–37 Dogos–Pampas, independently supported despite federation discrepancies. 2024 Dogos–Yacaré semifinal extra time recorded.
- 2025 dated schedule and venues from https://brasilrugby.com.br/super-rugby-americas/. Prior supplied schedule and 2022 detailed attachment transcribed; source URLs on records. W/D/L totals validated against supplied tables for 2021–25 (2021 includes administrative award); totals may differ from inconsistent secondary aggregate PF/PA. No attendance or bonus points fabricated.

## Validation
All season counts, directed regular-season pairings, per-round counts, appearances, W/D/L, final flags, registered IDs, unique IDs including existing 2026 verified before commit. No rating formula, LSI or generated files modified. Full Python/Node publication build not run in connector-only session.
