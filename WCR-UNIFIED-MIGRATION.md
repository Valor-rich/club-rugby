# WCR unified match architecture migration

This is a staged migration branch, not a production cutover. The migration builds a single lossless compact match database across every rugby category and validates it against the existing master CSV and professional archives. No historical data or old production files are deleted at this stage. Source CSV order and differing original strings are preserved; all professional optional fields, including explicit nulls, attendance, sources, and unresolved conflicts, are preserved. Candidate competition catalog retains archive metadata overlays separately from match facts.

Run `node scripts/migrate-unified-matches.cjs --write` in the repository root. With no flag, it validates and reports counts without writing files.

Required cutover gates:
1. Replace both site loaders with a shared match loader; directories and rankings must not load full match history. Use category and competition filters, not separate databases.
2. Move both ranking pipelines to a shared Elo core with explicit competition/division/eligibility policies and preserve existing ranks, ratings and histories to tested numerical tolerance. Do not imply professional and club ratings are cross-calibrated merely because storage is shared.
3. Consolidate publishing and update every importer, including MLR; handle cancelled, unplayed, forfeited and administrative fixtures without treating them as played matches. Retain audit-only files where they contain unique provenance.
4. Validate source counts, unique IDs, references, scores, attendance, explicit nulls, historical labels, all existing rankings and profile/competition/result pages on a staging branch. Verify no live references to legacy result archives.
5. Only after all gates pass, atomically replace the old result sources and generated copies, delete superseded files and publish to main. Do not remove unique audit evidence, fixtures or metadata without migration.

Current branch candidate is not wired into the production website or ranking pipeline yet.
