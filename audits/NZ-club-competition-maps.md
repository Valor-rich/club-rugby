# NZ club competition map rollout — 16 December 2026

Enabled the Auckland pilot shared Leaflet/OpenStreetMap renderer on the five other registered NZ club competition pages. Existing aliases, membership, seasons, rankings and match results are unchanged. Coordinates are representative current recorded grounds/clubrooms, not historical-season venue assertions. Existing coordinates were retained.

North Harbour union's published Google Maps link centres were imported as approximate points, not verified pitch pins. Other numerical sources include OSM/Mapcarta and named reserve references; the Karaka reference is the adjacent bowling club at the same sports complex. No unsourced settlement-centre guesses. Verified source URLs are recorded on changed rows; location_verified remains unchanged. Missing addresses filled where available and missing coordinates remain visible in the map UI.

| Competition | Mapped identities | Total | Distinct points | Unmapped identities |
|---|---:|---:|---:|---|
| cmrfu-mcnamara-cup | 23 | 26 | 13 | Waiuku, Maramarua, Te Kohanga |
| crfu-bascik-transport-cup | 8 | 12 | 8 | Lincoln University, Linwood Bulls, Sumner, University of Canterbury |
| orfu-speight-s-championship-shield | 6 | 9 | 6 | Green Island Grizzlies, Harbour Hawks, Kaikorai Demons |
| nhrfu-kennards-hire-premier-1 | 17 | 17 | 10 | None |
| wrfu-swindale-shield | 12 | 14 | 12 | Marist St Pats, Wellington |

Coordinates added to 51 rows; address-only additions to 6 rows. Validation: membership IDs resolved against metadata, unchanged nonlocation fields, coordinate range checks, shared renderer location grouping, all five templates use the Auckland map section/assets, JavaScript syntax compilation. Browser and deployment verification outstanding.

## User-supplied location completion — 16 December 2026

The user supplied exact coordinates and addresses for the 12 outstanding identities. Imported without rounding. Wellington renamed to Wellington FC Axemen, retaining `wellington_prem` and its existing profile slug. Harbour Hawks' previous Watson Park label was replaced by a representative Ravensbourne club-site label because the user-supplied point is at 144 Ravensbourne Road; Watson Park is retained as prior provenance, not asserted as the same ground. Sumner retains St Leonards Square, with the supplied pavilion location recorded in provenance. No independent verification claimed; previous approximate points remain approximate. Existing matches, membership IDs and ranking rules unchanged.

| Competition | Mapped | Total | Distinct points |
|---|---:|---:|---:|
| aru-gallaher-shield | 30 | 30 | 18 |
| cmrfu-mcnamara-cup | 26 | 26 | 16 |
| crfu-bascik-transport-cup | 12 | 12 | 12 |
| orfu-speight-s-championship-shield | 9 | 9 | 9 |
| nhrfu-kennards-hire-premier-1 | 17 | 17 | 10 |
| wrfu-swindale-shield | 14 | 14 | 14 |

Validation: exact user coordinate strings stored, all 12 target IDs resolved uniquely, only intended metadata fields changed, shared renderer reports zero unmapped members across six competitions.
