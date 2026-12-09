# CRFU Bascik Transport Cup — 2023 import audit

Status: complete, updated 9 December 2026. All 81 fixtures in matches.csv (66 regular season, 14 non-grand-final postseason, 1 grand final) reconciled against user-supplied MyTribe screenshots. Scores, dates and listed home/away ordering verified; venue details remain only as previously documented.

## Sources
- New Brighton RFC official season summary: https://www.newbrightonrugby.co.nz/assets/Premier-teams-season-stats/SENMATCH2023.pdf (all 14 fixtures; imported totals agree with 356 points for, 272 against).
- The Star finalist season histories: https://www.odt.co.nz/sport/rugby/the-big-showdown-marist-albion-v-hsob-pk59kbwk
- Opening draw: https://www.odt.co.nz/sport/rugby/premier-club-rugby-returns-with-final-rematch-fbnqz8j1
- Round 2 preview: https://www.odt.co.nz/sport/winter-sport-heats-up-with-big-weekend-match-ups-bzemw4em
- Round 5 preview: https://www.odt.co.nz/sport/christchurch-club-sport-rare-home-game-for-sumner-chatham-cup-kicks-off-lm51np5k
- Playoff draw: https://www.odt.co.nz/sport/rugby/metro-premier-title-playoffs-how-theyre-shaping-up-bmqaehtu
- Semi-final results and preliminary final draw: https://www.yumpu.com/en/document/view/68360953/the-star-july-20-2023
- Grand final score: https://clubrugby.nz/wp/2023/07/31/sideline-conversions-31-july-some-rugby-news-and-information-to-start-the-week/ and https://www.odt.co.nz/sport/rugby/very-special-for-our-club-the-rise-of-hsob-light-bears-pw3290vj
- Christchurch FC match reports: https://www.sporty.co.nz/cfc/newsarticle/127365 ; https://www.cfc.co.nz/newsarticle/127644 ; https://www.cfc.co.nz/newsarticle/127889 ; https://www.christchurchfootballclub.co.nz/newsarticle/128833 ; https://www.christchurchfootballclub.co.nz/newsarticle/129584 ; https://www.sporty.co.nz/cfc/newsarticle/129868 ; https://www.sporty.co.nz/cfc/newsarticle/130614
- Sydenham club's R4 match video listing: https://www.youtube.com/watch?v=Bh0TvfrsTXs

## Decisions and uncertainties
- Previously inferred round dates are now confirmed by user-supplied screenshots.
- New Brighton 26–3 Belfast taken from official club summary rather than The Star's 27–3 report. Official summary totals reconcile.
- Grand final score and Sunday 30 July date confirmed by MyTribe screenshot; Rugby Park venue and neutral flag retained from earlier research and competition convention, not verified by screenshot.
- Venue names normalized to home grounds based on draws, club records and contextual reports; no unverified score-only fixtures entered with guessed home sides.
- No methodology changes; only main championship final marked grand final.

## Previously outstanding results
All previously outstanding score-only entries are resolved by the screenshots, including the 15 July Christchurch 19–25 Belfast placement match and the 15 July University of Canterbury 39–40 Linwood semi-final.

## MyTribe reconciliation — rounds 1–9
- Source: user-provided screenshots IMG_7398.png–IMG_7406.png (2023 CRFU Metro Men's Premier).
- 54 results reviewed: 23 matched existing date, home/away and score exactly; 31 new records appended, IDs CHCH-D1-2023-0035–0065. No existing scores required correction.
- All 12 clubs appear once per round; 54 distinct regular-season pairings. Nine regular fixtures remain missing across rounds 10–11. Existing records and IDs preserved; venue blank for new fixtures because screenshots do not list venues. First-listed team treated as home per prior imports.
- Earlier unresolved score-only entries for rounds 1–9, including Belfast 24–7 Burnside (round 8), are now resolved and removed from the pending table. Dates for rounds 1–9 are confirmed by screenshots.
- Data commit: 6906c8e51f3fb0222a8f042ff5da9205bb418bb2.

## MyTribe reconciliation — rounds 10–11 and finals
- Source: user-provided screenshots IMG_7407.png–IMG_7412.png (2023 CRFU Metro Men's Premier).
- 27 results reviewed: 11 matched existing date, scores and home/away ordering exactly; 16 new records added (CHCH-D1-2023-0066–0081). All prior IDs and data preserved. No corrections required.
- Season validation: 66 unique regular-season pairings, 12 teams each playing 11 regular-season matches, 15 postseason fixtures, one championship final. All 81 season fixtures have unique IDs and date/opponent keys.
- Marist Albion 31–26 HSOB on 30 July confirmed as championship final. Sumner 20–17 Burnside on 22 July is the Plate final, not a championship bonus match.
- New venues left blank; first-listed team treated as home and only main grand final retains neutral and grand-final flags, consistent with previous imports.
- Data commit: 4d0959e6f566d7bc9f2f2c857da5a1d453bf5f1a.
