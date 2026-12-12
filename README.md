# World Club Rugby (WCR)

WCR is hosted on GitHub Pages. Start with [WCR current state and new-chat handover](WCR_CURRENT_STATE.md), then inspect the latest code and data. [Season storage and import contract](WCR-SEASON-STORAGE.md) is the current technical reference; [unified migration](WCR-UNIFIED-MIGRATION.md) is historical.

- `data/matches/<competition>/<season>.json`: authoritative match results. `data/match-context.json` preserves archive metadata; `data/match-order.json` preserves legacy input order. `data/wcr.sqlite` and `data/matches.json` are generated. See [season storage contract](WCR-SEASON-STORAGE.md).
- `teams_meta.csv`, `competitions_meta.csv`: shared authoritative metadata, with category tags.
- `team_competitions.csv`: historical club and collegiate season memberships.
- `league_strengths.csv`: competition offsets.
- `publish_wcr.py`: unified build; run `python -m unittest test_championship_bonus` before publishing.
- `data/summary.json`, `data/ranking-history.json`: generated snapshots for the website, not match sources.

Historical project decisions and source evidence are retained in the [archived project history](audits/WCR_PROJECT_HISTORY.md). This archive is not an active technical guide.
