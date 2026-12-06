# P0 baseline, 6 December 2026

## Versions

| Item | Value |
|---|---|
| App | कुण्डली कक्ष `2026.12.06-ui6` |
| Repository | lokpokhrel11/jyotisha-darshan-public, `main` at `9f44a65a3c92cb4421eed3eb1a79fd333bcd86aa` |
| Course site | lokpokhrel11/jyotisha-darshan, `main` at `a139cb35259b5bf9d7ca7268fcfafeff6850ae39` |
| Course master | lokpokhrel11/jyotisha-darshan-master, `main` at `59c807acfb7f1b3e2ab03a0426f93eb8590b38c6` (one untracked folder, `test-results/`) |
| Service worker cache | `kundali-655f0814572c` |
| Ephemeris runtime | Swiss Ephemeris 2.10.03, sweph-wasm 2.6.9, Moshier mode |
| BS converter | nepali-date-converter 3.4.2 |
| Test browser | Chrome for Testing 153.0.8010.12, Playwright 1.63.0, Node 22.23 |

## Recoverable baseline

- Remote branches `baseline-p0-2026-12-06` in jyotisha-darshan-public (at 9f44a65) and jyotisha-darshan (at a139cb3). Tag pushes are refused by this environment's proxy, so branches are used instead.
- `main` is untouched. All P0 work is on branch `p0-dev`.
- Off-repository copies (git bundles of all three repositories and a tarball of the unversioned source folder with its build tools) were made in the working environment with SHA-256 checksums. They are not in the repository.

## Finding: the editable source was not version-controlled

The deployed `kundali/` folder is the app source itself (served as ES modules), but its build tools (`make_sw.py`, `build_single.py`) and every test lived only outside the repository. P0 moves the tools to `dev/kundali/tools` and the tests to `dev/kundali/tests`.

## Baseline test results

| Suite | Result |
|---|---|
| Regression, 240 births and 26 feature cases, Nepali and English | Expected files written from this baseline; a second run gave zero differences. The 240-birth Nepali output also matched the 1 December snapshot exactly. |
| Reference validation | 237 checked, 3 excluded (documented time-zone limitation), all within tolerance |
| Traditional validation | 10 of 10 pass |
| Interface checks | Time pickers, credits in three languages and 360 px layout pass |
| Security checks | 4 failures, all expected before P0.1 and P0.2: the key is written to localStorage when "remember" is ticked; it survives a reload; a stored key is not removed on load; key entry works inside a frame |
