# CRFU Bascik Transport Cup — 2023 import audit

Status: partial, updated 9 December 2026. 65 fixtures in matches.csv (57 regular season, 7 non-grand-final postseason, 1 grand final). Rounds 1–9 are fully reconciled with user-supplied MyTribe screenshots (54 fixtures); rounds 10–11 and the postseason still require full screenshot reconciliation. Do not regard this season as complete. Historical Elo remains provisional until gaps are filled.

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
- Some match dates were inferred from the round calendar (15 April to 1 July, with King's Birthday weekend break); confirm against primary fixture records.
- New Brighton 26–3 Belfast taken from official club summary rather than The Star's 27–3 report. Official summary totals reconcile.
- Grand final score is corroborated. Date entered as Sunday 30 July at Rugby Park per local preview; Club Rugby NZ's post-event report calls it Saturday. Verify actual date. Neutral flag follows the competition convention.
- Venue names normalized to home grounds based on draws, club records and contextual reports; no unverified score-only fixtures entered with guessed home sides.
- No methodology changes; only main championship final marked grand final.

## Score-only records awaiting home/away or other verification
These are NOT in matches.csv; orientation below does not imply home side. Round numbers from finalist histories or contemporary reports. Verify venue/date before importing.

| Round | Team | Score | Opponent |
|---|---|---|---|
| 10 | HSOB | 29–23 | Lincoln University |
| 11 | HSOB | 34–6 | Christchurch |
| 11 | Marist Albion | 27–14 | Linwood |
| 11 | University of Canterbury | 43–31 | Belfast |
| Semi-final | Linwood | 40–39 | University of Canterbury |

Other fixtures still need score recovery. Christchurch FC's 3 August newsletter gives a 19–25 result on 15 July but the heading names Sumner while the report names Belfast; not imported.

## MyTribe reconciliation — rounds 1–9
- Source: user-provided screenshots IMG_7398.png–IMG_7406.png (2023 CRFU Metro Men's Premier).
- 54 results reviewed: 23 matched existing date, home/away and score exactly; 31 new records appended, IDs CHCH-D1-2023-0035–0065. No existing scores required correction.
- All 12 clubs appear once per round; 54 distinct regular-season pairings. Nine regular fixtures remain missing across rounds 10–11. Existing records and IDs preserved; venue blank for new fixtures because screenshots do not list venues. First-listed team treated as home per prior imports.
- Earlier unresolved score-only entries for rounds 1–9, including Belfast 24–7 Burnside (round 8), are now resolved and removed from the pending table. Dates for rounds 1–9 are confirmed by screenshots.
- Data commit: 6906c8e51f3fb0222a8f042ff5da9205bb418bb2.
