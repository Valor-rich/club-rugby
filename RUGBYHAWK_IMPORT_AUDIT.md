# RugbyHawk import audit

Source: supplied RugbyHawk men's team schedules (453 rows, 407 unique). Existing scores preserved. Conference membership rules are date-based approximations supported by official conference announcements and published schedules; individual game conference flags and scores have not all been independently checked. Unclassified games use USA Collegiate Rugby. Historical PAC and Mid-South added at LSI 0. Existing methodology unchanged.

## Corrections
- RH-2021-0026: 2021-12-04|kutztown|stbonaventure: Official opponent history identifies neutral PSU Berks semifinal.
- RH-2023-0046: 2023-09-30|army|walsh: Notre Dame College official report confirms 9-9 Army draw.
- RH-2023-0056: 2023-10-28|navy|walsh: Navy official 2023-24 schedule: Notre Dame College (Ohio), not Walsh.
- RH-2023-0063: 2023-11-04|walsh|stbonaventure: St. Bonaventure official 2023 schedule confirms Notre Dame College 28-19.
- RH-2023-0070: 2023-12-09|stbonaventure|walsh: Notre Dame College official opponent history confirms national final 33-10.

## Held back
- 2021-09-11|lindenwood|principia: Early-season squad status unclear; held for verification.
- 2021-09-18|lindenwood|stlouis: Lindenwood U20 match.
- 2021-10-02|centralmissouri|lindenwood: Lindenwood U20 match; official report gives 82-0, not 85-0.
- 2021-10-02|southernillinois|lindenwood: Lindenwood U20 match.
- 2021-10-02|army|wheeling: Same-day second fixture; first-XV status not verified.
- 2021-10-22|lindenwood|marian: First-XV status not independently confirmed.
- 2021-11-06|lindenwood|iowacentralcc: First-XV status not independently confirmed.
- 2023-08-25|navy|notredame: Tour fixture in Dublin, Ireland (official Navy preview).
- 2024-03-09|stmarys|ucsantacruz: Corrected date confirmed, but A-side status and score not independently confirmed.
- 2024-11-02|sandiegostate|stmarys: Unscored fixture
- 2024-11-09|ucsantacruz|stmarys: Unscored fixture
- 2025-03-08|lindenwood|adrian: 1-0 administrative result; actual played score unverified.

## Conflicts (existing preserved)
- 2026-03-14|army|california: source 17-80; existing CRAA-SPR-2026-0018:18-70
- 2026-11-07|stbonaventure|walsh: source 29-10; existing ARC-2026-0036:29-19
- 2026-11-21|stmarys|sanjosestate: source 96-5; existing CRAA-FALL-2026-0001:107-5

## Sources
- https://navysports.com/sports/mens-rugby/schedule/2023-24
- https://notredamefalcons.com/sports/mens-rugby/schedule/2023-24
- https://gobonnies.com/sports/mens-rugby/schedule/2023
- https://craa.rugby/2023/09/14/midwest-rugby-conference-kicks-off-inaugural-competition-for-october-2023/
- https://rugbyeast.org/05_21_24_PressRelease.html
- https://atlanticrugbyconference.com/
- https://lindenwoodlions.com/news/2021/10/2/mens-rugby-u20-rugby-squad-passes-first-true-road-test-with-two-victories.aspx
- https://craa.rugby/2025/04/03/how-to-watch/
- https://gobonnies.com/sports/mens-rugby/schedule/2025-26

## Imported fixture provenance

