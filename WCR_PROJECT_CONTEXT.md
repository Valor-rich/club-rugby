# WCR — Project Context & Technical Source of Truth

> **Current as reviewed from GitHub `main`: 28 November 2026.**
> This file is the central working reference for ChatGPT project conversations and repository contributors. If it disagrees with older XV Nation chats, scripts, or install notes, inspect the latest committed GitHub code and use that instead.

## Project and brand
- **Current brand:** WCR — World Club Rugby, a global club rugby rankings, results, competition and club profile platform.
- **Previous brand:** XV Nation (obsolete for public-facing copy and new work).
- **Repository:** [Valor-rich/club-rugby](https://github.com/Valor-rich/club-rugby), default branch `main`.
- **Publication:** GitHub Pages, with `CNAME` set to `www.worldclubrugby.com`; Wix is not used.
- **Current crest:** `assets/wcr-shield.svg`, with compatible asset aliases documented in `WCR-BRANDING.md`.

## Live site architecture
- GitHub Pages serves static HTML, CSS, and JavaScript from the repository root.
- **Current WCR website pages:** `index.html` (homepage), `rankings.html`, `competitions.html`, `results.html`, `clubs.html`, `news.html`, `clubs/*.html` (club profiles), `leagues/*.html` (competition pages).
- Frontend shared loader: `assets/team-data.js`. It reads `data/teams.json`, `data/matches.json`, `teams_meta.csv`, `competitions_meta.csv`, and `team_competitions.csv`.
- Page logic: `assets/home.js`, `assets/rankings.js`, `assets/profile.js`, `assets/league.js`, `assets/clubs.js`, `assets/competitions.js`, `assets/results.js`. Styling: `assets/site.css`.
- For compatibility, the global JavaScript loader is still named `XVN`. This internal identifier does **not** indicate current XV Nation branding.
- `data/teams.json` is the live ranking dataset for the JavaScript site, and `data/matches.json` supplies the site match history. Updating only `global_rankings.csv` does not update the live rankings page.
- Several older static HTML competition pages coexist with the current JavaScript pages. Check which page implementation is in use before changing a template.

## Data ownership and identifiers
- **Club names and public-facing identity** are authoritative in `teams_meta.csv`, joined using stable `team_id`; see `README.md`.
- **Competition metadata:** `competitions_meta.csv`; **club membership by season:** `team_competitions.csv`.
- **Match facts:** `matches.xlsx` and the published `data/matches.json`. Results may be manually maintained; no current automated collection or scheduled publishing workflow is present in `.github/workflows/` as of this review.
- Do not rename team IDs to change a club name. Preserve historical fixtures' actual competition IDs.
- Keep club logo paths and WCR brand assets intact unless explicitly asked to change them.

## Ratings methodology — fixed WCR scale (Option 2)
**Important: the existing Elo engine determines ordering. The 0–100 WCR rating is a public-facing monotonic conversion only.**

```text
WCR rating = 100 / (1 + 10 ^ ((1500 - global_elo) / 400))
```

- 1500 Elo = 50.0 WCR; 1800 Elo ≈ 84.9 WCR; 2000 Elo ≈ 94.7 WCR.
- A rating of 100 is a **theoretical ceiling**, **not** automatically assigned to the number-one club.
- Public ratings are shown to **one decimal place**. Ranking positions and sorting retain full-precision underlying `global_rating` (Elo), so clubs do not move based on rounded display scores.
- Preserve `global_rating` and `league_rating` Elo data and `history[*].elo`; the new `wcr_rating` field is additional.
- In the browser, `assets/team-data.js` derives `wcr_rating` from `global_rating` on every load and exposes `XVN.wcrRating(elo)`. The published `data/teams.json` also has `wcr_rating` for direct consumers.
- In Python, `rugby_rankings.py` defines `elo_to_wcr()` and outputs `wcr_rating` columns in the global and league CSVs. League table WCR ratings use `league_rating`; global WCR ratings use `global_rating`. They must not be confused.
- **Underlying Python Elo constants (at this review):** `ELO_CENTER=1500`, `HGA=50`, `K_REGULAR=20`, `K_PLAYOFF=30`, `K_FINAL=35`, `MARGIN_CAP=1.8`, `SD_FLOOR=60`, `SIGMA_GLOBAL=150`; preseason blend enabled at `0.70`. The optional `league_strengths.csv` is supported but absent from the reviewed repository root; do not infer nonzero league strength offsets without inspecting current data.
- The 0–100 value is not a win-probability percentage; it is a fixed rating display scale.

## Operational caution: Python and GitHub Pages
- `rugby_rankings.py` is a **legacy generator as well as the Elo engine**. Running its full `run_pipeline()` in the website root rewrites `index.html`, `rankings.html`, and `leagues/*.html` with older generated layouts. **Do not run it directly in the production Pages checkout** without first isolating generation outputs and reconciling the modern website templates.
- Generated/exported CSVs and the published JSON are separate products; current repository code does **not** establish an automatic Python → `data/teams.json` publication process. Verify that publishing path before making automation changes.
- Never replace current GitHub data with old files provided in chat or previously downloaded ZIPs.

## Working preferences / safety rails
1. Inspect the current `main` branch and relevant files before every technical change.
2. Preserve Elo rules, rankings order, match history, IDs, metadata, website functionality, and existing assets unless explicitly instructed otherwise.
3. Test changes first; commit directly to GitHub when permissions allow, and report the exact commit and affected files.
4. For Python rankings edits, provide a link to the **full current `rugby_rankings.py`** and separately show the **specific updated section**.
5. Use WCR in new public-facing copy. Refer to old XV Nation naming only for migration/compatibility.
6. Prefer the current repository and project instructions to older conversations, pasted scripts, or historical assumptions.

## Related documentation
- [README.md](README.md) — historical team-metadata integration notes; verify details against current code.
- [WCR-BRANDING.md](WCR-BRANDING.md) — approved crest and assets.
- [CLUB-LOCATIONS.md](CLUB-LOCATIONS.md) and [CLUB-LOCATION-RESEARCH.md](CLUB-LOCATION-RESEARCH.md) — location research.
- [XV-NATION-COMPETITION-NAMING.md](XV-NATION-COMPETITION-NAMING.md) — **historical**, not the current naming authority.

## Changes made 28 November 2026
- Introduced WCR public ratings out of 100 while preserving underlying Elo and ranking positions.
- Applied display scale to the homepage, global rankings, club directory, club profiles, live competition pages and legacy static competition tables.
- Added `wcr_rating` to the published team dataset and rankings CSV exports.
- Created this shared reference for project continuity.

## Results import source precedence — 9 December 2026
- User-supplied Rugby Xplorer completed match scores take precedence over conflicting existing scores (including RugbyHawk). Update the existing match record in `matches.csv` in place; retain its stable match ID and do not create duplicates.
- The user will identify other sources and specify their conflict-handling rule. Do not assume a different source has overwrite authority; preserve existing results unless instructed otherwise.
- Continue excluding tour matches, sevens, women's fixtures and unconfirmed 0–0 placeholders. Preserve explicit forfeits and existing metadata unless a separate correction is requested.
- As of this update, `matches.csv` is the source for the automated WCR publisher; generated rankings and JSON are rebuilt by the Publish WCR data workflow. This supersedes older publication notes above.

### Independent verification — 9 December 2026
- For every submitted collegiate XVs result, seek independent official university/club athletics schedules or match reports and the relevant governing body's publications (CRAA or NCR). Check completed score, date, opposition, first-XV status, conference and playoff classification where available. Record evidence and unresolved discrepancies in the import audit.
- Rugby Xplorer remains the default submitted source. Incomplete or demonstrably erroneous entries do not replace independently substantiated completed results. If independent official sources agree on a different score, use that corroborated score and explain the exception. If evidence conflicts without decisive corroboration, retain Rugby Xplorer precedence and flag the conflict. Other source rules remain user-directed. Goff Rugby Report explicitly approved for Arizona–BYU, 11 February 2023 (18–38).
- Where official evidence is unavailable, disclose the gap rather than claiming independent confirmation. Hold malformed or ambiguous entries rather than guessing.

## Team identity and eligibility — 9 December 2026
- A single competitive first XV that participates in multiple competitions retains one stable team ID, one profile and one global ranking. Record each competition and historical membership separately.
- Distinct eligible senior first XV programs within the same institution or organisation have independent IDs, competition histories, Elo ratings, records and rankings, even when they share a crest, name, facilities or staff. Shared branding alone is never evidence of identity. Verify program identity using official schedules/rosters; overlapping dates with different opponents are a warning to investigate, not automatic proof of a duplicate.
- Reserve, development and lower-grade sides are excluded from premier global rankings unless explicitly eligible under WCR's division rules. Do not use branding or membership alone to infer eligibility; verify the competitive level. Do not change unrelated existing eligibility or rating rules without approval.
- Life University has two distinct eligible programs: `life_uni` (Life University Running Eagles (Varsity), University/CRAA D1A, Rugby East; national championship is additional) and `life_university_prem` (Life University Running Eagles (Men's Club), Traditional senior D1, American Rugby Premiership). Both have institution Life University and separate official website links and profiles. Life West is unrelated.
- The earlier merger is reversed. Restore all 16 ARP match records and 2024–2026 ARP memberships to the senior club ID, keeping the other 44 collegiate results under the varsity ID. Preserve fixture IDs, dates, scores, competition labels and flags. No Elo methodology change. The original senior profile slug is restored; profiles link to each other without merging histories. Both sides must remain independently ranked.
- Official program evidence: https://liferunningeagles.com/sports/mcrg/schedule and https://liferunningeagles.com/sports/mens-rugby/schedule ; separate rosters at https://liferunningeagles.com/sports/mcrg/roster and https://liferunningeagles.com/sports/mens-rugby/roster . On 17 October 2026 the senior side lost 19–26 to NYAC while the varsity side defeated Penn State 46–15. Identity correction only; any unrelated score discrepancies should be audited separately.

## Grand Valley State identity repair — 9 December 2026
- User renamed Grand Valley State University Men (dev) to Grand Valley State University Lakers and changed the ID to `grand_valley_state_uni`. The remaining former-ID references caused the publisher to fail (Ranked team missing metadata) and the shared site data loader to reject the generated dataset. Canonical ID is now `grand_valley_state_uni`, with confirmed Great Lakes D2 membership; no separate development entry is created. The two former-ID nonconference fixtures (Notre Dame 19–48 GVSU, Michigan State 31–26 GVSU) retain their scores, dates and IDs. Notre Dame's official schedule lists Grand Valley State University without a development label; NCR lists the men's programme in Great Lakes: https://rugby.nd.edu/schedule/2022-fall-15s-season/ and https://ncr.rugby/clubs/grand-valley-state-university-men/ . Exact squad selection for both nonconference matches remains unverified. Treat them as the renamed team per user direction unless contrary evidence is supplied.
- Pending former-ID membership removed; confirmed D2 membership retained. Old profile URL redirects to `clubs/grand-valley-state.html`; frontend alias handles old generated JSON during publishing. Corrected unrelated Iowa State links on GVSU metadata to the official GVSU men's rugby site. No rating formulas changed. Future name changes should use team_name only; ID changes require migration of all match and membership references.

## Competition lineage and public directory — 9 December 2026
- User wants historical predecessor competitions consolidated under current successors to avoid clutter. Preserve original match league labels, team IDs, season membership rows, division adjustments and Elo pools. Use explicit public presentation aliases only when lineage is established. Teams that moved elsewhere retain real later memberships.
- Mid-South (`craa-d1a-mid-south`) appears under Midwest D1A (`craa-d1a-midwest`) with historical source labels, seasons and matches; duplicate same-season memberships are collapsed in the public view. CRAA's 14 September 2023 announcement confirms Mid-South dissolved and Midwest formed after Life moved to Rugby East: https://craa.rugby/2023/09/14/midwest-rugby-conference-kicks-off-inaugural-competition-for-october-2023/ . This is archive grouping, not a claim that all former members transferred.
- Great Midwest D2 and D3 share one public competition page, preserving individual divisions. Old Mid-South and Great Midwest D3 pages redirect to consolidated pages and are noindex. PAC Rugby has no confirmed single successor; historical page remains available via California D1A and Rocky Mountain links and Results filtering, but is removed from the main directory and homepage cards. Cal identifies Arizona and UCLA as former PAC opponents: https://calbears.com/news/2024/9/26/cal-rugby-announces-2024-25-schedule . Pending collegiate affiliation is an internal placeholder, not a public competition card. Do not retire competitions solely because no recent results are recorded.


## New Zealand multi-division expansion — 10 December 2026
- Public names: Auckland Club Rugby, Counties Manukau Club Rugby, Canterbury Metro Club Rugby, Otago Club Rugby, North Harbour Club Rugby. Existing competition IDs, URLs, trophy descriptions, source match labels and association history are retained.
- The 53 existing NZ team records are marked `team_role=flagship` with their own ID in `parent_team_id`. Existing display names and IDs are unchanged. The flagship is the club's highest senior XV, regardless of current division. Example: Waitakere City's existing ID `waitakere_city_prem` remains the flagship even when D2 results are added. Do not manufacture memberships from examples; verify season/division from supplied results.
- A genuine additional side receives its own permanent ID, parent flagship ID, `team_role=additional` and display name such as Ponsonby D2 or Ponsonby D3. Reuse the verified parent's crest, ground and contact information where appropriate. Never merge match histories, ratings or profiles. Division changes are recorded in `team_competitions.csv`; preserve the ID even if a displayed additional-side suffix changes. For lower-grade NZ fixtures the publisher checks identity, parent and exact season/competition/division membership.
- Keep the master `matches.csv` as the authoritative results source; populate match ID, season, date, source competition, level, distinct home and away IDs, scores and flags. Do not import duplicate matches, fabricate teams or backfill unverified data. Historical trophy labels and all existing D1 match pools are untouched.
- `nz_divisions.py` routes future verified NZ D2/D3 results into separate regional/division rating pools in memory, retaining source match labels. New pools follow the existing default LSI of 0 until calibrated; the publisher's existing D2 -200 and D3 -300 global Elo adjustments and championship bonuses remain unchanged. A team with appearances across these pools is represented by its latest played pool when available (also in reconstructed historical ranks); the existing Elo engine does not transfer ratings between pools. No change to non-NZ pools.
- The existing publisher generates separate rankings and profile pages for each verified team with matches and eligible membership. No new teams, results or historical memberships have been inserted at this preparation stage. Lower-grade teams are explicitly approved for NZ in this expansion, superseding earlier general exclusion of reserve teams only for the requested NZ D2/D3 scope.


## Oceania lower-division eligibility — 10 December 2026
- User explicitly approves both New Zealand and Australian senior men's D2 and D3 sides for global rankings, including additional club sides. This supersedes the NZ-only scope of the preceding rule. Use independent permanent IDs and parent flagship references; the flagship name remains unsuffixed. Preserve existing D1 pools, D2 -200 and D3 -300 adjustments, championship bonuses and the default new-pool LSI of zero. Australian regional pools are supported for ACT, Queensland and Sydney, with source aliases retained. A verified result and seasonal membership are required; do not invent scores or rank teams without results. Existing Australian flagship records now carry identity fields. No Australian lower-division fixtures have been supplied yet.


## Professional expansion — 11 December 2026
- Approved two-level site architecture: WCR Pro and WCR Club/Collegiate; no provincial section. Home has independent Top 25 tables. Existing rankings.html remains the Club/Collegiate ranking URL. Clubs, Results and Competitions are gateways; original live views now live at club-directory.html, club-results.html and club-competitions.html, using the same loader and data. Stadiums and About are shared. Professional pages use data/pro.json, a separate pre-launch feed with seven planned competitions and no fabricated teams, matches or ranks. No change to the existing club Elo/publisher or master matches.csv. Before importing professional data, establish source precedence, stable IDs, season rules, cross-competition calibration and an independent tested professional rating engine; only publish calibrated rankings supported by verified completed results. Professional data schema is validated by assets/pro-data.js.
- Stadiums groups named metadata venues by venue/city/country, including shared grounds; missing names are counted. data/venue_photos.json is a photo registry (key = lowercased trimmed venue|city|country; image, credit, license and source_url required). Empty registry means illustrated placeholders, never fake photographs. Verify rights and venue identity before adding images. Founder About copy is the approved concept, with no invented personal biography.


## First professional results import — 11 December 2026
# Super Rugby 2021–2026 import

User-submitted fixtures, not a blanket assertion of independent match-by-match verification. Official archive: https://super.rugby/superrugby/fixtures/archives/. The 2026 championship result Hurricanes 60–5 Chiefs is corroborated by official match report; archive pages were identified but full independent score-by-score retrieval was unavailable. No source precedence changes inferred. Source venue strings retained (some reflect later sponsorship names). The 2021 label Final is interpreted as completion, except actual championship finals on May 8 (Aotearoa/AU) and June 19 (Trans-Tasman); May 1 Brumbies–Force is an AU playoff. No inferred neutral/home-advantage flags; review hub games and alternate grounds before rating. 2025/26 Quarter Final labels retained, treated as playoffs. Historical Rebels identity retained, not ranked. Home venue metadata inferred from repeated designated-home matches; verify current primary grounds before asserting them. No professional ranks calculated or published. No club data changed.

Counts by season: {"2021":69,"2022":91,"2023":91,"2024":91,"2025":83,"2026":83}. Competition counts: {"super-rugby-pacific":439,"super-rugby-au":22,"super-rugby-aotearoa":21,"super-rugby-trans-tasman":26}. 508 unique submitted records. Tests: parse counts, known team IDs, duplicate keys, grand-final count, 2021 competition counts, schema validation, zero published ranks, frontend JavaScript syntax.


# Top 14 import — 11 December 2026

Source: six user-submitted RugbyPass Fixtures & Results extracts, https://www.rugbypass.com/top-14/fixtures-results/. Parsed all completed FT score blocks. {"2021/22":187,"2022/23":187,"2023/24":187,"2024/25":187,"2025/26":187,"2026/27":77}; 1,012 matches, 18 unique French teams, 14 recorded in the 2026/27 season. All five completed seasons have 26 rounds of seven matches and five title playoffs; promotion/relegation access matches not supplied and not inferred. 2026/27 through round 11. Dates are source-displayed dates, likely NZ-local for at least some fixtures; date_utc retained for existing UI compatibility, with date_source and date_basis marking UTC reconciliation pending. No blanket individual verification claim. Preserve venue strings; team home grounds are inferred from repeated home listings, not independently confirmed; Racing 92 primary venue intentionally blank because multiple venues occur. Historical clubs remain in directory (not necessarily defunct). The ambiguous Final source label is not used alone for weighting: last of five title playoffs is grand final, first two barrages, next two semifinals; semifinal and final venues marked neutral. 110 future schedule entries (105 known pairings and five TBD playoffs) stored separately, never passed to the completed-match validator or ratings. Source kickoff displays have no verified timezone. No ranks published and no club/collegiate data changed.

Tests: strict FT block parse, source coverage, 14 teams per season, seven matches per completed round, unique ordered home-away regular pairings, unique match IDs, schema validation, original 508 Super Rugby records preserved, zero professional ranks, JS syntax. Individual score and date verification, logos, venue photos and independent Elo model remain outstanding.


# Champions Cup import — 11 December 2026

Source: six user-supplied RugbyPass season extracts (2021/22–2026/27), https://www.rugbypass.com/european-champions-cup/fixtures-results/. {"2021/22":{"submitted":71,"played":60,"administrative":11},"2022/23":{"submitted":63,"played":63,"administrative":0},"2023/24":{"submitted":63,"played":63,"administrative":0},"2024/25":{"submitted":63,"played":63,"administrative":0},"2025/26":{"submitted":63,"played":63,"administrative":0},"2026/27":{"submitted":12,"played":12,"administrative":0}}. 335 FT entries, 324 played matches in data/pro.json, 11 administrative outcomes separately in data/pro-champions-cup-administrative.json; 51 future schedule entries in data/pro-champions-cup-fixtures.json (36 confirmed team pairings, 15 TBD knockout slots). Administrative results never enter played match pool. Two source 0–0 results (Bristol–Scarlets and Montpellier–Leinster) were awarded 28–0; retain original score and official score separately. Five other 0–0 entries and four 28–0/0–28 entries are unplayed. Sources: https://www.epcrugby.com/european-professional-club-rugby/content/epcr-update-round-2-postponed-matches ; https://www.skysports.com/rugby-union/news/12512968/heineken-champions-cup-round-3-where-do-things-stand-ahead-of-the-weekend-s-fixtures ; https://www.epcrugby.com/european-professional-club-rugby/content/round-4-cancellation-of-racing-92-v-northampton-saints ; https://www.epcrugby.com/european-professional-club-rugby/content/round-4-cancellation-of-leicester-tigers-v-union-bordeaux-begles ; https://www.cardiffrugby.wales/news/match_report/toulouse-0-cardiff-rugby-28/ . 2021/22 rounds 5/6 are two-legged round of 16. Two drawn knockout scores preserved, advancing team and decider recorded from EPCR reports; policy for rating these draws pending. Source date retained, not confirmed UTC. Finals designated venues, actual home/neutral flags not inferred. New teams use domestic competition IDs (PREM or URC), French IDs reused. Cross-league matches by domestic competition: {"prem-rugby / top-14":100,"top-14 / united-rugby-championship":101,"prem-rugby / united-rugby-championship":100,"united-rugby-championship / united-rugby-championship":7,"top-14 / top-14":10,"prem-rugby / prem-rugby":6}. Domestic results still pending; no global rankings published. New team venue metadata provisional; Leinster primary venue unresolved. Historical Wasps/London Irish retained. Future fixtures and administrative results not yet exposed in site UI. Tests: all season and round counts, unique teams per pool round, 335 unique submitted IDs, existing 1,520 rows unchanged, professional schema, zero ranks.


# URC results import — 11 December 2026

Source: five user-submitted RugbyPass Fixtures & Results extracts, https://www.rugbypass.com/united-rugby-championship/fixtures-results/. Season counts {"2021/22":151,"2022/23":151,"2023/24":151,"2025/26":151,"2026/27":48}. 652 completed matches, 16 unique URC teams, 14 existing identities reused; Zebre and Dragons RFC added. 2024/25 is missing from the submission: no results inferred or substituted. All four supplied finished seasons have 144 regular matches and seven title playoffs; 2026/27 rounds 1–6 complete. 103 future fixture entries stored separately (96 named pairings and seven TBD playoff slots). No scores or ranks manufactured. Dates preserved as source displayed, not verified UTC. Ground names preserved as provided; new venue metadata provisional; existing team metadata unchanged even where home venues differ (e.g. Ospreys). Finals weighted as finals only in future model; no neutral-ground assumption for URC playoffs. No 0–0 entries detected, individual administrative/score verification still pending. No other professional or Club/Collegiate matches altered. Global pro rankings remain pre-launch. Tests: input continuity, score blocks, season/round counts, all 16 teams per round, 18 regular matches per team per completed season, regular home-away pair uniqueness, playoff counts, future round coverage, 652 unique IDs, exact previous match preservation, existing pro schema and zero published ranks.


# PREM Rugby import — 11 December 2026

Nine distinct user-submitted RugbyPass seasons (2018/19–2026/27); duplicate 2020/21 ignored. https://www.rugbypass.com/premiership-rugby/fixtures-results/. Counts {"2026/27":{"played":30,"unplayed":0,"scheduled":63},"2025/26":{"played":93,"unplayed":0,"scheduled":0},"2024/25":{"played":93,"unplayed":0,"scheduled":0},"2023/24":{"played":93,"unplayed":0,"scheduled":0},"2022/23":{"played":113,"unplayed":0,"scheduled":0},"2021/22":{"played":156,"unplayed":3,"scheduled":0},"2020/21":{"played":125,"unplayed":10,"scheduled":0},"2019/20":{"played":133,"unplayed":2,"scheduled":0},"2018/19":{"played":135,"unplayed":0,"scheduled":0}}. 971 played, 15 unplayed (six blank FT, six explicit cancellations, three administrative scores), 63 future slots (60 named, three TBD). 13 English teams; 11 reused, Newcastle and Worcester added (historical PREM). 2019/20 Gloucester–Northampton and Sale–Worcester awarded 20–0 scores not played: https://www.rte.ie/sport/rugby/2020/1003/1169181-sale-sharks-covid-19-outbreak-sparks-fixture-concerns/ ; https://www.rugbypass.com/news/sale-versus-worceser-has-been-called-off-premiership/ . Bristol–London Irish 2020/21 0–0 cancelled: https://www.independent.co.uk/sport/premiership-rugby-bristol-london-irish-irish-london-b1864614.html . 2022/23 expunged Wasps/Worcester fixtures absent, not reconstructed; rating eligibility of those actually played matches pending. https://www.premrugby.com/about/history ; https://www.skysports.com/rugby-union/news/12889836/premiership-rugby-a-look-back-at-a-disastrously-tumultuous-campaign-as-worcester-warriors-wasps-suffered-london-irish-next . Historical Final labels mean full-time except title decider, two semifinals and one championship final per completed season. Venue labels and displayed dates retained; UTC, individual score verification and primary grounds pending. Tests passed: counts, directed home/away regular-season pairings (including unplayed), playoff counts, current fixtures and round coverage, unique IDs, exact prior match preservation, existing schema and zero published ranks. Earlier history imported without deciding rating calibration start date. URC 2024/25 still missing. No changes to Club/Collegiate; future and unplayed records not exposed in UI.
