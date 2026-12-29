# Pre-launch audit · 28 December 2026

Live version audited: `d9ca311` (2026.12.28-p10), identical to `main`. Branch: `prelaunch-audit` (2026.12.28-p11). Not deployed.
The readable report with the release table is a separate document kept by the owner; this file lists how to repeat the evidence.

| Area | Command (from `dev/kundali`) | Result |
|---|---|---|
| Practice charts, names between clients, exports, reopen | `node tests/ui/practice.cjs` | 110 of 110 |
| Clock changes, BS and AD, layouts and PDF placement | `node tests/boundary/civil.cjs` | 48 of 48 |
| Seconds from a boundary | `tests/boundary/gen.py`, `run.cjs`, `validate.py` | 527 of 527, and 583 of 583 from a second seed |
| 240 births, Swiss Ephemeris with JPL-based files | `python3 tests/reference/validate.py <ephe>` | 237 within tolerance, 3 documented exclusions |
| 240 births, Skyfield with JPL DE421 and DE405 | `python3 tests/independent/validate.py <bsp,bsp>` | 237 within tolerance |
| Privacy trace | `node tests/ui/privacy.cjs` | 18 of 18 |
| Phone, errors, interrupted start, offline ZIP | `node tests/ui/phone.cjs` | 32 of 32 |
| Upgrade from live, offline restart, rollback | `node tests/ui/upgrade-live.cjs` | pass |
| Speed, four times slower processor | `THINK=15000 node tests/perf/phone.cjs` | see report |
| Existing suites | `npm test` and `tests/china`, `tests/quality` | pass |

Tools: Google Chrome for Testing 159, WebKitGTK (Safari engine), pyswisseph 2.10.03, Skyfield 1.55, IANA tzdata 2026f.
Pictures: `prelaunch/`.
