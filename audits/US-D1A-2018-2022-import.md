# US Division 1-A historical import

US collegiate historical import: supplied D1A 2018/19, 2019/20 and 2021/22 schedules mapped to existing calendar-year rating seasons, original academic season retained. 579 newly eligible results, 37 noneligible fixtures; 23 existing matches preserved, four source duplicates excluded. Historical Red River D1A registered. See [audit](audits/US-D1A-2018-2022-import.md).

Source: three user-supplied Rugby Archive-format schedules. Calendar-year seasons follow WCR convention; source_season preserves academic year. Conference assigned from tables or shared group for matrix entries; other interconference matches use generic collegiate pool. Liberty uses existing public competition, Red River separate historic conference with default collegiate LSI 0. Memberships use supplied standings for actual participants; existing memberships retained. No inferred venues; national finals neutral based on event format, 2019 city supplied. Unscored cancellations and walkovers null scores, unconfirmed 0–0 excluded. Existing same-pair exact or one-day-near records retained; date differences documented. Same-day national playoff takes precedence over first-phase duplication (2019 final contradictory 0–29 vs 29–26; final and bracket retained). 2019/20 national championship cancelled. Independent standings, date and score verification pending. Two St Mary's matches listed on 26 Jan 2019, retained as supplied; possible split squad requires verification. No generated files edited or rating rules changed.

## Counts
```json
{
  "2021/22": {
    "supplied": 77,
    "played": 49,
    "noneligible": 5,
    "existing": 23,
    "duplicate": 0
  },
  "2019/20": {
    "supplied": 271,
    "played": 245,
    "noneligible": 26,
    "existing": 0,
    "duplicate": 0
  },
  "2018/19": {
    "supplied": 295,
    "played": 285,
    "noneligible": 6,
    "existing": 0,
    "duplicate": 4
  }
}
```
## Existing date differences (retain canonical)
```json
[
  {
    "season": "2021/22",
    "supplied": {
      "date": "2022-04-30",
      "stage": "Final",
      "h": "saint_marys_uni",
      "v": "army_uni",
      "home": "St Mary's College",
      "away": "Army Black Knights",
      "raw": "8-20"
    },
    "existing_id": "RH-2022-0035",
    "existing_date": "2022-05-01",
    "existing_score": [
      8,
      20
    ]
  },
  {
    "season": "2021/22",
    "supplied": {
      "date": "2022-04-23",
      "stage": "Semifinals",
      "h": "army_uni",
      "v": "lindenwood_uni",
      "home": "Army Black Knights",
      "away": "Lindenwood Lions",
      "raw": "19-15"
    },
    "existing_id": "RH-2022-0033",
    "existing_date": "2022-04-22",
    "existing_score": [
      19,
      15
    ]
  }
]
```
## Repeated schedule entries
```json
[
  {
    "season": "2018/19",
    "discarded": {
      "date": "2019-05-04",
      "stage": "First phase",
      "h": "california_uni",
      "v": "life_uni",
      "home": "California Golden Bears",
      "away": "Life Running Eagles",
      "raw": "0-29"
    },
    "retained": {
      "date": "2019-05-04",
      "stage": "Final",
      "h": "life_uni",
      "v": "california_uni",
      "home": "Life Running Eagles",
      "away": "California Golden Bears",
      "raw": "29-26"
    }
  },
  {
    "season": "2018/19",
    "discarded": {
      "date": "2019-04-27",
      "stage": "First phase",
      "h": "saint_marys_uni",
      "v": "california_uni",
      "home": "St Mary's College",
      "away": "California Golden Bears",
      "raw": "24-28"
    },
    "retained": {
      "date": "2019-04-27",
      "stage": "Semifinals",
      "h": "california_uni",
      "v": "saint_marys_uni",
      "home": "California Golden Bears",
      "away": "St Mary's College",
      "raw": "28-24"
    }
  },
  {
    "season": "2018/19",
    "discarded": {
      "date": "2019-04-20",
      "stage": "First phase",
      "h": "saint_marys_uni",
      "v": "byu_uni",
      "home": "St Mary's College",
      "away": "BYU Cougars",
      "raw": "71-12"
    },
    "retained": {
      "date": "2019-04-20",
      "stage": "Quarter finals",
      "h": "byu_uni",
      "v": "saint_marys_uni",
      "home": "BYU Cougars",
      "away": "St Mary's College",
      "raw": "12-71"
    }
  },
  {
    "season": "2018/19",
    "discarded": {
      "date": "2019-04-20",
      "stage": "First phase",
      "h": "navy_uni",
      "v": "life_uni",
      "home": "Navy Midshipmen",
      "away": "Life Running Eagles",
      "raw": "25-40"
    },
    "retained": {
      "date": "2019-04-20",
      "stage": "Quarter finals",
      "h": "life_uni",
      "v": "navy_uni",
      "home": "Life Running Eagles",
      "away": "Navy Midshipmen",
      "raw": "40-25"
    }
  }
]
```
