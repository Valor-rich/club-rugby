# World Club Rugby (WCR)

WCR is hosted on GitHub Pages. [Unified architecture and import contract](WCR-UNIFIED-MIGRATION.md) is the technical reference.

- `data/matches.json`: single authoritative match database, all categories and match statuses. Use the shared columnar codec in `assets/match-store.js`; preserve `context` and stable IDs.
- `teams_meta.csv`, `competitions_meta.csv`: shared authoritative metadata, with category tags.
- `team_competitions.csv`: historical club and collegiate season memberships.
- `league_strengths.csv`: competition offsets.
- `publish_wcr.py`: unified build; run `python -m unittest test_championship_bonus` before publishing.
- `data/summary.json`, `data/ranking-history.json`: generated snapshots for the website, not match sources.

Historical project decisions are documented in [WCR_PROJECT_CONTEXT.md](WCR_PROJECT_CONTEXT.md); later architecture instructions supersede historical storage notes.
