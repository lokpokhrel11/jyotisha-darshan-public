# Building, releasing and rolling back कुण्डली कक्ष

## Version identification

- `APP_VERSION` in `kundali/assets/v2/app.js` (for example `2026.12.06-p0`) is shown in the case record, the print summary and the saved file.
- `kundali/version.json`, written by the build, records the app version, the commit, the commit time and the service-worker cache name.
- The service-worker cache is named after a hash of every app file (`kundali-<hash>`), so any change to any file gives a new cache.
- `kundali/SHA256SUMS` lists a checksum for every deployed app file.

## Build

```
cd dev/kundali && npm ci
npm run build            # writes ../../_site, the whole site as it will be served
```

`tools/build_release.py` copies the tracked site files (not `dev/` or `.github/`), then regenerates `sw.js`, the offline single file `Jyotisha-Private.html` and `Jyotisha-Kundali-Maker.zip`, `version.json` and `SHA256SUMS`. All timestamps come from the commit time, so a commit always builds to the same bytes. CI builds every push twice and fails if the two builds differ, then keeps the result as a downloadable preview artifact for 30 days.

The baseline single file could not be rebuilt byte-for-byte with the old script, because it embedded temporary folder names in comments; the new script fixes this.

## How users receive an update

1. A returning visitor opens the app. The installed service worker serves the cached version at once, and the browser fetches `sw.js` in the background.
2. If `sw.js` changed, the new worker downloads the new files into a new cache, takes over, and deletes the old cache.
3. The open page shows "नयाँ संस्करण तयार छ। पाना फेरि खोल्नुहोस्" (A new version is ready. Reload the page). After the reload everything comes from the new version.
4. The birthplace list is not part of the install. It is downloaded the first time a birthplace is looked up and kept for offline use. After an update it is downloaded again on first use.

Tested by `tests/ui/update.cjs`: install, offline use, update notice, new version after reload, only the new cache left, rollback, and the birthplace list before and after first use.

## Rollback

Rolling back is publishing the earlier files again. Because the cache name is a hash of the files, the earlier build gets its earlier cache name, which differs from the faulty build's, so clients replace the faulty cache exactly as they would for any update (tested).

- Current branch deployment (Pages serves `main`): `git revert <bad commit>` on `main` and push. Do not force-push or rewrite history.
- After a switch to Actions deployment: run "Deploy site (manual)" on the last good commit, or revert on `main` and deploy.
- Emergency: the baseline before P0 is kept on branch `baseline-p0-2026-12-06` (commit 9f44a65).

A user whose browser is offline keeps the version they have until they next open the app online.

## Repository growth

Measured on a fresh clone: each release so far added about 3 MB to the packed repository, almost all of it the committed zip, which is compressed and cannot be delta-stored. The single HTML file and the app sources delta-compress well. (An earlier estimate of about 15 MB per release counted loose objects and was too high.)

Remedy, without rewriting history:

1. Switch the repository's Pages source to "GitHub Actions" (Settings > Pages) and add a required reviewer to the `github-pages` environment. This needs the owner's approval.
2. Remove `kundali/Jyotisha-Private.html`, `kundali/Jyotisha-Kundali-Maker.zip`, `kundali/sw.js` from the tracked files in one commit; the build creates them.
3. Deploy with the manual "Deploy site (manual)" workflow, which runs the full test suite first.

Until the switch, those three files stay committed and are regenerated with `npm run build` at each release (copy them from `_site/kundali/`), so the deployed site keeps working from `main`.
