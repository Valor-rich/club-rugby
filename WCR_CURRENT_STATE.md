# WCR — Current State and New-Chat Handover

**Reviewed:** 27 December 2026 (New Zealand)<br>
**Verified repository baseline:** [f19cb2fb68d0ba6b21d73902911d0ed1596bb1ad](https://github.com/Valor-rich/club-rugby/commit/f19cb2fb68d0ba6b21d73902911d0ed1596bb1ad)

This is the short, living entry point for new WCR work sessions. It supersedes outdated architecture descriptions in older chats, uploads and historical documentation. The latest committed code and data on `main` take precedence over this snapshot. Inspect them before making changes; do not treat snapshot counts as permanently current.

## 1. Project identity and operating rules

- WCR = World Club Rugby, a global rugby XVs ranking, results, competition and team-profile platform covering club, collegiate and professional rugby. XV Nation is obsolete as public branding; legacy internal names such as `XVN` remain for compatibility.
- Repository: [Valor-rich/club-rugby](https://github.com/Valor-rich/club-rugby), branch `main`. Site: [worldclubrugby.com](https://www.worldclubrugby.com), hosted on GitHub Pages, not Wix. Verify deployment separately from repository changes.
- GitHub is the single source of truth. Inspect relevant live files first; preserve existing functionality, IDs, ranking rules, assets and data unless explicitly instructed otherwise. Test, commit directly when permitted, and report actual commit and workflow status. Never claim a deployment or import succeeded without evidence.
- Keep old project documents and audit records as provenance, not current implementation instructions.

## 2. Current architecture (implemented and tested)

```text
Canonical season JSON + metadata CSV + archive context
        -> generated SQLite (wcr_season_store.py)
        -> existing Python ranking engine (publish_wcr.py)
        -> summary, historical rankings, browser feeds, compatibility master
        -> static GitHub Pages website
```

| Path | Role |
|---|---|
| `data/matches/<competition_id>/<season>.json` | Authoritative match facts, one JSON array per season/competition, full records |
| `data/match-context.json` | Professional catalog, archive coverage, season evidence, fixture and administrative batch metadata |
| `data/match-order.json` | Preserves original input order for exact ranking reproducibility; do not reorder or append new IDs |
| `teams_meta.csv`, `competitions_meta.csv` | Authoritative team and competition metadata |
| `team_competitions.csv` | Club and Collegiate memberships, validated against each team’s category |
| `league_strengths.csv` | Competition strength offsets; inspect actual values before changes |
| `data/wcr.sqlite` | Disposable relational database, rebuilt from sources; ignored by Git |
| `wcr_season_store.py` | Validation, SQLite build, lossless exports, browser feed generation and parity checks |
| `rugby_rankings.py`, `nz_divisions.py`, `wcr_store.py`, `publish_wcr.py` | Current rating calculations, eligibility and publication |
| `data/matches.json` | Generated columnar compatibility master; NEVER edit directly |
| `data/browser-matches/{club,collegiate,professional}.json` | Generated browser feeds; revision/count checked against summary, fallback to master |
| `data/summary.json`, `data/ranking-history.json` | Generated team, rankings, coverage and history snapshots |
| `global_rankings.csv`, `league_team_ratings.csv` | Generated reports with a rugby_category column and category-specific positions |
| `assets/match-store.js`, `assets/team-data.js`, `assets/pro-data.js` | Shared cached browser loader and compatibility adapters |
| `.github/workflows/publish-wcr.yml` | Automatic publication on relevant pushes to main; manual dispatch also supported |

SQLite contains match, team, alias, competition, family, season, venue, source, association, membership, Elo-history and snapshot tables, plus a grand-final winners view. Original row payloads are retained losslessly. Venue labels are not a fully reconciled global venue registry. SQLite is not a separately editable source or a database server. The website stays static; summary-only pages do not request match results.

## 3. Rating methodology (independent ladders with championship prestige, 27 December 2026)

- One persistent rating per stable team ID across all eligible competitions, including domestic, cups, playoffs and national championships. Pro, Club and Collegiate have independent replays, rankings and calendar-year positions. No combined leaderboard. The `rugby_category` of the team and competition must agree for an eligible match. Keep separate XV identities.
- Process all results in calendar-date order, tie-break by match ID when kickoff time is unavailable. No competition resets, season resets, best-pool selection, z-score normalisation or recurring division/LSI offsets.
- Elo centre 1500, HGA 50 (neutral 0), base K regular 20/playoff 30/final 35, margin multiplier capped at 1.8. Category K multipliers: professional 1.0, club 1.25, collegiate 1.5; cross-ladder matches must be rating-ineligible. Existing stage policies and zero draw exchange retained.
- Competition strength is a one-time starting Elo adjustment, never a match-exchange multiplier. Winner-only grand-final bonuses increased by 50% from the previous 40/30/20/10 schedule: +60 D1/D1A (including professional), +45 D1AA, +30 D2, +15 D2/D3/D3; developmental/unknown grades zero. Championship prestige now multiplies the division-based winner-only bonus: domestic 1.0x, four USA Super Regionals 1.25x, USA Club Nationals / CRAA and NCR national titles / historical Varsity Cup 1.5x, EPCR Challenge Cup 1.5x, Champions Cup 2.0x. Source competition IDs (not public family labels) control the bonus; secondary CRAA Challenger and NCR Scholars cups retain 1.0x. Only eligible, decisive title finals qualify. 36 USA Super Regional D1–D3 title deciders are now marked as finals, supported by bracket progression and later Nationals appearances; other regional games remain playoffs. See [prestige audit](audits/WCR-championship-prestige-2026-12-27.md).
- At the first eligible match following a gap of over 90 days, regress toward the team's calibrated initial Elo (not global 1500), smoothly reaching full retention of 95% professional, 80% club, 70% collegiate at 180 days (5%, 20%, 30% regression toward seed, respectively). Cap at one adjustment per gap, since historical gaps can reflect missing results. No adjustment merely for a new season, competition or calendar year; no off-field rating changes before return. Formula: adjusted Elo = seed + (prior Elo - seed) * retention ** min(1, max(0, (gap_days-90)/90)). This is not re-seeding; promoted teams retain their balance but their original anchor may be stale. Provisional parameters prioritise titles and seasonal turnover; full available historical replay and 2022–2026 prediction comparison are documented in the v2 audit; the new settings slightly worsen observed prediction error.
- Each match history point retains before_elo (prior published balance), pre_match_elo (after inactivity adjustment), offseason_delta, match_delta, championship_bonus, championship_prestige, gap_days, category and effective_k. Latest chart and leaderboard still match. Full historical replay uses the new rules; no parallel ratings. See [recency v2 methodology audit](audits/WCR-recency-methodology-v2.md) and the [prior recency methodology audit](audits/WCR-recency-methodology.md).
- Primary league seed = 1500 + division adjustment + initial league strength. Professional primary tiers: Top 14, PREM, URC and Super Rugby +300 (1800); Japan League One +150 (1650); MLR and SRA +0 (1500). Club former LSI 30/15 groups now +100/+50; RugbySA, RugbyWA and Rugby Victoria's Dewar Shield are Tier 3 (+0 across all grade codes under their existing canonical competition IDs); other clubs and collegiate conferences +0 by default; Rugby-Bundesliga is a Tier 3 D1 competition with a provisional competition-specific -300 seed adjustment (1200) at the user's direction to address inflated ratings in its isolated historical network. Existing division adjustments D1/D1A 0, D1AA -100, D2 -200, D2/D3 -250, D3 -300, developmental/D4 -400 remain; known per-side divisions and same-season membership take precedence over mixed labels (unresolved D1/D2 -100, D1/D3 -150, D2/D4 -300, D3/D4 -350).
- Champions Cup, Challenge Cup, national championships, Super Regionals, Varsity Cup and other qualifying events are not baseline leagues. For first cup/non-conference appearances resolve same-season primary membership or primary match; if unavailable use earliest recorded primary match, professional metadata fallback or division-only seed, with provisional provenance. No qualification, promotion, relegation or season reset; inactivity adjustment is independent of season labels. Historical family aliases retain the primary league's strength. Disconnected networks and missing historic primary affiliations remain provisional. See [calibration audit](audits/WCR-league-strength-calibration.md).
- Public WCR rating = 100 / (1 + 10 ** ((1500 - Elo) / 400)); one continuous 0–100 graph, latest point matches the leaderboard. Calendar-year rank snapshots use the same replay, not independent recalculations. Legacy CSV league_rating/global_rating columns now contain the same balance; mean/SD/z are diagnostics only. LSI column denotes initial primary league Elo offset; division_adjustment is initial division seed. Initial seed provenance is recorded in the first history point and compatibility global CSV.
- Preserve source eligibility, stable IDs, membership-based public ranking eligibility and professional historical-status exclusion. Missing membership does not erase match history: team remains rated but unranked until confirmed. No invented affiliations. Scores, eligibility and identities remain unchanged; the documented regional title-stage corrections are the only match-record edits in this change.

## 4. Import contract

1. Inspect the relevant season, source labels, metadata, aliases, existing match IDs and current coverage before writing. Add or edit only the correct canonical season files and relevant metadata/context.
2. Preserve stable IDs, original source identities, explicit nulls, score/date evidence, competition associations, and rating eligibility. Avoid duplicate fixtures and self-matches. A first XV competing in multiple competitions keeps one identity; additional teams have distinct IDs. Preserve legacy `queanbeyan_Prem` spelling in original payloads; relational alias resolves to `queanbeyan_prem`.
3. Preserve original season values/types (e.g. `1997/98` inside a `1997-98.json` file). New IDs append deterministically by file path/record order; retain legacy order list. Do not rewrite generated files manually or use retired master-writing scripts.
4. Professional eligible results require source URL. Capture actual attendance as a nonnegative integer with provenance when available; never substitute capacity or an estimate. Preserve local source dates and UTC uncertainty; do not silently assert converted times.
5. Historical source precedence: Rugby Xplorer completed scores normally override conflicting existing scores as documented in [archived source-precedence decisions](audits/WCR_PROJECT_HISTORY.md). Independently verify collegiate XVs against official team/governing-body reports when possible; corroborated corrections and unresolved conflicts must be documented. Other source precedence is user-directed. Exclude tour, sevens, women's fixtures and unconfirmed 0–0 placeholders under the established import policy. Flag uncertain evidence rather than inventing details.
6. Check season completeness, team appearances, unique fixtures, scores, sources, and finals where appropriate; an imported season is not necessarily a complete or independently verified season. Update catalog coverage honestly.

### Standing identity and presentation decisions

- User-approved Super Rugby identity: historical Free State Cheetahs results use `pro_cheetahs` (Cheetahs). The 11 Super 12 matches from 1997 retain original match IDs, scores, venue and source names; separate `pro_free_state_cheetahs` metadata is retired. Keep existing historical status and `assets/logos/Cheetahs.png` pathway. This applies to WCR's team identity, not an assertion that all provincial or franchise programmes are legally identical.

- User-approved Welsh professional lineage: pre-2003 Cardiff RFC results use `pro_cardiff_rugby`; pre-2003 Llanelli RFC / Llanelli Scarlets results use `pro_scarlets`. Preserve historical source labels and stable match IDs. Newport, Swansea, Bridgend and other constituent clubs remain separate from multi-club regions; later domestic Cardiff RFC and Llanelli RFC remain distinct from professional regional histories.

- Distinct eligible senior first XV programmes at one institution retain independent IDs and ratings (including Life University's varsity `life_uni` and senior club `life_university_prem`). Grand Valley State's canonical ID is `grand_valley_state_uni`; do not recreate the old development ID.
- NZ and Australian senior men's D2/D3 sides are explicitly approved for the relevant ranking pools. A flagship keeps its ID and unsuffixed name even when changing division. Additional sides require their own permanent IDs, verified parent flagship, and season/division membership; do not merge histories. Other reserve/development eligibility follows existing approved policies.
- Established public competition lineage aliases consolidate predecessor pages without changing historical results, memberships or rating pools. Pending collegiate affiliations are internal placeholders. See current `assets/team-data.js` for the actual mappings.
- Stadium photo entries require verified venue identity, source URL, credit and licence; missing photos use placeholders. Do not invent photographs, locations or personal biography. Preserve the WCR Pro, Club and Collegiate ladders and the common profile layout.

## 5. Build, test and publish

From the repository root using Python 3.11 and Node 22 (publisher pins pandas 2.2.3, numpy 1.26.4, Pillow 11.3.0):

```sh
python scripts/test-season-store.py
python -m unittest test_championship_bonus
python publish_wcr.py
python wcr_season_store.py verify
node scripts/test-unified-data.cjs
```

The workflow also optimises logos and maintains site metadata. `scripts/seo.cjs` generates unique static team/competition summaries, titles, descriptions, JSON-LD breadcrumbs and crawlable directory links using `data/summary.json`. Professional profiles use stable `pro-team-<team_id>.html` and `pro-league-<family_id>.html` URLs; legacy query routes remain functional and redirect when generated routes are present. Additional-team legacy pages redirect to the parent club with the team selected; archived/internal league pages are noindex. `maintain_site.py` excludes noindex and refresh redirects from the sitemap, and `node scripts/seo.cjs --verify` checks generation consistency and sitemap canonicals/exclusions before publication. Commit canonical changes; the publisher commits generated outputs after tests, requests a Pages rebuild if generated changes were pushed. For local match-only SQL inspection use `python wcr_season_store.py build`; full publication includes ranking histories. Do not run legacy migration/activation commands on the already migrated repository. The historical one-off migration workflow and retired import scripts are not routine import tools. GitHub Actions' default token cannot update workflow files; use authorised direct repository changes for workflows. Avoid giant connector uploads: small season updates are preferred.

## 6. Verified baseline and completed work

Verified local replay of the baseline above with the three-ladder changes. Read the latest published `data/summary.json` for current counts.

| Category | Rating-eligible matches | Published team entries | Ranked teams |
|---|---:|---:|---:|
| Club | 9,736 | 686 | 553 |
| Collegiate | 3,708 | 383 | 345 |
| Professional | 17,686 | 167 | 79 |
| Total | 31,130 | 1,236 | 977 |

Total records: **33,486**, including 2,356 non-eligible records; 1,355 team metadata entries; 592 competition-season JSON files. Ranked counts are separate category counts, not a cross-category ranking.

- Super 14 archive completed for 2006–2010: 470 eligible matches, all five seasons, 91 unique regular-season pairings and three finals per season. See [canonical season archive](data/matches/super-rugby-14); individual historical verification remains pending.
- Super 12 archive completed through 2005 after the baseline; see [canonical season archive](data/matches/super-rugby-12) and [coverage catalog](data/match-context.json). Publication is validated separately by workflow.
- 1998 Super 12: 69 results (66 regular, 2 semifinals, 1 final) committed; [import run](https://github.com/Valor-rich/club-rugby/actions/runs/49034180242) successful.
- Season JSON/SQLite migration: [cutover commit](https://github.com/Valor-rich/club-rugby/commit/e477d8a9be5745c39391432b39e2edef581b6f7f), [successful migration run](https://github.com/Valor-rich/club-rugby/actions/runs/49035619503). Exact match, ranking, history and coverage parity passed.
- Category browser feeds: [successful publication run](https://github.com/Valor-rich/club-rugby/actions/runs/49036210425). Master, history and ranking CSV blob SHAs unchanged from cutover; raw JSON sizes approximately 1.42 MB club/collegiate and 2.53 MB professional versus 4.18 MB master. Not measured page-loading times. Live Pages deployment was not independently verified.

- Champions Cup historical archive: 1995/96–2025/26 supplied championship schedules complete (31 seasons, 2,160 fixtures, 2,120 ranking-eligible matches). Unscored walkovers and cancellations excluded from ratings; see [season files](data/matches/champions-cup) and catalog. Separate qualification playoffs and other seasons require coverage review.

- Professional competition profiles reuse club competition hero, facts, map, participating-club table and history styling; season filtering uses summary coverage and current rankings. Multi-region competitions show a geography note rather than a misleading city map. Existing professional links and season archives retained.

- PREM 1996/97 Courage League: 132 regular-season results and four promotion/relegation playoff matches imported. All win/draw/loss counts agree with supplied table; Bath points for total 863 from individual scores versus 836 in supplied standings; individual scores retained. Wasps won on standings; no grand final invented.

- Professional home-ground coordinate audit: 151 of 151 professional teams have sourced representative stadium coordinates; all national unions populated. Historical teams IBM Big Blue, NTT East, World Fighting Bull and Osaka Prefectural Police use documented match venues rather than confirmed dedicated home grounds. Miami Sharks and Osaka use approximate sports-complex reference points. Professional competition and team-directory pages use Leaflet/OpenStreetMap with season/search filters, shared-ground popups, missing-coordinate notices and Google Maps links; historical season-specific venue changes are not inferred.

- PREM 1987/88–1995/96 Courage League: 700 played results and two cancellations across nine complete supplied schedules; six historical team identities added. League champions recorded in coverage; no grand finals inferred. See [validation audit](audits/PREM-1987-1996-import.md). Individual historical verification remains pending; source standings discrepancies retained in audit.

- Wellington Club Rugby (WRFU Swindale Shield, Jubilee and Hardham cups): 2025 and 2026 supplied premier men's schedules, 14 flagship clubs, 214 played and six cancelled fixtures. Complete 91-match first rounds in each season; trophy labels retained in same rating pool. See [import audit](audits/WRFU-premier-2025-2026-import.md). Provisional LSI +30, club logos and coordinates not yet verified.

- Wellington 2024: 110 played matches added, all 91 Swindale Shield, nine Jubilee Cup and ten Hardham Cup; all first-round standings reconciled (5,496 points vs 5,506 in summary article). See [2024 audit](audits/WRFU-premier-2024-import.md). Same 14 club identities and D1 pool; no LSI change.

- Wellington: 2020–2023 historical premier coverage added (2020: 100 scored matches including placement playoffs; 2021–2023: 110 scored matches each). 2020 Wellington–Avalon wooden-spoon playoff awarded to Wellington by default without verified score, not rating eligible and documented in audit. Existing 14 identities and D1 pool retained. See [historical import audit](audits/WRFU-premier-2020-2023-import.md).

- French professional top-flight lineage: French First Division and Top 16 share the Top 14 public competition and Elo pool; original match and competition IDs, season provenance, historical labels and incomplete coverage are retained. See [lineage audit](audits/TOP-14-lineage.md).

- US collegiate historical import: supplied D1A 2018/19, 2019/20 and 2021/22 schedules mapped to existing calendar-year rating seasons, original academic season retained. 579 newly eligible results, 37 noneligible fixtures; 23 existing matches preserved, four source duplicates excluded. Historical Red River D1A registered. See [audit](audits/US-D1A-2018-2022-import.md).

- US D1A historical extension: supplied 2013/14–2017/18, 616 new scored results and 22 non-rating fixtures. 2013/14 playoff-only; 2016/17 dated fixtures and reconstructed playoff bracket only (undated East and Red River matrices preserved as source evidence). See [audit](audits/US-D1A-2013-2018-import.md).

- US National Collegiate Rugby Championship historical lineage (1980–2013): 165 tournament records, 81 rating eligible, 84 incomplete/disputed evidence retained without Elo. All 34 finals recorded. Source academic seasons preserved; original National Collegiate Rugby Championship mapped to existing CRAA D1A national championship ID, not NCR's separate modern championship. See [audit](audits/US-national-collegiate-1980-2013-import.md).

- California 2010/11–2012/13 official schedules imported: 67 new XVs records, including 8 development fixtures excluded from flagship Elo; 2011 national final already present. January abbreviated XVs retained, June sevens excluded. Varsity Cup separate historical competition. See [audit](audits/CAL-2011-2013-import.md).

- USA senior men's club XVs: 6973 canonical records (6177 Elo-eligible), 516 new team entries, 19 new competitions and 2216 season memberships from the Rugby Xplorer-derived 2022/23–2026/27 archive. Sixteen geographic unions, four Super Regionals, Nationals and inter-union D1 pathways registered; existing WCR IDs and rating formula retained. 2026/27 partial; source identity inferences, excluded ambiguous results, fixture conflicts and event-rating policy documented in [import audit](audits/USA-club-rugby-2022-2027-import.json). Publication requires workflow verification.

- California 2013/14 and 2014/15: 40 supplied XVs results added; 34 eligible, six provisional development selections held from Elo. Varsity Cup separate; 2015 on-field BYU win retained with championship bonus withheld pending title dispute verification. See [audit](audits/CAL-2014-2015-import.md).

- California 2015/16–2016/17: 36 new XVs records, 27 rating eligible; six duplicates and five sevens excluded; unscored Oregon State forfeit retained. See [audit](audits/CAL-2016-2017-import.md).

- California 2017/18–2019/20 supplied XVs schedules: 26 new records; six 2019 sevens omitted; duplicate national postseason and conference results preserved. See [audit](audits/CAL-2018-2020-import.md).

- Club founding metadata: optional `founded_date` (year/month/day precision), `founded_source`, `founded_note` in `teams_meta.csv`, propagated to professional and club/collegiate profiles. Initial source-backed research, with unresolved dates left blank and parent dates labelled separately. See [founding audit](audits/club-founding-dates.md). Further historical research required.

## 7. Outstanding work / known limitations

- Continue historical coverage according to user priorities. Super 12 canonical archive is now complete for 1996–2005: 10 seasons, 690 eligible matches, 66 unique regular-season pairings and three finals per season; individual historical verification remains pending. See the live season files and catalog; the earlier baseline counts above are historical. Super 15 2011–2015 complete supplied seasons: 624 played championship matches, one cancelled fixture and two promotion/relegation matches. 2016 also imported; later historical gaps remain.
- PREM historical omissions and separate early Championship playoffs; Top 14 2019/20 truncated; current seasons partial; Japan historical evidence and promotion/relegation scope vary. Major League Rugby 2018–2026 archives imported, individual match/venue verification provisional. Consult catalog and season files rather than assume completeness.
- Individual historical score, venue and date/UTC checks remain incomplete; historical team predecessor mappings and professional rating offsets remain provisional. Attendance missing where no verified counts supplied.
- Confirm live Pages deployment and exercise actual browser pages when access allows; automated data/loader tests are not a full browser end-to-end audit.
- Further competition/season-specific browser pagination or feed partitioning is optional future work, not needed for the current architecture. Keep compatibility master until all consumers are deliberately migrated. Do not remove it merely because SQLite exists.

## 8. Maintain this handover

Update this file in the same change set, or a follow-up documentation commit, after major imports, methodology changes, architecture changes or publication milestones. Refresh reviewed date, verified baseline, counts, open items and links using actual repository state. Keep it concise and link detailed audits rather than reproducing all past chats. Do not overwrite historical evidence. A documentation-only edit does not require a ranking rebuild.

**New-chat starter:** Read `WCR_CURRENT_STATE.md` from the current GitHub main branch, inspect relevant current code/data, and continue the requested WCR task. Treat GitHub as the single source of truth.

Further references: [Season storage contract](WCR-SEASON-STORAGE.md) · [Archived project history and user decisions](audits/WCR_PROJECT_HISTORY.md) · [Historical unified migration](WCR-UNIFIED-MIGRATION.md) · [Branding](WCR-BRANDING.md) · [Audits](audits/).


### Club editorial stories

Club profiles now show a compact editorial story below the crest. `teams_meta.csv` supports optional `story_title`, `story_text`, and `story_sources`; professional and collegiate/club loaders expose these fields. Curated stories supersede the labelled WCR archive or directory fallback. See [initial editorial audit](audits/club-stories.md). Keep club history accurate and sourced; no invented records.

### Club-first profile presentation

The shared `assets/profile.js` renderer and scoped `assets/site.css` styles now give professional, collegiate and amateur club profiles crest-derived identity colours, a responsive horizontal hero, verified founding-year labels, section navigation, and branded statistics and Elo charts. Explicit valid metadata primary/secondary colours override the inferred palette; white or unreadable/missing crests use a neutral fallback. Colours are display-only, not verified official palettes unless explicitly sourced, and never affect ratings. Existing team selection, stories, results, maps, and official links remain available. Social-media feeds and licensed photography are a separate future phase.


- Super Rugby Americas 2026: new professional competition `sra`, separate Elo pool, 8 franchise identities, 59 eligible results (56 regular and 3 knockout), Pampas champion; prior SLAR/SRA seasons not imported, provisional default LSI 0, representative venues and source discrepancies documented in [audit](audits/SRA-2026-import.md). Crests, coordinates and full publication pending.

- SLAR/SRA historical extension: all 2020–2026 seasons represented (262 played; 18 administrative/cancelled records); 2020 abandoned, 2021 awarded result excluded from Elo. Historical franchise mappings and venue decisions in [audit](audits/SRA-2020-2025-import.md). 2026 unchanged; publication pending.

- SRA logo paths registered in team and competition metadata; ASCII filenames, image uploads pending. Official display names unchanged.

- Publication repair: added season-level Rugby All Games source links to 119 Celtic League 2001/02–2002/03 records, retaining submitted scores and provisional verification. This resolves the missing-source error in run 49925776749; full publication verification pending.

- Rugby East correction: Southern Virginia 48–21 Mount St Mary's, 21 November 2026 (non-conference), replaces 41–21 on 22 November; preserve existing match ID and Elo pool. Official host and visiting-team reports confirm the score/date and fixture classification. Autumn conference coverage 21 matches plus one non-conference match.

- NCR men's 2026 championship weekend: 12 results across D1/D1AA/D2/D3, four title finals and eight other fixtures; new separate lower-division championship pools (default LSI), four registered teams, prior D1 results preserved. Earlier lower-division rounds incomplete. See [audit](audits/NCR-2026-championship-weekend.md). Publication verification pending.

- Elo chart repair: render one continuous, labelled SVG per rating pool, with independent labelled scales, match-order dates and point tooltips. Single-match pools remain visible as points. No changes to data or methodology. Direct chart checks passed for 983 published teams and 54642 points, including 276 multi-pool teams; regression checks added to publication suite. Browser rendering and full publication pending.

- Shared reserve crests: synchronized 69 additional/development team logo paths with their registered parent teams (99 linked teams with available parent crests, 129 without). Browser resolves parent crests dynamically from metadata so future parent updates propagate. Separate IDs, results, rankings and competition memberships retained. Metadata and inheritance checks passed; publication verification pending.

- Unified Elo migration: one per-team balance, all competitions; profile chart uses WCR 0–100. Added 14 missing 2026 NCR postseason memberships supported by imported match appearances. Legacy incomplete historical affiliations remain unranked rather than fabricated. Existing full publication was failing at missing membership assertion (run 49947130241); this migration retains the affected histories and preserves ranking eligibility. Focused replay and chart tests passed; full repository publication and live deployment pending.

### Publication fast path (17 December 2026)

The existing serialized publication workflow now selects a full data rebuild or a presentation-only fast path using `publish_cache.py`. A committed `data/publish-cache.json` records SHA-256 fingerprints of canonical match shards, metadata, rating/publisher code and all validated data outputs. Missing or changed fingerprints force a full build, as does manual workflow dispatch. The stamp is written only after the rebuilt database, history and browser feed checks pass. Presentation changes reuse the validated outputs, still run the Python and browser regression tests, and retain SEO, sitemap and site maintenance. The logo optimizer now fingerprints each original and its derivative, plus the generator/Pillow version, regenerating only changed or missing/corrupt derivatives and removing obsolete ones. No match records or Elo rules change. The French lineage regression checks original competition IDs, shared strength weighting, and uninterrupted Elo rather than requiring source IDs to be rewritten.

### Historical professional competition weights (superseded by primary-league calibration, 17 December 2026)

- Tier 1 (LSI 30, 1.30×): Investec Champions Cup.
- Tier 2 (LSI 15, 1.15×): Top 14, Super Rugby Pacific, URC, PREM Rugby, EPCR Challenge Cup.
- Tier 3 (LSI 0, 1.00×): Major League Rugby, Japan League One, Super Rugby Americas.
- Historical competition aliases inherit their family weight. These weights apply to the entire historical replay; club/collegiate LSI values, eligibility, championship bonuses and Elo formula are unchanged. Challenge Cup weighting is configured ahead of result imports.

- MARC men's 2026 autumn: 113 dated records (94 Elo eligible, 17 possible administrative scores excluded, 2 unscored), 33 programme identities; all supplied regular standings reconcile. Separate West Chester XV 2. D1AA full regular season, lower-division playoff gaps retained. See [MARC audit](audits/NCR-MARC-2026-import.md). Full publication pending.

- NCR 2026 national men's XVs playoff schedule completed from supplied official 75-game listing: 18 existing scored records retained, 56 newly eligible results, one scoreless Final record excluded, all four title finals preserved. 11 new identities; 53 championship memberships added. See [audit](audits/NCR-2026-national-playoffs-complete.md). Full publication pending.

- NACR men's autumn 2026 regular-season schedules imported: 119 real-team records including one retained, 90 Elo eligible (89 new), 26 suspected administrative, three unscored. 45 team identities (35 new), 43 new memberships. Local D4 groups retained, national memberships preserved. All 43 standings rows reconcile; conference postseason not supplied. See [audit](audits/NCR-NACR-2026-import.md). Full publication pending.

- Gateway men's autumn 2026: 15 records, 10 Elo eligible, two administrative and three unresolved; eight team identities (five new), standings reconciled. Benedictine College Kansas separated from Benedictine University Illinois; existing unscored national Game 11 and membership corrected. See [audit](audits/NCR-Gateway-2026-import.md). Full publication pending.

- Northern Lights men's autumn 2026: 42 unique supplied fixtures (25 Elo eligible, 17 suspected administrative), 13 duplicate source entries removed; 16 memberships and 13 new identities. D2 NDSU distinct from developmental UND; official Saint John's score/date/venue corrections and confirmed D3 final; all 16 supplied standings reconciled. See [audit](audits/NCR-Northern-Lights-2026-import.md). Full publication pending.

- NCR six-conference batch (Lonestar autumn 2025; Lake Effect, Northwest, Southeastern, Mid-American and Southern autumn 2026): 336 supplied schedule listings plus verified Lake Effect final; 280 unique canonical records reconciled (68 new, 23 newly eligible; 24 existing possible administrative scores withheld); 80 numerical standings rows reconciled, 10 new identities. LSU separated from UL Lafayette; Georgia–South Carolina B and LSU–Loyola New Orleans credit fixtures identified; five unresolved credit listings retained as evidence. See [audit](audits/NCR-six-conferences-2025-2026-import.md). Full publication pending. Northern Lights previous import [publication run](https://github.com/Valor-rich/club-rugby/actions/runs/50178252114) succeeded.

- NCR national championship presentation (18 December 2026): one public NCR National Championship XVs competition card and page (`leagues/ncr-xvs-nationals-d1.html`) with D1, D1AA, D2 and D3 tabs and season selectors. Shared CRAA bracket styling, explicit recorded winner progression, separate play-in/bowl/placement cards, and incomplete historical results without invented rounds. Legacy lower-division URLs redirect to the matching tab; browser and SEO public aliases combine memberships only, preserving canonical competition IDs, scores, eligibility and Elo. Actual current summary/feed regression checks cover 75 records in 2026 (74 scored eligible and one unscored administrative listing), 74 unique current members and D1 archive 2021–2026. Publication verification pending.
- NCR Tri-State and Upstate New York autumn 2026: 50 new canonical records (23 Elo eligible, 17 administrative or suspected administrative, 10 unscored); 16 new team identities, 18 memberships. Tri-State credit entries mapped to SUNY Maritime and Fairfield Development XV with one unknown unscored listing retained as audit evidence. Upstate three postseason games retained, Clarkson champion; the two 41–0 semifinals are held from Elo pending verification. All 20 numeric standings rows reconcile with the submitted figures; three official Vassar score/date corrections documented separately. Reposted Mid-American schedule reconciled to previous import without changes. See [audit](audits/NCR-Tri-State-Upstate-2026-import.md). Focused SQLite and regression checks passed; [full publication run](https://github.com/Valor-rich/club-rugby/actions/runs/50189940180) succeeded.

- Ranking recency v2 (18 December 2026): winner-only final bonuses +60/+45/+30/+15 Elo and full-gap club/collegiate regression 20%/30%, professional remains 5%. Exact old-config replay reproduced all 1,231 published balances before new-config replay of 31,082 eligible matches. No match facts, membership, seed, category K, or eligibility changes. New historical scores prioritise requested recent form and title reward, not demonstrated predictive improvement. See [v2 audit](audits/WCR-recency-methodology-v2.md). Full publication pending.

### 19 December 2026 — CRAA and Colorado source reconciliation

Reviewed the user-supplied Rugby Xplorer and RugbyHawk Colorado XVs listings against the current canonical data. Added 22 played results, 11 unscored/cancelled fixtures and one non-rating potential administrative 28–0; corrected Grand Canyon 48–7 Colorado (official report) and two existing local match dates. 155 listings already recorded; 12 conflicting or administrative listings retained without changing existing results; one unscored Colorado Mesa listing is audit-only. Added 15 confirmed Rocky Mountain memberships for 2023–24. Coverage is partial; see [full source reconciliation](audits/CRAA-Colorado-2026-12-19-evidence.json). Publication status must be checked separately.

### 19 December 2026 — Club and college directory

All 1,185 non-professional rows in `teams_meta.csv` have a short, sourced story. The public directory groups 1,064 teams into 896 profiles. Preserve the existing editorial copy when adding data. Most new blurbs describe a specific pair of results or an individual match. The links in `story_sources` identify the supporting records. Check the match ID when editing a season file as source line numbers can move.

The [contact and location audit](audits/club-directory-sources-2026-12-19.csv) records evidence for updated fields, including shared parent club details. Club websites, university programme pages and directory listings supplied contact details. Social links can change. Recorded grounds include recurring home venues from the fixture archive. Map pins can represent a park or sports complex and do not establish a current playing field or entrance. Keep unconfirmed coordinates blank and check both the venue and locality before adding a pin.

The public directory includes 261 mapped teams across 185 grounds. Of 896 club profiles, 652 have websites, 291 have Instagram, 257 have Facebook and 306 have street addresses. [Publication checks](https://github.com/Valor-rich/club-rugby/actions/runs/50460861279) passed, with match counts and published ratings unchanged. [Published snapshot](https://github.com/Valor-rich/club-rugby/commit/aa2d0954e06420a3ed10ee03368b0d16e9c27fb0) and [successful Pages deployment](https://github.com/Valor-rich/club-rugby/actions/runs/50461086775).

### 20 December 2026 — Professional weekend results

Imported 20 supplied men's top-flight results (18 scheduled fixtures completed in place; two new Japan League One D1 records for the 2026/27 season). Eight Pro D2 results preserved in the audit pending an explicit decision on second-tier coverage and calibration; one PWR women's result excluded under current scope. Source display dates retained separately from UTC dates; official Japanese match reports provided attendance. Japan 2026/27 coverage remains partial, with Round 1 and remaining fixtures not imported. See [import audit](audits/pro-weekend-2026-12-20.json).

### 20 December 2026 — USA senior club follow-up

Reconciled 150 supplemental Rugby Fan Central results with the current Rugby Xplorer archive and official reports: 18 new matches (10 eligible played results, seven non-rated friendly/social fixtures, one possible administrative 28–0), 116 previously recorded listings, 13 conflicting listed scores retained from higher-priority evidence, two duplicates in the submission and one unknown opposition held in audit. Two new match scores corrected from official reports (Hartford and Charleston); 11 existing playoff/final classifications corrected. Eight confirmed union finals added/updated in total. All source divisions map to existing union competition IDs, including Texas D4; no extra competition page created. Six season memberships added. See [reconciliation audit](audits/USA-club-2026-12-20-followup.json). Coverage remains partial.

### 20 December 2026 — USA men's club XVs directory

The [competition review](audits/USA-club-xvs-2026-12-20.md) maps 15 geographic unions, the Midwest territorial union and its eight local area unions, four Super Regionals, Nationals, two Atlantic D1 qualifiers and the separate American Rugby Premiership. Preserve the 24 public IDs and all original season labels. Rugby Xplorer confirms Atlantic North Men's D1 Spring in 2026. Earlier Empire D1 records stay under Empire. The publisher uses `scripts/usa-club.cjs` from the SEO generator to build the pages and directory links. The pro ground map follows season, division and club search. At review, 144 of 556 participating team entries had recorded coordinates across 93 grounds. Continue to leave unverified locations blank.

### 20 December 2026 — USA club affiliations and XV identities

The [squad audit](audits/USA-club-squads-2026-12-20.md) covers 417 clubs and 559 sides. Use `usa_club_identity.Registry` and `data/usa-club-identities.json` to resolve Rugby Xplorer names before import. Permanent home unions are validated separately from season memberships. Source keys may change annually or cover several grades. Review ambiguous labels by source season and group. The publisher validates each assignment before replay.

The 24 competition pages now cross-link participating unions and shared seasons. Old Blue MD2 maps to `old_blue_xv2`, including 2026–27. The archive has 7,247 USA records after consolidating four duplicated ARP results. The local replay corrected 117 fixtures' side assignments and recalculated 413 existing USA team ratings. No ranking-method change. Check publication and Pages status separately.

### 21 December 2026 — Separate Pro, Club and Collegiate ladders

The global Club ranking remains at `rankings.html`. The other ladders are `pro-rankings.html` and `collegiate-rankings.html`. Each has its own Top 25, results, directory map and competitions. The publisher generates category-specific navigation, static directory links and profile breadcrumbs via `scripts/levels.cjs` and `scripts/seo.cjs`. Keep the shared `assets/profile.js` renderer and existing team URLs. Use the category in team metadata, never the name of an institution, to distinguish student programmes from senior clubs. Life University's two sides retain their cross-link and independent records.

Public rank starts at 1 within each ladder. Both summary and ranking history carry `ranking_scope: rugby_category`. All 31,130 eligible results already paired teams in the same category. Existing Elo balances and professional positions were preserved. Three legacy collegiate profiles with no current eligible results retain their URLs without a rating. The former Portland Jesters URL redirects to the current profile. The combined browser feed remains for compatibility only. Always verify the publisher and Pages deployments separately.

### 21 December 2026 — Eight collegiate competition maps

Allegheny, Atlantic Rugby, BIG 10, Big Rivers, California (D1A/D1AA family), Gateway, Great Lakes and Great Midwest (D2/D3 family) now use the existing Leaflet/OpenStreetMap competition map and season membership selector. The [location audit](audits/collegiate-competition-map-sources-2026-12-21.csv) covers 85 distinct recorded programmes: five pre-existing ground pins, 20 newly sourced representative ground/sports-complex pins, and 60 approximate campus references. New `campus_latitude`, `campus_longitude` and `campus_location_source` fields in `teams_meta.csv` are **not** rugby-ground coordinates. Amber campus pins are opted in on these pages only; teal pins retain the established ground semantics. Preserve distinct source fields; prefer documented home venues, then clubhouse/sports-complex evidence; replace campus references with verified ground coordinates when available. Historic selections use representative locations, not season-specific ground histories. No match, league membership or rating-method changes. Full publication/Pages deployment must be checked separately.

Lake Effect Rugby's 2026 recorded membership is mapped using the same season-aware Leaflet map: eight programmes, three representative rugby ground/sports-complex points and five clearly distinguished campus references. See [Lake Effect location audit](audits/collegiate-lake-effect-map-sources-2026-12-22.csv). No results, membership or rankings changes.

Liberty Rugby now uses the same interactive season-aware map: 35 distinct recorded programmes (29 ground/complex points, 6 campus/access references), including all 29 in 2026. Four previously unmapped teams added; three campus references upgraded or refined. See [Liberty location audit](audits/collegiate-liberty-map-sources-2026-12-22.csv). The six recorded seasons and rankings are unchanged.

### 23 December 2026 — Super Rugby Americas professional map

The professional directory and Super Rugby Americas competition profile now draw sourced addresses and map coordinates for all eight franchises in the recorded 2026 season. The seven-season 2020–2026 archive also includes Colorado Raptors (existing Infinity Park coordinates retained; address added), Jaguares XV and Cafeteros Pro. The latter two map to explicitly labelled historical training bases, not permanent home match stadiums. Locations represent the 2026 ground, sports-complex/access point or documented historical training site; they are not season-specific venue histories. Capibaras and Selknam have rotated grounds and future home venues may change. See [SRA location audit](audits/SRA-team-map-sources-2026-12-23.csv). Existing map renderer, logos, match records, competition membership and rating methodology are unchanged. Check publication and Pages deployment separately.

### 27 December 2026 — Professional tiers and title prestige

Three professional primary league seeds and title-only prestige bonuses implemented. Full local SQLite validation and all-ladder replay from 595 canonical season shards: 33,560 records, 31,190 eligible results (9,736 club, 3,750 collegiate, 17,704 professional), 1,240 rated identities, 62,380 history points. All history continuity and bonus/seed checks passed. The 36 regional title-stage corrections are listed with Nationals progression evidence in the [regional evidence audit](audits/WCR-super-regional-title-evidence.json). Challenge Cup and CRAA D1AA national title bonuses are configured but have no eligible decisive recorded finals in this baseline. Full publication and Pages deployment must be checked separately.

### 27 December 2026 — Notre Dame College → Walsh sporting succession

Official [Walsh announcement](https://www.walsh.edu/news/2024/04/notre-dame-college-rugby-moving-to-walsh-university.html) confirms both programmes transferred after NDC closed in 2024. The men's XVs sporting lineage is configured in `rugby_rankings.SPORTING_SUCCESSIONS`: `notre_dame_college_uni` remains a historical institution, `walsh_uni` active; 1 July 2024 is a WCR administrative boundary between seasons, not a claimed legal transition date. Walsh inherits the Falcons' final Elo, original calibration and last recorded match date; ordinary gap regression applies once at Walsh's first recorded match. Separate institutional match IDs, results, titles, stats and historical calendar-year positions remain; predecessor drops from snapshots in 2024. Walsh's profile chart joins both eras with institution-labelled points, and the profiles link to each other. University of Notre Dame Fighting Irish remains independent.

Removed five erroneous 2021–22 Walsh duplicate fixtures, retained their Falcons counterparts (official Army history confirms 15–43, not 15–45), reassigned one unique 2021 St. Bonaventure match to NDC under its existing ID, and removed two erroneous Walsh season memberships. Original duplicate payloads and source links preserved in [audit](audits/WCR-notre-dame-walsh-succession.json). Legacy order retains deleted ID tombstones. The 2017 USA Rugby D1AA title is documented from the official report; that final is not in the current match archive and no new title Elo has been awarded. The recorded 2023 and 2026 NCR title finals retain their original institution and +90 Elo winner bonuses. Women's transfer is documented but not added to men's XVs ranking data. Walsh's sourced existing campus reference is explicitly labelled, not a verified pitch pin. Historical profile remains available, excluded from active map.

Local full replay: 33,555 records, 31,185 eligible (9,736 club, 3,745 collegiate, 17,704 professional), 62,370 history points. Falcons' final Elo 1681.0313; first Walsh match inherits it before existing 293-day regression (1626.7219 pre-match); current Walsh Elo 1824.0432, WCR 86.59, collegiate #3. Club and professional balances/ranks unchanged. Full publication and Pages deployment must be verified separately.

### 27 December 2026 — All-Ireland League Division 1A

Imported the 2025–26 men's Division 1A season under `all-ireland-league-d1a` (WCR season 2026). [Munster Rugby results](https://www.munsterrugby.ie/domestic/domestic-fixtures-results/all-ireland-league-fixtures/) supply 90 D1A results, two D1ASF semi-finals and one D1AF neutral title final. All ten home-and-away schedules and W/D/L, PF and PA totals reconcile with the [provincial table](https://www.munsterrugby.ie/domestic/domestic-fixtures-results/all-ireland-league-tables/). [Irish Rugby highlights](https://www.youtube.com/watch?v=C6HyiEPJsDo) confirm Lansdowne 31–19 Clontarf on 28 March. The separate D1APP promotion series is outside this division's title competition (18 April Dublin University 32–21 Instonians and UCD 35–24 Garryowen, 25 April UCD 28–24 Dublin University). No Division 1B memberships assumed.

Ten senior Club identities include UCD and Dublin's Lansdowne FC, separate from New York's Lansdowne. Initially imported with a provisional 1500 seed, superseded on 28 December. Existing Club stage policy retained. St Mary's College beat Clontarf 46–31 at the Aviva and received the domestic +60 bonus. Local replay produced 9,829 eligible Club results and 563 ranked clubs, preserving all existing Elo balances. Publication status is tracked in GitHub Actions.

### 28 December 2026 — All-Ireland League Division 1A calibration

AIL Division 1A is a Tier 1 primary Club league alongside Auckland’s Gallaher Shield and Sydney’s Shute Shield. All three have a +100 initial league adjustment, giving D1 and D1A teams a 1600 starting Elo. This applies from the first recorded match. The domestic title bonus and match weights are unchanged.

### 28 December 2026 — All-Ireland League Division 1A, 2024–25

WCR season 2025 adds 90 regular matches, two semi-finals and the neutral Aviva Stadium final. Ten D1A memberships include eight returning identities and new senior Club profiles for City of Armagh RFC and Garryowen FC. The separate promotion series remains outside D1A title coverage. Retain Tier 1 (+100 initial adjustment), the ordinary gap regression between seasons and the domestic +60 title bonus for each champion.

[Leinster Rugby](https://leinsterrugby.sportlomo.com/league/194016/) supplied the fixture list. Final Whistle reports cover [round 16](https://www.finalwhistle.ie/rugby/events-report/ail-round-16/), [17](https://www.finalwhistle.ie/rugby/events-report/ail-round-17/), [18](https://www.finalwhistle.ie/rugby/events-report/ail-round-18/) and the [semi-finals](https://www.finalwhistle.ie/rugby/events-report/ail-semi-finals/). [Irish Rugby](https://www.youtube.com/watch?v=aSzvCouaIhk) confirms Clontarf 22–21 Cork Constitution in the final. The postponed Armagh–Clontarf round 10 match uses 22 February. Ballynahinch retained home designation for the [relocated Terenure fixture](https://downnews.co.uk/ballynahinch-firsts-ice-terenure-as-the-frost-bites/) at [Newforge, Belfast](https://newforge.com/contact-us/).

All ten W/D/L records agree with Leinster. The [two UCD–Clontarf matches](https://www.finalwhistle.ie/rugby/event/university-college-dublin-rugby-v-clontarf-fc/) finished 15–30 and 18–5 (home team first). Match totals give UCD 357 scored and Clontarf 357 conceded, versus 353 each in Leinster’s table. The March report records a UCD try. All other points totals reconcile.

### 28 December 2026 — All-Ireland League, all five divisions

The public All-Ireland League page retains the existing `all-ireland-league-d1a` ID and URL. The 2024–25 archive was subsequently completed below. In 2025–26 each of five divisions has ten teams and 90 regular games. All 50 P/W/D/L and scoring totals reconcile with [Munster Rugby’s tables](https://www.munsterrugby.ie/domestic/domestic-fixtures-results/all-ireland-league-tables/). [Results](https://www.munsterrugby.ie/domestic/domestic-fixtures-results/all-ireland-league-fixtures/) include 19 further games. The existing 93 D1A records remain unchanged. New records include 360 regular results, three D2C title matches, nine promotion/relegation games for places in 1A, 1B and 2A, three provincial qualifiers and Malahide–Boyne. The four provincial teams have distinct qualifying memberships. Cross-division matches appear in relevant filters but count only once. The [UCC–Shannon result](https://www.irishexaminer.com/sport/rugby/arid-41834867.html) stands at 31–12 following abandonment. [Clonmel–Bective](https://www.bectiverangers.com/news-events/bective-rangers-fall-just-short-in-thrilling-division-2c-final-battle) decided the D2C title.

Retain the existing 1600 D1A starting Elo. Only D1A receives the +100 league adjustment. Lower grades use the collegiate starting values at first entry: D1B matches D2 (1300), D2A matches D3 (1200), D2B matches D4 (1100), D2C and provincial qualifiers match Developmental (1100). These are Club teams with their original division labels, ranking eligibility and match weights. Garryowen and City of Armagh retain their D1A history and carry into D1B. Only the two decisive league title finals receive bonuses (St Mary’s +60, Clonmel +15). Other Club stages retain existing weights. No inferred championship games for table winners. The 42 new teams have only ID, name, league label and rugby category in teams_meta.csv. Their divisions come from season memberships. Preserve the minimal results profiles until the owner requests enrichment.

Local replay produced 34,117 records, 10,298 eligible Club games and 607 ranked Club teams. Of the previously ranked teams only UCD, Garryowen and City of Armagh changed Elo.

### 28 December 2026 — All-Ireland League 2024–25 completed

WCR season 2025 retains the original 93 Division 1A results. Added 360 regular-season games from Leinster Rugby’s [1B](https://leinsterrugby.sportlomo.com/league/194017/), [2A](https://leinsterrugby.sportlomo.com/league/194014/), [2B](https://leinsterrugby.sportlomo.com/league/194018/) and [2C](https://leinsterrugby.sportlomo.com/league/194015/) schedules. Verified the published lower-division W/D/L and points totals before applying four match-report corrections. Original listings remain in source_values.

| Fixture | Listed | Played |
|---|---|---|
| Navan v Cashel | 0–0 | [14–26](https://www.pitchero.com/clubs/cashelrfc/teams/83564/match-centre/1-15824822/report) |
| Buccaneers v Greystones | 10–8 (48 tries listed) | [10–48](https://www.finalwhistle.ie/rugby/event/senior-rugby/energia-all-ireland-league/ail-division-2a/buccaneers-v-greystones/2025-02-22/) |
| Sligo v Rainey | 17–22 | [19–22](https://raineyrfc.com/rainey-leave-it-late/) |
| Old Wesley v Shannon | 34–8 | [34–5](https://www.finalwhistle.ie/rugby/events-report/ail-round-17/) |

Retained Buccaneers 19–37 Ballymena and [Clogher Valley 17–5 Rainey](https://www.finalwhistle.ie/rugby/ail-roundup-mens-and-womens-rescheduled-games/) after comparing secondary scores. The earlier Division 1A reconciliation stands.

Added eight [promotion semi-finals](https://www.finalwhistle.ie/rugby/ail-roundup-mens-semi-finals/), four finals and [Omagh v Thomond](https://www.munsterrugby.ie/domestic_news/weekend-rugby-results-45/), plus the [two provincial semi-finals](https://www.finalwhistle.ie/rugby/events-report/mens-ail-qualifying-semi-finals/) and [final](https://www.bectiverangers.com/news-events/bective-win-ail-promotion) at neutral Cill Dara. These games decide league entry and carry no AIL title bonus. Clontarf retain the only 2024–25 championship bonus. The 2025–26 D2C title format does not apply retroactively.

Each season now has 469 results and 54 participants including four provincial qualifiers. Across both seasons there are 938 results and 57 distinct clubs. Minimal new profiles for Omagh Academicals, Tullamore and Dromore. Earlier first appearances now determine the initial Elo, including for 2024–25 provincial qualifiers Bective Rangers and Thomond. No change to seed values or match weights. Local replay verified 34,493 records, 10,674 eligible Club results and 610 ranked clubs.

## 28 December 2026 — Men's BUCS Super Rugby 2025–26

Added 98 Collegiate results in `data/matches/bucs-super-rugby/2026.json`. All 90 league games reconcile to the [BUCS Play table](https://bucs.playwaze.com/bucs-rugby-union-25-26/xva3fcfo6cdxb/league-displayleague?embed=False&leagueId=leagues%2Fop8p6ktr12qrvr) for each team's W/D/L and points for and against. Where [All Wales Sport](https://www.allwalessport.co.uk/rugby-union.aspx?cid=16527) differed, used Durham 32–14 Exeter, Loughborough 43–26 Bath, Hartpury 39–27 Nottingham and [Bath 42–14 Leeds Beckett](https://rugby.teambath.com/2025/10/01/leeds-beckett-bucs-super-rugby-report-10/).

The ten league teams start at D1A (1,500). Seven [championship games](https://rugby.teambath.com/past-results-and-tables/) include [Bath 36–20 Durham](https://rugby.teambath.com/2026/04/13/bucs-super-rugby-milk-championship-final-preview/) and Bath 41–14 Loughborough at neutral Rodney Parade. Only Bath receive the national collegiate title bonus (60 × 1.5). The separate [promotion play-off](https://bucs.playwaze.com/bucs-rugby-union-25-26/xva3fcfo6cdxb/tournament-display/tournaments/sik3blmjo9dab) counts Newcastle 25–29 Brunel at D1AA (1,400), with no title bonus. The new university IDs remain distinct from Club and Professional teams.

Local replay verified 34,591 records, 3,843 eligible Collegiate results, 363 ranked Collegiate teams and unchanged ratings for all existing teams.

## Australian Club Championship · men's XVs

The 32 supplied finals from 1908 through 2026 are stored by year under `data/matches/australian-club-championship/`. This is a qualifying cup. The D1 winner receives the same 60 × 1.5 bonus as USA club nationals. The Shute Shield and Hospital Cup remain primary. Glebe, Newtown and Valley are historical only. Parramatta uses the existing Two Blues identity. The 1987 score includes extra time. The 1997 game is included per the supplied results, with its unofficial status noted. There was no match in 2012 or 2022.

For year-only sources, `date_precision: year` and `source_values.date` preserve the known year. The ISO date of 1 July is a sorting convention for the daily Elo engine, not evidence of a match day. Show only the year for these records. Replace the key and remove the precision note when a dated report is confirmed. See the [results and references](https://en.wikipedia.org/wiki/Australian_Club_Championship).

## Auckland competitions · 29 December 2026

Use `aru-gallaher-shield` for ARU Gallaher Shield Premier league fixtures, championship and parallel placing sections. Use `auckland-club-rugby` for Auckland Club Rugby lower grades, AR Cup, preseason and other AKL_KNOCKOUT events. Preserve each match ID. Dual memberships include Premier cup entrants, with the Shield membership first for Premier clubs. Both retain the same Auckland strength. Legacy 2025 and 2026 Premier games 46–53 are postseason for display and table calculation only. The season archive still groups historical annotations by year. Filter defaults by event when displaying each competition.

### Collegiate division navigation · 30 December 2026

Keep the collegiate-specific stylesheet and collegiate.js before competitions.js on collegiate-competitions.html. The default directory derives country, body and division from recorded memberships. Use ?view=all for the full directory and ?division=USA-CRAA-D1A for a division. Earlier conferences link to their last season. Keep BIG 10 overlaps for division browsing only. Northwest takes group and season, national brackets use hashes, and BUCS Premier and Finals are views of the existing profile. Preserve these links during static regeneration. No changes to ratings or canonical data.

### D1A conference audit · 30 December 2026

[Change log](audits/d1a-reconciliation-2026-12-30.csv) · [Recorded seasons](audits/d1a-season-coverage-2026-12-30.csv)

California D1A uses the spring end year. Keep calendar dates for replay. The 2026–27 California membership must not hide other US divisions still on 2026. The six Saint Mary’s scores, Grand Canyon v Saint Mary’s in 2022 and Iona v Army in 2017 retain their original IDs and move from pending to conference. RH-2025-0065 uses 22 November in Moraga, with the raw source date preserved. Thirteen existing conference fixtures changed season only. New results include 46 XVs scores across seven competition IDs. UCSB v UC Davis 36–12 uses the Saturday of the reported weekend and no home advantage pending venue confirmation. No change to the Elo formula or legacy order.

Counts describe recorded data only. Checks included match identity, dates, score pairs, memberships and selected schedules against the linked sources. The collegiate subset replay covered 4,198 eligible matches across 423 identities. This is not a complete historical census. Recheck the 2022 and 2023 autumn Saint Mary’s fixtures with Long Beach and UCSB, unmatched pre-2015 seasons, the incomplete 2024 Rocky Mountain slate, and fall/spring allocation outside California before claiming full coverage. Keep cancelled fixtures and undated matrix entries out of rated imports.

### Fiji Skipper Cup · 30 December 2026

Add `fiji-skipper-cup` as a senior men's Club D1 primary competition (Fiji Rugby Union), with 12 teams and 73 results in `data/matches/fiji-skipper-cup/2026.json`. Nadroga beat Nadi 24–22 in the final on 31 October. The 66 regular games exclude the seven playoffs from the standings. Uncalibrated 0 LSI; standard D1 seed and championship bonus. Sources, conflicts, round-date assumptions and outstanding FRU checks are in the [2026 audit](audits/fiji-skipper-cup-2026-import.md). The scoreboard has mislabeled U20 results, and official bonus points are incomplete; do not treat the score-derived ladder as the official positions. Keep the Vanua, Farebrother and Under-20 competitions separate.
## Sydney archive and Canberra · 30 December 2026

Keep sru-tooheys-new-cup separate from sru-shute-shield. The Cup was the late-season premiership in 2002–06. No canonical Sydney season files were found for 2002–03. The supplied Cup finals are Eastwood 19–15 Sydney University and Eastwood 29–14 Randwick respectively. Confirm dates before importing. The 2004 and 2005 Cup files contain only six finals each. The 2006 file contains 66 regular games and four finals. Original source labels are retained as provenance. The Cup inherits Sydney’s Tier 1 primary Club settings. Preserve separate 2005–06 Shield memberships for Sydney clubs. Membership alone does not establish a result.

Canberra Kookaburras (1995–98) and Canberra Vikings share canberra_vikings_prem. NSW Premiership 1995–2000 uses the Sydney archive ID. Queensland 2001–03 uses the Hospital Cup ID. Cup 2004–05. Keep Australian Rugby Shield representative fixtures, ARC 2007 and NRC 2014–19 out of Club replay. Review ARC and NRC as national representative competitions separately before any rating import. Neither Tuggeranong nor the Brumbies inherit this record.

[NSWRU 2006 report](https://doczz.net/doc/87633/nswru-annual-report-2006) · [2005 Shield](https://www.abc.net.au/news/2005-06-04/rats-clinch-maiden-shield-victory/1586132) · [Cup finals](https://en.wikipedia.org/wiki/Tooheys_New_Cup) · [Canberra history](https://en.wikipedia.org/wiki/Canberra_Vikings)

### Club competition divisions · 31 December 2026

Club profiles in assets/league.js build division tabs from grade codes in memberships and matches. Keep the season selector, club search, map and participating teams, with the regular-season ladder before results. Use ?division=D2&season=2026 for a selected grade. Keep canonical IDs and ratings separate from these display groups.

The Auckland Club Rugby directory card includes aru-gallaher-shield (Premier Gallaher Shield) and auckland-club-rugby (lower divisions, AR_CUP_ events and AKL_KNOCKOUT_ preseason). The old Shield URL forwards to the Premier tab. The combined page uses the Club data loader for both sources. Canterbury's crfu-bascik-transport-cup page displays D1 as Canterbury Metro Premier. Country Premier has no imported data yet. For future Country records, distinguish D1 memberships by conference and games by league_id or source_values.division containing Country. Check the feeds retain these fields before publication. New numbered divisions under an existing competition appear automatically. No rating or source membership changes.

## Sydney archive · 31 December 2026

Supersedes the earlier Sydney coverage note. The supplied premiership list and RugbyArchive honours roll cover 1874–2026. assets/league.js keeps the honours roll and aggregate 2001–05 standings independent of scored fixtures. Retain the separate Tooheys New Cup ID for 2002–06. The two new Cup brackets contain six games each. All 70 supplied 2006 results matched existing records. The 2001 bracket has only one score. Do not infer matches from totals, including West Harbour’s published 40 points. Year-only matches use the existing 1 July ordering convention. Use Canberra Vikings for the 1995 Kookaburras and Two Blues for Parramatta.

The [Sydney University 2023 report](https://sydneyunirugby.com.au/wp-content/uploads/sites/2/2024/01/20606_SU_Rugby_Annual-Report_2023_Digital.pdf#page=91) supports RugbyArchive for 1907 (13–0, alternative 13–10) and 1924 (19–10, alternative 18–0). [Eastwood](https://www.woods.rugby/post/2001-1st-grade-grand-final) dates the 2001 final. In 1922 Manly took the premiership after a draw. The 1892–99 honours scores remain display-only because the separately contested RAS and SCG trophies complicate attribution. In 1902 the premiership list names Sydney University as runner-up while RugbyArchive names Sydney F.C. The displayed runner-up follows the premiership list. The 1987–88 top grade played the NSW Championship. Historical results can change ratings on replay. No Elo rules changed.

## RugbyWA Premier Grade · 31 December 2026

rugbywa-premier-grade is a primary Australian men's Club D1/Premier competition with the standard Tier 3 union strength adjustment of +0 Elo across all divisions. Fortescue Premier Grade and West Australian Rugby Union First Grade refer to the same competition. Use the wa_ team IDs, including UWA in Club and Joondalup Brothers for Joondalup. The 2026 RugbyArchive schedule supplied by WCR has 80 first-phase fixtures and five knockout games. The 4 July Wanneroo home default against Nedlands replaced a 21–50 result. Keep both scores null and the original in source_values. Only 84 games count for Elo. The final uses the neutral venue assumption. Cottesloe beat Wanneroo 39–21.

The two published conference ladders in assets/league.js retain UWA’s six-point penalty and the supplied 10-point aggregate discrepancy. The 2026 profile includes the default and notes Associates’ relegation. Do not infer next season’s membership from this. Club history, grounds and founding years follow the supplied RugbyWA Premier Grade overview.

## RugbySA Premier Grade · 31 December 2026

rugbysa-premier-grade (SA Premier) uses the Club D1/Premier pool with the standard Tier 3 union strength adjustment of +0 Elo across all divisions, consistent with RugbyWA. Nine distinct sa_ team IDs include Adelaide University in Club and sa_burnside_prem separate from Christchurch’s burnside_prem. The supplied 2026 schedule contains 72 regular games and four finals. Brighton beat Burnside 38–14 on 29 August. The final is treated as neutral. The supplied regular-season ladder in assets/league.js preserves the bonus points and agrees with the scores. Twenty fixture venue labels come from the linked RugbySA match pages. No other match venues were inferred.

## Club competition directory

The USA men's XVs directory follows the USA competition cards and is hidden when filters exclude USA. Sydney's Tooheys New Cup appears only under the Sydney Premiership Shute Shield profile; the old Cup profile redirects to its tab with the selected season preserved. Keep sru-tooheys-new-cup metadata and canonical fixtures separate for results, history and rating replay. The SEO generator maintains the directory placement and canonical redirect.

## Queensland historical coverage

The Queensland Hospital Cup profile displays 1946–2000 honours from https://en.wikipedia.org/wiki/Queensland_Premier_Rugby separately from replay. From 2001 the history table reads finals from match records. The 2001, 2002 and 2004 grand finals use the same source. The 2003 ladder and four finals come from the supplied bracket. All seven year-only matches use 1 July for ordering and follow the Queensland finals convention of neutral venues. The duplicate 2005 Premiership Trophy uploads supplied one schedule of 90 regular games and four finals. Keep Canberra Vikings and Gold Coast Breakers on their existing historical IDs.

## Queensland archive extension

The supplied QRU Premiership Trophy list adds scored finals for 1966, 1968 and 1975–2000. The 1979 draw precedes the replay by match ID and only the replay awards the title. The 2002 preliminary final is dated 15 September and the existing grand final now uses 23 September as supplied. Year-only records use 1 July for ordering. Finals follow the neutral convention. Ladders for 1998–2002 preserve published figures including Souths’ 14 points in 2002. Unscored playoff outcomes appear in season notes only. The North Brisbane ID covers the supplied Brisbane Barbarians, North Brisbane R.C. and Norths-QUT names and the Teachers-Norths era.

## Germany · Rugby-Bundesliga 2025–26

Use rugby-bundesliga for the senior Club D1 competition, WCR season 2026. The supplied schedule covers all 90 regular fixtures and the neutral [Hannover final](https://www.youtube.com/watch?v=9IgsxyNvbUU). Frankfurt beat SC Neuenheim 35–10. Keep the 3 March Frankfurt v RG Heidelberg HTWO unscored and excluded from Elo. The [league table](https://www.rugbydeutschland.org/games-overview-618731v4/leagues/12215/seasons/218) reconciles with the [walkover rule](https://clubee-storage-prod.s3.eu-central-1.amazonaws.com/4253/files/application/66fe911c7609e.pdf#page=11) of 50–0 and a two-point deduction. Preserve the supplied home and away designations and bonus points. RC Luxembourg retained its place after both second-tier finalists withdrew. No next-season memberships inferred.

All 41 recorded Bundesliga club identities have sourced representative ground addresses, pins and PNG logo pathways in teams_meta.csv. SC Neuenheim uses the rugby museum reference and Heidelberger RK uses a Harbigweg street reference, both approximate; other complex, historical and partner-ground references are labelled where applicable. Mapcarta points use OpenStreetMap contributors’ data. The five archive-only clubs with no eligible Elo results receive profile routes without joining ranked data. Logo files have not been supplied; pathways do not establish that the PNGs exist. Tier 3 D1 primary competition with a provisional competition-specific LSI of -300 (D1 seed 1200), retaining the ordinary D1 domestic title bonus. The default Tier 3 baseline remains 1500 for other competitions. This calibrated exception is user-directed, not an empirically verified cross-league strength estimate. The isolated Bundesliga replay shifts all 36 rated identities by -300 Elo without changing match exchanges, championship bonuses, results or eligibility. Other clubs' Elo balances are unchanged; their relative ranks may move.

## Germany · Rugby-Bundesliga archives

The competition profile now includes a [Bundesliga honours roll](https://de.wikipedia.org/wiki/Rugby-Bundesliga#Meisterschaftsfinale) from 1971/72. The previous 26 seasons with results span 1998/99–2024/25. Of 2,167 historical records, 1,744 are eligible for replay. Keep the 393 season-only results undated and unrated. The other 30 exclusions cover defaults, potential administrative scores and a scoreless record. Season is the calendar year of the spring final. The existing 2025/26 file is unchanged.

Use the [RugbyWeb archive](https://rugbyweb.de/archive/index.php), the relevant German and English Rugby-Bundesliga season pages and NDR team schedules. Individual match sources are attached. The 54 earlier ladders in assets/league.js preserve the separate stages and pool order. The profile links seasons directly to the full archive including unrated scores. Published points can reflect rulings and deductions. Cross-check conflicting for/against figures against RugbyWeb, fixture sums and the published differential. Compare the [2024/25 tables](https://de.wikipedia.org/wiki/Rugby-Bundesliga_2024/25) with the score grid separately, particularly the Handschuhsheim–Heidelberger RK pair. Historical grounds are representative references, not verified season-specific home venues.

Before 1998/99 only title results are shown. The first three seasons have partial schedules and two-leg finals. Neither individual leg awards a title bonus. The 2000/01 season page records the first leg as 28–16, RugbyWeb gives 28–12. The 2001/02 title came from the standings. From 2002/03 the single title match alone carries the final flag. The league stopped in 2019/20 and did not hold a national season in 2020/21. Exclude the separate northeast tournament. The 2012/13 and 2013/14 preliminary schedules are partial. Avoid duplicating results carried into the championship groups. Schedules focus on the title competition, excluding lower-division promotion games. In 2024/25 the first-division qualification games are separated from the title bracket.

## Victoria · Dewar Shield 2026

The [Rugby Victoria competition](https://vic.rugby/dewar-shield) uses dewar-shield and ten vic_ Club D1/Premier identities. Use the standard Tier 3 zero strength offset for Rugby Victoria across all grade codes under this competition ID. All 77 supplied fixtures are scored. Combined First XV and Second XV points determined the split after 45 matches. Each five-team group added ten matches and six finals-series games. The second-phase ladders carry forward the nine first-phase matches per club. The profile preserves the supplied bonus points and order.

Power House beat Harlequins 39–36 for the Premier title. Endeavour Hills beat Moorabbin 91–5 for the Ward Shield. Treat the latter as a playoff for rating purposes. Only the Dewar Shield final awards the Premier title bonus. The [finals hosts](https://vic.rugby/news/2026-finals-venues) determine neutral flags for the 12 postseason games. Both finals were at Box Hill. No individual regular-season grounds were supplied.

## RugbySA historical coverage

The [1932–2025 RugbySA audit](audits/rugbysa-1932-2025.md) documents 505 added scores, 490 rated, from RugbySA and Old Collegians. The competition history supplements scored seasons with title-only records and wartime suspensions. Pre-2020 coverage is partial. Keep the official 2026 ladder and existing matches intact.

## International club exhibitions · 2 January 2027

User-directed exception to the tour-exclusion rule: retain senior men's club crossover exhibitions as comparison results only, outside Elo, domestic ladders, competitive profile W/D/L records and primary affiliations. Use `club-international-exhibitions` (archive, no baseline league strength) and canonical season files; no new domestic division or title. Only scored played exhibitions from this archive appear in the opt-in global results and team-profile feeds. The 2026 South Australian Southern Suburbs tour has two records: Kansas City Rugby Football Club 19–66 Southern Suburbs, 12 September at City Park, corroborated by [official KCRFC results](https://www.kcrugby.org/match-results), and Kansas City Blues 3–27 Southern Suburbs, user-reported with September 2026 tour window only (exact date, venue and score unverified independently). Do not attribute Paragon Star or infer a date or first-XV lineup from the doubleheader references. Preserve the latter's null date and explicit month precision. No rating eligibility or competition membership changes. The two results do not by themselves establish cross-league strength.

## RugbySA, RugbyWA and Dewar Shield Tier 3 calibration · 2 January 2027

Supersedes the previous RugbySA and RugbyWA Tier 2 calibration. The three existing primary IDs (`rugbysa-premier-grade`, `rugbywa-premier-grade`, `dewar-shield`) use the standard Club Tier 3 offset of +0 initial Elo. Apply it across all current and future grades under those IDs. D1/Premier starts at 1500, D2 at 1300, D3 at 1200, D4/developmental at 1100. Preserve existing per-division adjustments, persistent rating history, eligibility, title bonuses, match facts and other competition strengths. If separate primary IDs are added for these unions later, configure their Tier 3 offsets explicitly. RugbySA and RugbyWA return from +50 to +0; Dewar Shield was already at +0 and is now explicitly labelled Tier 3. This is a user-directed calibration.
