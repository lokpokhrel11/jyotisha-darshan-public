# कुण्डली कक्ष

Copyright © 2026 Lok Raj Pokhrel. Free software under the GNU Affero General Public License, version 3 or later: see `LICENSE.txt`. The complete source code and build instructions are at <https://github.com/lokpokhrel11/jyotisha-darshan-public>, under the tag of this version; see `SOURCE.md`. Work by other people is listed in `THIRD-PARTY-NOTICES.md`.

Download `Jyotisha-Private.html` and open it in a current browser. The app runs offline. JSON exports and printed reports contain the birth details entered.

Enter a वि.सं. or ई.सं. birth date, local birth time and birthplace. Automatic mode finds the latitude, longitude and time zone from the built-in place list. If several places share a name, add the district or country or choose the correct match. The built-in वि.सं. table covers 2000–2090. The report shows D1 and D9 charts, ग्रहस्थिति, the five pañcāṅga limbs, स्थानीय सूर्योदय, इष्टकाल, भयात, भभोग and birth balances for Vimshottari, Tribhagi and Yogini.

Automatic mode defaults to Lahiri ayanāṃśa and mean Rahu using Swiss Ephemeris. To follow a specific सूर्य पञ्चाङ्ग edition, enter its ग्रहस्थिति and लग्न along with its sunrise or nakshatra values. The calculation record identifies the inputs used. Automatic output still needs comparison with reference charts from the preferred edition.

[Ashesh Nepali Patro](https://www.ashesh.com.np/nepali-calendar/?year=2070&month=Baishakh) was used as a date cross-check. The app uses [nepali-date-converter 3.4.2](https://www.npmjs.com/package/nepali-date-converter/v/3.4.2) for offline conversion. The embedded ephemeris uses [sweph-wasm 2.6.9](https://github.com/ptprashanttripathi/sweph-wasm) and [Swiss Ephemeris](https://github.com/aloistr/swisseph). The dependency licenses are included.

The offline place list uses filtered [GeoNames](https://www.geonames.org/) records from the Nepal extract and Cities 15000, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The Ghodagaun village coordinates come from [OpenStreetMap contributors](https://www.openstreetmap.org/node/9695203425). [OpenStreetMap data license](https://www.openstreetmap.org/copyright)
