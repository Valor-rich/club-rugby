# WCR season storage and SQLite

After the migration succeeds, GitHub is authoritative for match facts in `data/matches/<competition_id>/<season>.json`. Each file is a JSON array of complete record objects, one per line. Use 1998.json or 1997-98.json for split-year seasons; preserve the original season field type and spelling. Keep stable match IDs, source labels, scores, eligibility and status; retain optional evidence and explicit nulls. Store archive/catalog metadata in `data/match-context.json`. `data/match-order.json` preserves pre-migration input order for exact ranking reproducibility; do not reorder it. New IDs are appended in deterministic path and file order; do not append IDs to the legacy order list. Never edit generated `data/matches.json` directly.

Team, competition and membership CSVs remain authoritative. SQLite is rebuilt from source at publication, with relational tables, indexed match queries, exact source JSON payloads, explicit foreign keys and generated ranking histories. The historical casing alias queanbeyan_Prem maps to queanbeyan_prem in relational fields only; the original record remains unchanged. Venues and source names are observed labels, not independently reconciled entities. The championships view reports eligible grand-final winners, not independently verified trophy awards. No ranking methodology changes.

## Import and publish

1. Add or amend the relevant season file; update archive metadata if necessary. Do not edit the generated master.
2. Run `python scripts/test-season-store.py`, `python -m unittest test_championship_bonus`, `python publish_wcr.py`, `python wcr_season_store.py verify`, and `node scripts/test-unified-data.cjs`.
3. Commit the source changes; the publish workflow rebuilds SQLite, the compatibility master, ranking snapshots and website. It validates before committing generated files.
4. For SQL queries, use `python wcr_season_store.py build` (match data only) or `python publish_wcr.py` (includes ranking histories). SQLite is ignored by Git. Do not treat it as editable source data.

The website loads generated category-specific columnar feeds from `data/browser-matches/` only on pages that need match results: club and collegiate together, professional separately. Summary and ranking history remain separate. The summary advertises each feed revision and counts; a missing, stale or invalid feed falls back to the existing `data/matches.json` compatibility master. Both feeds preserve all records in their category and the archive context needed by legacy browser adapters. Do not edit generated feeds. All original browser URLs and ranking calculations are unchanged. Retired one-off master-writing workflows are archived in audits/retired-workflows.
