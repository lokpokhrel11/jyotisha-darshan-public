# Accessibility and basic usability (P0.9)

Checked 6 December 2026 with `tests/ui/a11y.cjs` (Chrome 153 locally, Chrome 158 in CI; phones emulated at 320, 360 and 390 px with touch; desktop 1280 px; practice chart and all sections opened). Physical iPhone and Android testing has not been done. Automated checks find some problems, not all; no screen-reader session with a real user has been done.

| Area | Result | Detail |
|---|---|---|
| Horizontal overflow on phones | Fixed | On a 320 px phone the time menus forced the page to 334 px (343 px with 16 px text), so the phone browser widened the page. The first check missed this because a phone browser widens its layout to fit; the test now requires the layout width to equal the screen width. Fixed: the menus may shrink, and on screens up to 380 px AM/PM moves to its own line. Now no overflow at 320, 360 and 390 px in Nepali, English and Hindi. Wide tables scroll inside their own box; the section bar scrolls sideways by design. |
| Touch targets | Pass at the WCAG 2.2 minimum (24 px) | On phones every button and menu is at least 44 px tall. The only smaller targets are links inside sentences (about 20 px), which WCAG exempts. On desktop 17 of 91 controls are under 44 px, mostly compact menus and inline links. |
| Keyboard | Pass | The first 60 Tab presses reach 58 controls in order, each with a visible focus ring; Enter on the generate button submits. |
| Form labels | Pass | All 90 visible controls have an accessible name. |
| Devanagari | Pass | Noto Sans and Noto Serif Devanagari load from the app (no reliance on system fonts); conjuncts render. |
| Chart readability | Pass | Chart text scales with the displayed size: on a 390 px phone planet labels are about 12 CSS px. Each chart has a text description of every house (sign and planets) for screen readers, now also covered by the regression suite. |
| Colour contrast | Pass | All text at 4.5:1 or better (3:1 for large text) in light and dark themes, about 385 text elements. |
| Print | Pass | A4 PDF of the practice chart: 4 pages; the input form, the tools and the header are not printed. |
| Offline errors | Fixed | Looking up a birthplace offline before the list was ever downloaded now says so and tells the user to enter latitude, longitude and time zone (previously a generic "try again"). |

## Corrected in P0

- Form fields used 14.9 px text on phones, which makes iPhone Safari zoom into the page whenever a field is tapped. Fields now use 16 px on screens up to 760 px wide and on touch screens.
- The 320 px overflow described above.

- The tested-range caution is shown directly under the result heading, not only in the status line above the form, which is out of view once the results scroll into place.
- The offline birthplace message above.

## Remaining improvements (not done in P0)

1. The time-picker menus are narrow in the two-column desktop layout, so their empty-state words ("Hour", "Min", "Sec") are cut to two letters until a value is chosen. Suggested fix: a minimum width per menu, or a shorter placeholder.
2. Raise the 17 desktop controls under 44 px to at least 44 px for touch laptops and tablets.
3. Test once with a screen reader (NVDA or VoiceOver) in Nepali; automated checks cannot judge how Devanagari labels are read aloud.
4. Course-site and public-site pages were not part of this review.