match_id,source_date,source_home,source_away,source_score,classification,note
RH-2021-0001,2021-09-04,army,queens,48-28,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0002,2021-09-05,stbonaventure,mountstmarys,45-27,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2021-0003,2021-09-11,navy,airforce,65-0,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2021-0004,2021-09-11,stbonaventure,syracuse,86-7,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2021-0005,2021-09-12,army,walsh,40-6,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0006,2021-09-18,navy,stbonaventure,21-17,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0007,2021-09-25,navy,queens,34-21,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0008,2021-09-25,stbonaventure,army,0-29,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0009,2021-10-02,navy,southernvirginia,59-5,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2021-0010,2021-10-02,army,pennstate,43-29,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0011,2021-10-09,dartmouth,army,21-10,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2021-0012,2021-10-16,navy,walsh,76-0,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0013,2021-10-16,kutztown,army,8-43,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0014,2021-10-16,pennstate,stbonaventure,15-19,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0015,2021-10-23,navy,army,17-24,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0016,2021-10-23,walsh,stbonaventure,11-39,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0017,2021-10-30,navy,kutztown,37-15,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0018,2021-11-06,pennstate,navy,22-37,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0019,2021-11-06,army,airforce,72-23,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2021-0020,2021-11-06,stbonaventure,kutztown,17-12,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2021-0021,2021-11-12,lindenwood,army,17-26,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2021-0022,2021-11-13,navy,dartmouth,43-11,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2021-0023,2021-11-20,davenport,lindenwood,15-40,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2021-0024,2021-11-20,stbonaventure,marywashington,39-7,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2021-0025,2021-11-22,stmarys,life,31-29,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2021-0026,2021-12-04,kutztown,stbonaventure,15-31,ncr-xvs-nationals-d1,Official opponent history identifies neutral PSU Berks semifinal.
RH-2021-0027,2021-12-11,stbonaventure,pennstate,19-18,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2022-0001,2022-01-22,calpoly,stmarys,5-73,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2022-0002,2022-01-29,california,ucsantabarbara,66-5,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0003,2022-02-11,santaclara,stmarys,18-71,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2022-0004,2022-02-12,life,lindenwood,16-27,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2022-0005,2022-02-12,stmarys,byu,39-28,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0006,2022-02-19,arizona,california,10-94,craa-d1a-pac,RugbyHawk supplied score; not individually independently verified
RH-2022-0007,2022-02-19,arkansasstate,lindenwood,0-25,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2022-0008,2022-02-19,stmarys,ucla,41-31,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0009,2022-02-21,grandcanyon,california,0-84,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0010,2022-02-26,california,byu,24-21,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0011,2022-02-26,grandcanyon,stmarys,5-60,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0012,2022-03-05,navy,mountstmarys,64-15,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0013,2022-03-05,ucla,california,21-54,craa-d1a-pac,RugbyHawk supplied score; not individually independently verified
RH-2022-0014,2022-03-05,lindenwood,arkansasstate,17-5,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2022-0015,2022-03-05,queens,army,12-34,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0016,2022-03-05,centralwashington,stmarys,27-30,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0017,2022-03-09,life,army,10-14,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0018,2022-03-11,california,centralwashington,48-19,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0019,2022-03-12,byu,stmarys,29-60,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0020,2022-03-19,utah,california,0-68,craa-d1a-pac,RugbyHawk supplied score; not individually independently verified
RH-2022-0021,2022-03-19,lindenwood,davenport,43-6,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2022-0022,2022-03-19,arkansasstate,army,12-34,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0023,2022-03-19,stmarys,sandiegostate,41-5,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2022-0024,2022-03-26,navy,pennstate,24-40,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0025,2022-03-26,california,stmarys,31-24,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0026,2022-03-26,lindenwood,life,39-7,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2022-0027,2022-03-26,army,centralwashington,37-29,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0028,2022-04-09,life,navy,26-13,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2022-0029,2022-04-16,california,centralwashington,43-26,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2022-0030,2022-04-16,lindenwood,arkansasstate,41-10,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2022-0031,2022-04-16,army,life,39-18,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2022-0032,2022-04-16,stmarys,byu,24-22,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2022-0033,2022-04-22,army,lindenwood,19-15,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2022-0034,2022-04-23,california,stmarys,26-35,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2022-0035,2022-05-01,army,stmarys,20-8,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2022-0036,2022-09-03,navy,citadel,88-0,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0037,2022-09-09,army,kutztown,25-17,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0038,2022-09-10,navy,southernvirginia,75-0,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0039,2022-09-10,stbonaventure,walsh,13-10,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0040,2022-09-16,army,queens,28-12,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0041,2022-09-17,navy,mountstmarys,59-12,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0042,2022-09-24,navy,marywashington,18-3,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0043,2022-09-24,walsh,army,15-45,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0044,2022-09-24,stbonaventure,virginiatech,73-3,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0045,2022-10-01,airforce,navy,0-71,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0046,2022-10-02,army,stbonaventure,24-7,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0047,2022-10-08,navy,pennstate,39-22,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0048,2022-10-15,walsh,navy,21-36,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0049,2022-10-15,pennstate,army,14-40,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0050,2022-10-15,kutztown,stbonaventure,15-32,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0051,2022-10-22,virginiatech,navy,10-50,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0052,2022-10-22,iowacentralcc,lindenwood,12-73,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0053,2022-10-22,mountstmarys,army,0-34,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0054,2022-10-22,stbonaventure,pennstate,57-30,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0055,2022-10-29,kutztown,navy,16-46,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0056,2022-10-29,marian,lindenwood,12-63,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0057,2022-10-29,army,airforce,53-8,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0058,2022-10-29,marywashington,stbonaventure,14-48,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0059,2022-11-04,lindenwood,mckendree,52-5,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0060,2022-11-05,navy,army,27-14,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0061,2022-11-05,southernvirginia,stbonaventure,28-44,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0062,2022-11-11,lindenwood,army,36-7,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0063,2022-11-12,stbonaventure,navy,8-28,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2022-0064,2022-11-12,stmarys,longbeachstate,55-15,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2022-0065,2022-11-19,davenport,lindenwood,0-32,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2022-0066,2022-11-19,indiana,stbonaventure,24-29,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2022-0067,2022-12-03,stbonaventure,brown,9-14,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2023-0001,2023-01-14,stmarys,ucdavis,45-12,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2023-0002,2023-01-21,california,santaclara,79-3,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0003,2023-01-21,stmarys,calpoly,85-7,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2023-0004,2023-01-28,ucsantabarbara,california,5-115,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0005,2023-02-04,california,grandcanyon,69-7,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0006,2023-02-11,california,ucla,50-13,craa-d1a-pac,RugbyHawk supplied score; not individually independently verified
RH-2023-0007,2023-02-11,stmarys,santaclara,55-15,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2023-0008,2023-02-11,stmarys,centralwashington,26-29,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0009,2023-02-18,california,utah,119-6,craa-d1a-pac,RugbyHawk supplied score; not individually independently verified
RH-2023-0010,2023-02-18,life,lindenwood,34-22,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2023-0011,2023-02-18,ucla,stmarys,7-60,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0012,2023-02-25,arizona,california,17-36,craa-d1a-pac,RugbyHawk supplied score; not individually independently verified
RH-2023-0013,2023-02-25,arkansasstate,lindenwood,14-22,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2023-0014,2023-02-25,stmarys,grandcanyon,51-0,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0015,2023-03-04,california,army,31-14,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0016,2023-03-04,lindenwood,davenport,36-10,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2023-0017,2023-03-04,stmarys,byu,23-18,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0018,2023-03-08,centralwashington,army,36-14,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0019,2023-03-11,navy,california,33-28,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0020,2023-03-11,ucsantacruz,stmarys,0-85,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2023-0021,2023-03-18,navy,pennstate,47-10,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0022,2023-03-18,lindenwood,life,17-7,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2023-0023,2023-03-18,sandiegostate,stmarys,3-85,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2023-0024,2023-03-24,army,navy,26-34,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0025,2023-03-25,california,stmarys,34-38,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0026,2023-03-25,lindenwood,arkansasstate,41-24,craa-d1a-mid-south,RugbyHawk supplied score; not individually independently verified
RH-2023-0027,2023-03-31,byu,california,50-14,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0028,2023-04-01,army,arkansasstate,49-22,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0029,2023-04-08,california,calpoly,82-15,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2023-0030,2023-04-08,army,davenport,36-34,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2023-0031,2023-04-15,navy,army,30-6,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2023-0032,2023-04-15,stmarys,california,28-29,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2023-0033,2023-04-16,lindenwood,life,29-8,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2023-0034,2023-04-22,navy,lindenwood,12-10,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2023-0035,2023-04-22,california,byu,55-31,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2023-0036,2023-05-06,navy,california,28-22,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2023-0037,2023-09-02,navy,delaware,117-0,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0038,2023-09-16,navy,indiana,69-21,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0039,2023-09-16,lindenwood,principia,22-3,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0040,2023-09-16,army,pennstate,26-6,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0041,2023-09-16,stbonaventure,kutztown,44-22,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0042,2023-09-22,navy,queens,71-0,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0043,2023-09-23,lindenwood,southernnazarene,35-5,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0044,2023-09-23,stbonaventure,army,29-26,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0045,2023-09-30,navy,kutztown,55-15,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0046,2023-09-30,army,walsh,9-9,craa-d1a-rugby-east,Notre Dame College official report confirms 9-9 Army draw.
RH-2023-0047,2023-09-30,pennstate,stbonaventure,15-21,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0048,2023-10-07,life,navy,14-20,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0049,2023-10-14,navy,stbonaventure,15-3,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0050,2023-10-14,mckendree,lindenwood,0-14,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2023-0051,2023-10-14,queens,army,7-26,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0052,2023-10-21,navy,airforce,50-8,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0053,2023-10-21,iowacentralcc,lindenwood,22-53,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0054,2023-10-21,kutztown,army,27-7,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0055,2023-10-21,mountstmarys,stbonaventure,37-17,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0056,2023-10-28,navy,walsh,50-19,craa-d1a-rugby-east,"Navy official 2023-24 schedule: Notre Dame College (Ohio), not Walsh."
RH-2023-0057,2023-10-28,adrian,lindenwood,7-52,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2023-0058,2023-10-28,army,life,24-39,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0059,2023-10-28,stbonaventure,marywashington,12-8,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0060,2023-11-03,airforce,army,17-22,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0061,2023-11-04,pennstate,navy,5-53,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0062,2023-11-04,davenport,lindenwood,20-24,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2023-0063,2023-11-04,walsh,stbonaventure,28-19,craa-d1a-rugby-east,St. Bonaventure official 2023 schedule confirms Notre Dame College 28-19.
RH-2023-0064,2023-11-10,army,navy,21-23,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2023-0065,2023-11-10,lindenwood,byu,21-14,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0066,2023-11-11,longbeachstate,stmarys,17-65,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0067,2023-11-18,wheeling,stbonaventure,13-26,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2023-0068,2023-11-18,stmarys,ucsantabarbara,88-12,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2023-0069,2023-12-02,stbonaventure,brown,15-13,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2023-0070,2023-12-09,stbonaventure,walsh,10-33,ncr-xvs-nationals-d1,Notre Dame College official opponent history confirms national final 33-10.
RH-2024-0001,2024-01-06,grandcanyon,stmarys,8-79,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0002,2024-01-20,california,ucsantabarbara,119-0,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0003,2024-01-20,ucdavis,stmarys,3-90,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2024-0004,2024-01-27,stmarys,arizona,48-15,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0005,2024-02-03,ucla,california,12-66,craa-d1a-pac,RugbyHawk supplied score; not individually independently verified
RH-2024-0006,2024-02-10,california,byu,26-53,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0007,2024-02-10,marywashington,lindenwood,0-39,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0008,2024-02-10,tennessee,lindenwood,17-61,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0009,2024-02-10,santaclara,stmarys,3-68,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2024-0010,2024-02-11,stmarys,bostoncollege,64-7,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0011,2024-02-17,arizona,california,10-85,craa-d1a-pac,RugbyHawk supplied score; not individually independently verified
RH-2024-0012,2024-02-17,arkansasstate,lindenwood,13-7,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0013,2024-02-17,stmarys,ucla,58-5,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0014,2024-02-19,grandcanyon,california,7-74,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0015,2024-02-23,utah,california,22-69,craa-d1a-pac,RugbyHawk supplied score; not individually independently verified
RH-2024-0016,2024-02-24,navy,mountstmarys,32-20,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0017,2024-02-24,life,lindenwood,31-20,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0018,2024-02-24,centralwashington,stmarys,26-27,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0019,2024-03-02,army,california,27-14,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0020,2024-03-02,lindenwood,davenport,40-10,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2024-0021,2024-03-02,calpoly,stmarys,34-73,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2024-0022,2024-03-09,stmarys,sandiegostate,109-12,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2024-0023,2024-03-16,california,navy,47-24,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0024,2024-03-16,marywashington,army,17-34,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0025,2024-03-16,byu,stmarys,21-38,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0026,2024-03-19,centralwashington,lindenwood,22-37,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0027,2024-03-22,lindenwood,mckendree,44-12,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2024-0028,2024-03-23,navy,pennstate,37-12,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0029,2024-03-23,stmarys,california,38-31,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0030,2024-03-23,lindenwood,adrian,39-22,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2024-0031,2024-03-23,arizona,army,23-17,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0032,2024-03-29,lindenwood,marian,42-19,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0033,2024-04-06,navy,marywashington,41-7,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2024-0034,2024-04-06,california,calpoly,70-13,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2024-0035,2024-04-06,lindenwood,mountstmarys,26-0,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2024-0036,2024-04-06,life,army,24-17,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2024-0037,2024-04-06,stmarys,grandcanyon,78-7,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2024-0038,2024-04-13,navy,arkansasstate,57-5,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2024-0039,2024-04-13,stmarys,california,34-16,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2024-0040,2024-04-13,life,lindenwood,25-10,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2024-0041,2024-04-20,navy,life,27-17,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2024-0042,2024-04-20,stmarys,byu,48-31,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2024-0043,2024-05-04,navy,stmarys,22-26,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2024-0044,2024-08-31,navy,mountstmarys,36-8,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0045,2024-09-06,navy,maryland,62-14,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0046,2024-09-07,army,indiana,54-7,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0047,2024-09-14,stbonaventure,navy,23-41,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0048,2024-09-14,lindenwood,indiana,45-0,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0049,2024-09-14,army,marywashington,27-17,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0050,2024-09-18,principia,lindenwood,39-7,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0051,2024-09-20,southernvirginia,army,7-51,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0052,2024-09-21,navy,pennstate,35-10,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0053,2024-09-28,navy,army,32-5,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0054,2024-09-28,stbonaventure,pennstate,31-17,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0055,2024-10-04,airforce,navy,14-79,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0056,2024-10-05,lindenwood,iowacentralcc,99-10,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0057,2024-10-05,stbonaventure,walsh,11-10,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0058,2024-10-12,walsh,navy,11-40,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0059,2024-10-12,southernnazarene,lindenwood,7-92,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0060,2024-10-12,pennstate,army,7-24,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0061,2024-10-18,army,stbonaventure,25-21,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0062,2024-10-19,navy,life,20-23,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0063,2024-10-26,mckendree,lindenwood,0-72,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2024-0064,2024-10-26,walsh,army,20-45,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0065,2024-10-26,kutztown,stbonaventure,21-27,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0066,2024-11-01,army,airforce,43-20,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0067,2024-11-02,kutztown,navy,17-60,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0068,2024-11-02,lindenwood,arkansasstate,36-7,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0069,2024-11-02,stbonaventure,mountstmarys,28-36,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0070,2024-11-08,davenport,lindenwood,12-45,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2024-0071,2024-11-09,queens,navy,14-49,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0072,2024-11-09,army,kutztown,41-14,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0073,2024-11-09,belmontabbey,stbonaventure,14-22,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2024-0074,2024-11-16,navy,byu,43-28,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0075,2024-11-16,adrian,lindenwood,11-69,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2024-0076,2024-11-16,stbonaventure,dartmouth,41-17,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2024-0077,2024-11-23,longbeachstate,california,7-104,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2024-0078,2024-11-23,thomasmore,stbonaventure,24-30,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2024-0079,2024-12-07,brown,stbonaventure,11-10,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2024-0080,2024-12-07,stmarys,life,22-24,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0001,2025-01-11,stmarys,grandcanyon,92-3,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0002,2025-01-18,calpoly,california,14-57,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0003,2025-01-18,arizona,stmarys,10-12,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0004,2025-01-25,california,utahvalley,128-0,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0005,2025-02-01,california,arizona,46-0,craa-d1a-pac,RugbyHawk supplied score; not individually independently verified
RH-2025-0006,2025-02-08,california,ucla,36-7,craa-d1a-pac,RugbyHawk supplied score; not individually independently verified
RH-2025-0007,2025-02-08,lindenwood,mountstmarys,45-24,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0008,2025-02-15,california,grandcanyon,86-21,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0009,2025-02-15,lindenwood,life,24-28,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0010,2025-02-15,stmarys,byu,60-28,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0011,2025-02-22,navy,california,27-3,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0012,2025-02-23,stmarys,centralwashington,33-13,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0013,2025-03-01,pennstate,navy,26-29,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0014,2025-03-01,lindenwood,davenport,44-8,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2025-0015,2025-03-08,byu,california,17-48,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0016,2025-03-08,army,arizona,24-19,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0017,2025-03-08,ucla,stmarys,22-12,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0018,2025-03-15,mountstmarys,navy,8-27,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0019,2025-03-15,california,army,24-19,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0020,2025-03-19,calpoly,army,39-31,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0021,2025-03-21,byu,lindenwood,21-48,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0022,2025-03-22,marywashington,navy,22-27,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0023,2025-03-22,california,stmarys,48-45,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0024,2025-03-26,lindenwood,mckendree,54-17,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2025-0025,2025-04-05,navy,pennstate,45-7,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0026,2025-04-05,california,coloradostate,76-7,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0027,2025-04-05,lindenwood,arkansasstate,24-7,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0028,2025-04-05,army,mountstmarys,25-13,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0029,2025-04-05,stmarys,ucla,24-17,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0030,2025-04-12,navy,lindenwood,3-10,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0031,2025-04-12,california,arizona,74-45,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0032,2025-04-12,life,army,18-17,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0033,2025-04-12,stmarys,centralwashington,53-48,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0034,2025-04-19,california,stmarys,38-27,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0035,2025-04-19,life,lindenwood,31-7,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0036,2025-05-03,california,life,55-38,craa-d1a-national-championship,RugbyHawk supplied score; not individually independently verified
RH-2025-0037,2025-09-06,marian,stbonaventure,12-57,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0038,2025-09-12,army,walsh,59-3,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0039,2025-09-13,navy,marywashington,65-3,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2025-0040,2025-09-13,stbonaventure,belmontabbey,40-11,ncr-arc-d1,RugbyHawk supplied score; not individually independently verified
RH-2025-0041,2025-09-20,life,army,35-7,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2025-0042,2025-09-20,queens,stbonaventure,29-32,ncr-arc-d1,RugbyHawk supplied score; not individually independently verified
RH-2025-0043,2025-09-27,navy,mountstmarys,59-19,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2025-0044,2025-09-27,lindenwood,marian,38-31,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0045,2025-09-27,army,southernvirginia,51-25,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2025-0046,2025-09-27,stbonaventure,kutztown,46-13,ncr-arc-d1,RugbyHawk supplied score; not individually independently verified
RH-2025-0047,2025-10-03,walsh,stbonaventure,25-25,ncr-arc-d1,RugbyHawk supplied score; not individually independently verified
RH-2025-0048,2025-10-04,navy,life,29-21,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2025-0049,2025-10-04,marywashington,army,7-32,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2025-0050,2025-10-18,iowacentralcc,lindenwood,0-74,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0051,2025-10-25,pennstate,navy,7-36,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2025-0052,2025-10-25,mountstmarys,army,15-24,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2025-0053,2025-10-25,stbonaventure,wheeling,50-25,ncr-arc-d1,RugbyHawk supplied score; not individually independently verified
RH-2025-0054,2025-10-29,mckendree,lindenwood,0-89,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2025-0055,2025-10-31,lindenwood,southernnazarene,36-5,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0056,2025-11-07,army,pennstate,55-14,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2025-0057,2025-11-07,queens,stbonaventure,26-22,ncr-arc-d1,RugbyHawk supplied score; not individually independently verified
RH-2025-0058,2025-11-08,davenport,lindenwood,10-50,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2025-0059,2025-11-08,stmarys,ucsantacruz,95-5,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0060,2025-11-15,army,navy,16-21,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2025-0061,2025-11-15,longbeachstate,stmarys,3-53,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0062,2025-11-16,stbonaventure,southernnazarene,44-17,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2025-0063,2025-11-22,arkansasstate,lindenwood,17-33,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2025-0064,2025-11-22,brown,stbonaventure,7-51,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2025-0065,2025-11-23,stmarys,ucsantabarbara,118-0,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0066,2025-12-06,stbonaventure,walsh,33-8,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2025-0067,2025-12-06,stmarys,santaclara,119-3,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2025-0068,2025-12-13,stbonaventure,queens,55-19,ncr-xvs-nationals-d1,RugbyHawk supplied score; not individually independently verified
RH-2026-0001,2026-02-14,arkansasstate,lindenwood,25-45,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2026-0002,2026-02-21,sacramentostate,stmarys,6-141,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2026-0003,2026-02-28,calpoly,stmarys,12-57,craa-d1a-california,RugbyHawk supplied score; not individually independently verified
RH-2026-0004,2026-03-07,stmarys,ucla,91-14,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2026-0005,2026-03-20,lindenwood,mckendree,57-0,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2026-0006,2026-03-21,lindenwood,davenport,70-19,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2026-0007,2026-04-04,lindenwood,iowastate,29-31,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2026-0008,2026-09-19,marywashington,navy,6-55,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2026-0009,2026-09-26,navy,army,26-14,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2026-0010,2026-10-03,navy,southernvirginia,64-8,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2026-0011,2026-10-03,pennstate,army,8-43,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2026-0012,2026-10-09,army,mountstmarys,66-8,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2026-0013,2026-10-10,life,navy,10-27,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2026-0014,2026-10-10,ohiostate,lindenwood,21-41,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2026-0015,2026-10-17,mountstmarys,navy,10-62,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2026-0016,2026-10-17,southernvirginia,army,17-49,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2026-0017,2026-10-30,davenport,lindenwood,17-36,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2026-0018,2026-10-31,navy,pennstate,64-0,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2026-0019,2026-10-31,army,marywashington,64-26,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2026-0020,2026-11-07,ucsantacruz,stmarys,0-96,non-conference / not independently established,RugbyHawk supplied score; not individually independently verified
RH-2026-0021,2026-11-14,mckendree,lindenwood,21-45,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
RH-2026-0022,2026-11-14,army,life,34-17,craa-d1a-rugby-east,RugbyHawk supplied score; not individually independently verified
RH-2026-0023,2026-11-20,lindenwood,arkansasstate,46-24,craa-d1a-midwest,RugbyHawk supplied score; not individually independently verified
