# Chart file format · `jyotisha-private-chart` version 2

The file Kundali Kaksha writes when the user presses "save", and reads back through "open file". It is the hand-off between the calculation domain and anything that receives a chart (a student's worksheet, a consultation). Written from the app as of release 2026.12.06-p0; the example below is an invented birth.

## Privacy

The file holds birth details. The app never uploads it; it is created on the user's device and stays wherever the user keeps it. Anything that receives one is handling personal data and must follow the privacy page.

## Reading rules

- `format` must be `jyotisha-private-chart`; `version` 1 or 2; `inputs.mode` `auto` or `manual`. Anything else is refused.
- Files larger than 32,000 bytes are refused.
- On opening, the app fills the form from `inputs` (string values only, each cut to 180 characters) and calculates again. It then compares the new positions with `positionsMas` and reports the largest difference in arcseconds, with `appVersion` and `savedAt`. A saved चिना check (`check.values`) is restored and run again, and its step statuses are compared with `check.result`.
- Version 1 files predate BS input; they open with the AD calendar.

## Fields

| Field | Meaning |
|---|---|
| `inputs` | Every birth-form field as the user entered it (strings). Calculation is repeated from these. |
| `inputs.practice`, `practiceNote` | Only in practice charts: `positions` (invented planetary positions) or `birth` (an invented birth), and the label in words. Absent from a person's own chart. |
| `dates.ad`, `dates.bs` | The birth date in both calendars as the app converted it; `bs` is null outside the 2000 to 2090 BS table. |
| `positionsMas` | Sidereal longitudes in milliarcseconds (1° = 3,600,000), in this order: lagna, Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rāhu. Ketu is Rāhu + 180°. |
| `astronomy` | Automatic mode only. `utc` and `jd` of the birth; `timezone` and `offset` used; `speeds` in degrees per day for Sun to Rāhu (negative means retrograde); `lunar` amānta month index (0 = Caitra, 7 = Kārttika) with adhika and kṣaya flags and the surrounding new moons (ms since 1970, UTC); `kp` cusps and planet longitudes in degrees. |
| `sunrise` | `local`: that day's sunrise in seconds after local midnight; `reference`: the sunrise the iṣṭakāla counts from (the previous day's when the birth is before sunrise); `elapsed`: seconds from sunrise to birth (the iṣṭakāla in seconds; 1 ghaṭī = 1,440 s); `previous`: true when the birth is before that day's sunrise; `automatic`: computed rather than entered. |
| `nakshatraTiming` | Moon's nakṣatra period: `elapsed` (bhayāta) and `total` (bhabhoga) in seconds; `start` and `end` as local wall-clock time written as ms since 1970; `source` `auto` or `manual`. |
| `testedRange` | The verified date range (AD 1900 to 2080) and whether this birth is inside it, with the caution text if not. |
| `check` | Present when a चिना जाँच was run: `values` (the चिना fields as entered), `result` (status of each step), `fits` (explanations that fit), `checkedAt`. |
| `appVersion`, `savedAt` | App release and the time of saving (UTC). |
| `caseCode` | A short code computed from `inputs`, used to label printouts. It identifies the case; it does not hide the birth details. |

## Example (invented birth)

```json
{
 "format": "jyotisha-private-chart",
 "version": 2,
 "inputs": {
  "calendar": "ad",
  "date": "1988-11-30",
  "name": "",
  "place": "Kathmandu",
  "timeMode": "clock",
  "time": "07:20:00",
  "zone": "Asia/Kathmandu",
  "mode": "auto",
  "lat": "27.7172",
  "lon": "85.324",
  "ayan": "lahiri",
  "node": "mean",
  "riseMode": "auto",
  "…": "(every other form field, as an empty string when unused)"
 },
 "dates": {
  "ad": "1988-11-30",
  "bs": "2045-08-15"
 },
 "positionsMas": [
  838550116,
  807709337,
  436027193,
  1232856696,
  805045390,
  131053060,
  699572460,
  893417164,
  1136790370
 ],
 "astronomy": {
  "utc": "1988-11-30T01:35:00Z",
  "jd": 2447495.565972222,
  "timezone": "Asia/Kathmandu",
  "offset": "+05:45",
  "speeds": [
   1.013235,
   11.977362,
   0.347856,
   1.572885,
   -0.133753,
   1.237571,
   0.11148,
   -0.052992
  ],
  "lunar": {
   "month": 7,
   "adhika": false,
   "kshaya": false,
   "newMoon": 595088384000,
   "nextNewMoon": 597648960000
  },
  "kp": {
   "cusps": "[12 numbers]",
   "planets": "[9 numbers]"
  }
 },
 "sunrise": {
  "local": 24028,
  "reference": 24028,
  "elapsed": 2372,
  "previous": false,
  "automatic": true
 },
 "nakshatraTiming": {
  "elapsed": 8063.57,
  "total": 96775.591,
  "start": 596869536000,
  "end": 596966312000,
  "source": "auto"
 },
 "testedRange": {
  "from": 1900,
  "to": 2080,
  "inside": true
 },
 "check": {
  "version": 2,
  "values": {
   "cSource": "hand",
   "cLagnaSign": "7",
   "cLagnaDeg": "22/56",
   "…": "(every other चिना field)"
  },
  "result": [
   {
    "key": "lagna",
    "st": "ok"
   }
  ],
  "fits": [
   "This app (base)"
  ],
  "checkedAt": "2026-12-06T22:59:01.499Z"
 },
 "appVersion": "2026.12.06-p0",
 "savedAt": "2026-12-06T22:59:04.537Z",
 "caseCode": "AD25-0C2C-E40B"
}
```

## Changing the format

Adding a field is compatible: older readers ignore it. Renaming or removing a field, or changing a unit, needs a new `version`, a reader for the old version, and an entry in `CHANGES-OUTPUT.md`.
