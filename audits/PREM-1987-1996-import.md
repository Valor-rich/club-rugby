# PREM historical import: 1987/88–1995/96

Source: seven user-supplied Rugby Archive markdown files and two pasted schedules. Source URL recorded as archive root, matching 1996/97 convention. Individual verification pending. No season-specific venues or attendance supplied. Dates are displayed dates, UTC conversion pending; two 1988 cancellations have no exact date or score and are not eligible.

## Validation

Nine schedules checked for expected round-robin pair coverage, unique IDs, team counts, dates, nonnegative integer scores and team standings totals. Seven markdown schedules also checked against score matrices. Two John Player Cup overlaps preserved once in PREM with source note. No grand finals inferred. Historical Newcastle Gosforth mapped to pro_newcastle; Bristol Rugby to pro_bristol. Historical identities added: Moseley = pro_moseley; Nottingham = pro_nottingham; Waterloo = pro_waterloo; Liverpool St Helens = pro_liverpool_st_helens; Rosslyn Park = pro_rosslyn_park; Rugby Lions = pro_rugby_lions. Representative grounds not assigned without evidence.

| Season | Played | Cancelled | Teams | Standings discrepancies |
|---|---:|---:|---:|---:|
| 1987/88 | 64 | 2 | 12 | 0 |
| 1988/89 | 66 | 0 | 12 | 4 |
| 1989/90 | 66 | 0 | 12 | 4 |
| 1990/91 | 78 | 0 | 13 | 0 |
| 1991/92 | 78 | 0 | 13 | 0 |
| 1992/93 | 78 | 0 | 13 | 3 |
| 1993/94 | 90 | 0 | 10 | 1 |
| 1994/95 | 90 | 0 | 10 | 2 |
| 1995/96 | 90 | 0 | 10 | 4 |
| Total | 700 | 2 | | 18 |

## Source discrepancies

Arrays are [played, wins, draws, losses, points for, points against]. Retain individual scores rather than silently change them to match aggregate tables. League winners and relegations taken from source, not inferred playoffs. Northampton 1993/94 standings list six losses despite 18 played and nine wins; schedule yields nine losses.

```json
[
  {
    "season": "1988/89",
    "differences": [
      {
        "team": "Nottingham",
        "computed": [
          11,
          6,
          1,
          4,
          142,
          121
        ],
        "supplied": [
          11,
          6,
          1,
          4,
          142,
          122
        ]
      },
      {
        "team": "Rosslyn Park",
        "computed": [
          11,
          5,
          0,
          6,
          172,
          198
        ],
        "supplied": [
          11,
          5,
          0,
          6,
          172,
          208
        ]
      },
      {
        "team": "Orrell",
        "computed": [
          11,
          6,
          1,
          4,
          138,
          157
        ],
        "supplied": [
          11,
          6,
          1,
          4,
          148,
          157
        ]
      },
      {
        "team": "Waterloo",
        "computed": [
          11,
          1,
          1,
          9,
          119,
          235
        ],
        "supplied": [
          11,
          1,
          1,
          9,
          120,
          235
        ]
      }
    ]
  },
  {
    "season": "1989/90",
    "differences": [
      {
        "team": "Bedford Blues",
        "computed": [
          11,
          0,
          0,
          11,
          70,
          467
        ],
        "supplied": [
          11,
          0,
          0,
          11,
          60,
          467
        ]
      },
      {
        "team": "Moseley",
        "computed": [
          11,
          2,
          0,
          9,
          138,
          258
        ],
        "supplied": [
          11,
          2,
          0,
          9,
          138,
          263
        ]
      },
      {
        "team": "Nottingham",
        "computed": [
          11,
          6,
          0,
          5,
          187,
          148
        ],
        "supplied": [
          11,
          6,
          0,
          5,
          190,
          141
        ]
      },
      {
        "team": "Rosslyn Park",
        "computed": [
          11,
          4,
          0,
          7,
          164,
          243
        ],
        "supplied": [
          11,
          4,
          0,
          7,
          161,
          235
        ]
      }
    ]
  },
  {
    "season": "1992/93",
    "differences": [
      {
        "team": "Gloucester",
        "computed": [
          12,
          6,
          0,
          6,
          163,
          151
        ],
        "supplied": [
          12,
          6,
          0,
          6,
          173,
          151
        ]
      },
      {
        "team": "Leicester Tigers",
        "computed": [
          12,
          9,
          0,
          3,
          220,
          106
        ],
        "supplied": [
          12,
          9,
          0,
          3,
          220,
          116
        ]
      },
      {
        "team": "Wasps",
        "computed": [
          12,
          11,
          0,
          1,
          186,
          118
        ],
        "supplied": [
          12,
          11,
          0,
          1,
          191,
          118
        ]
      }
    ]
  },
  {
    "season": "1993/94",
    "differences": [
      {
        "team": "Northampton Saints",
        "computed": [
          18,
          9,
          0,
          9,
          305,
          342
        ],
        "supplied": [
          18,
          9,
          0,
          6,
          305,
          342
        ]
      }
    ]
  },
  {
    "season": "1994/95",
    "differences": [
      {
        "team": "Bristol Rugby",
        "computed": [
          18,
          7,
          0,
          11,
          311,
          353
        ],
        "supplied": [
          18,
          7,
          0,
          11,
          301,
          353
        ]
      },
      {
        "team": "West Hartlepool",
        "computed": [
          18,
          6,
          1,
          11,
          322,
          422
        ],
        "supplied": [
          18,
          6,
          1,
          11,
          322,
          412
        ]
      }
    ]
  },
  {
    "season": "1995/96",
    "differences": [
      {
        "team": "West Hartlepool",
        "computed": [
          18,
          0,
          0,
          18,
          260,
          607
        ],
        "supplied": [
          18,
          0,
          0,
          18,
          288,
          634
        ]
      },
      {
        "team": "Sale Sharks",
        "computed": [
          18,
          9,
          1,
          8,
          359,
          369
        ],
        "supplied": [
          18,
          9,
          1,
          8,
          365,
          371
        ]
      },
      {
        "team": "Saracens",
        "computed": [
          18,
          5,
          0,
          13,
          257,
          423
        ],
        "supplied": [
          18,
          5,
          0,
          13,
          284,
          451
        ]
      },
      {
        "team": "Harlequins",
        "computed": [
          18,
          13,
          0,
          5,
          522,
          308
        ],
        "supplied": [
          18,
          13,
          0,
          5,
          524,
          314
        ]
      }
    ]
  }
]
```
