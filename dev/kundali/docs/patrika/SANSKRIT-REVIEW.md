# Review of the Janmapatrika Sanskrit Package v2 before use

30 December 2026, for version 2026.12.30-p23. The package's own suites were run unchanged first: 5,040 renders and 330 gotra
cases passed. This is an editorial review by software, not a paṇḍit's certificate. Lines marked ◇ are newly composed or
changed and should be read by a Sanskrit scholar or a practising jyotiṣī before the wording is called final.

## Changed

| Package | Here | Why |
|---|---|---|
| तस्याः जन्मपत्रिकेयं | तस्या जन्मपत्रिकेयं | The package joins कुमारो जातः, so the visarga of तस्याः must also drop before the voiced ज. Before प it stays: तस्याः पिता. |
| पितामह्याः नाम | not used as a label | Same rule (पितामह्या नाम). Labels in the family table follow the language of the edition. |
| «उत्तरफल्गुनी» इति प्रसिद्धस्य नक्षत्रस्य प्रथमे चरणे ◇ | उत्तरफल्गुनीनक्षत्रस्य प्रथमचरणे | The 27 stars, 27 yogas and 11 karaṇas are fixed lists, so real compounds can be written. The quotation form is kept for family names only. |
| «मृगशिरस्» इति … ◇ | मृगशिरोनक्षत्रस्य | Stem in -अस् before न. |
| «आयुष्मान्», «वरीयान्» इति प्रसिद्धे योगे ◇ | आयुष्मानिति योगे, वरीयानिति योगे | Named with इति and joined; the bare compounds आयुष्मद्योग and वरीयोयोग would not be recognised by families. |
| «सुकर्मा» इति … | सुकर्मयोगे | Stem सुकर्मन्. |
| अधिके आषाढमासे ◇ | अधिकाषाढमासे, निजाश्विनमासे | Compound with vowel sandhi, as almanacs write अधिकमास. |
| कृष्णपक्षे अष्टम्यां | कृष्णपक्षे, अष्टम्यां | A pause between the phrases, instead of an unjoined ए + अ. |
| विष्कम्भ, ऐन्द्र | विष्कुम्भ, इन्द्र | One spelling in tables and prose; the app's tables already use these. |
| आर्तिषेण | आर्ष्टिषेण | The ṛṣi is Ārṣṭiṣeṇa. The old spelling still finds it. |
| सांकृति | साङ्कृति | Class nasal, as in the package's own शङ्ख and आङ्गिरस. The old spelling still finds it. |
| month given by the caller | pūrṇimānta month | Nepal counts lunar months from full moon to full moon. The app showed only the amānta name in this PDF, so for the dark half it was one month behind a Nepali pātro. The almanac page now gives both. |

## Added ◇

- चान्द्रे विक्रमसंवत्सरे …, शालिवाहनशके …: years as figures. The lunar year is named as lunar because it can differ from the solar BS year near the new year.
- Names in the nominative with इति / इत्याख्यः / इत्याख्या, so that no family name is put into a Sanskrit case ending.
- सूर्योदयादिष्टकालो घटीपलात्मकः …, भयातं घटीपलात्मकं …, भभोगो घटीपलात्मकः …
- In the closing verse, यस्याः सा जन्मपत्रिका for a girl, in the same eight syllables. The verse is left out when the sex is not stated.
- द्वादशभावा भावेशाश्च, लग्नकुण्डली चन्द्रकुण्डली च, कुलपरिचयः as headings.

## Conventions used

- Ayana from the Sun's sidereal sign (uttarāyaṇa from Makara). Season: vasanta is Mīna and Meṣa, and so on in pairs.
- Weekday from sunrise. If the chart has no sunrise the weekday is left out of the Sanskrit and marked "from midnight" in the table.
- Around an added month the true month is called निज in both of its halves.
- Ghaṭī and pala in the prose are cut at whole pala; the table beside it has vipala.

## Not included, on purpose

- Saṃvatsara is not calculated: northern and southern counts differ and it has no reference test yet. It can be typed from an almanac.
- End times of tithi, nakṣatra and yoga; bhāva-calita; D4; ghāta-cakra; Kali and Nepāl Saṃvat years. Each needs its own reference check.
- The "traditional sample" mentioned with the package was not in the ZIP, so nothing was compared with it.

## 31 December 2026, version 2026.12.31-p28

After a second written review sent by the owner, who approved the result; still not a paṇḍit's certificate.

- सूर्योदयादिष्टं घटीपलात्मकं is now सूर्योदयादिष्टकालो घटीपलात्मकः (the review had इष्टकालः before घ; the visarga is joined, as in भभोगो).
- जन्मकालीनग्रहस्पष्टम् is now जन्मकालीनस्पष्टग्रहाः; जन्मकालीनदशाशेषः is now जन्मकालीनदशाविवरणम्, because the table also gives the full period.
- Kept: चान्द्रे विक्रमसंवत्सरे, रेखांशः, यस्याः सा.
