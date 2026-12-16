# Super Rugby Americas 2026 import

59 matches: 56 regular-season, 2 semifinal, 1 final; 8 new professional team identities. All regular home/away pairings exactly once, all teams 14 regular games, W/D/L reconciled against Brazil federation standings. Pampas defeated Dogos 26–17 on 19 June at Córdoba Athletic Club (Dogos home, not neutral). Regular-season league points table supplied as evidence only; no inferred bonus points or attendance.

Competition ID `sra` deliberately avoids the existing Super Rugby Pacific prefix family mapping in Python, SQLite and JS. Separate Elo pool; no formula or strength offsets changed. Default LSI 0 is provisional, not a calibrated cross-league comparison. No logo files or coordinates invented; representative stadium metadata supplied, precise coordinates and crests pending. Earlier 2020–2025 seasons (SLAR/SRA) unimported; 2027 not imported. 2020 launch was shortened by COVID.

## Discrepancies
- Dogos–Yacare on 5 June: supplied matrix 44–20, corrected to 48–20 (registry and independent match report); raw score retained.
- Dogos–Cobras played 23 Feb, Tarucas–Peñarol 26 Apr, Selknam–Peñarol 2 May instead of original 20 Feb, 27 Apr, 3 May. Scheduled dates retained. Tarucas–Pampas 22–43, Tarucas–Cobras 52–22, Dogos–Capibaras 29–24, Dogos–Peñarol 32–22 and Selknam–Cobras 45–14 retained with supporting sources; season-level secondary tables have inconsistent scores. Federation points-for/against table not used as score override. W/D/L checked independently; aggregate points differences may remain.
- Match-venue labels from completed season archives, with specific reports where available. Capibaras rotates Rosario/Santa Fe/Paraná; Peñarol–Capibaras at Charrúa (official match registry), Yacare–Tarucas in Corrientes (neutral), not Asunción. Selknam venue labels differ across season archives (CARR vs Saint George's); uncertain labels flagged. Team city for Yacare is Luque (Asunción metropolitan area).

## Regular season computed totals

| Team | P | W | D | L | PF | PA |
|---|---:|---:|---:|---:|---:|---:|---:|
| Capibaras XV | 14 | 9 | 0 | 5 | 434 | 318 |
| Cobras Brasil Rugby | 14 | 1 | 1 | 12 | 254 | 573 |
| Dogos XV | 14 | 12 | 0 | 2 | 483 | 333 |
| Pampas XV | 14 | 10 | 0 | 4 | 503 | 314 |
| Peñarol Rugby | 14 | 6 | 0 | 8 | 361 | 412 |
| Selknam | 14 | 7 | 0 | 7 | 389 | 423 |
| Tarucas | 14 | 9 | 0 | 5 | 459 | 365 |
| Yacaré XV | 14 | 1 | 1 | 12 | 296 | 441 |

Sources: https://en.wikipedia.org/wiki/2026_Super_Rugby_Americas_season, https://brasilrugby.com.br/super-rugby-americas/, https://www.americasrugbynews.com/competitions/2026-super-rugby-americas/, https://superrugbyamericas.com/equipos-3, https://uar.com.ar/fixture-confirmado-del-super-rugby-americas-2026/. Individual evidence embedded in records. Input structural tests executed before commit (56 pairings, 14 rounds, 59 unique IDs, W/D/L, registered identities, source URLs, grand final and pool isolation). Full Python/Node build not run in connector session; publication pending branch merge and workflow. No generated files edited.
