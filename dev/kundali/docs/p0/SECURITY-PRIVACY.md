# Security and privacy assessment (P0.1, P0.2, P0.8)

Status as of 6 December 2026, branch `p0-dev`. This records what the P0 changes do, what they do not do, and what remains.

## 1. The API key (P0.1)

What changed:

- The key is held only in the key field of the open page. It is never written to localStorage, sessionStorage, IndexedDB, cookies, the case record, the exported case file or the console.
- A key saved by an older version (`localStorage['jyotisha-kundali-anthropic-key']`) is deleted the first time the new version loads.
- The "remember the key on this device" box is removed. A note under the field says the key is kept only while the page is open.
- The field is cleared when the page is hidden for navigation or reload (`pagehide`).
- An error from the API shows a fixed message; it never echoes the key.

Tested by `tests/ui/run.cjs` (security group). Limits:

- The browser's own password manager may offer to save the field because it is a password input. That store belongs to the browser, not the app, and the app cannot prevent the offer. The field uses `autocomplete="off"`, which some browsers ignore for password fields.
- While the page is open, any script running on the same origin can read the field. See section 4.

## 2. What the optional photo reading sends

Nothing leaves the device unless the person chooses a photo, enters their own key, ticks the consent box and presses the read button. The consent box is new in P0 and is cleared each time a new photo is chosen.

| Sent to | Content |
|---|---|
| `https://api.anthropic.com/v1/messages` (Anthropic, under the key owner's own account terms) | The chosen photo, re-encoded as JPEG at quality 0.88 and scaled so its longer side is at most 1600 px; fixed reading instructions (the prompt in `photo.js`); the model name; a token limit. Headers: the key in `x-api-key`, the API version, and the header that allows a direct browser request. |

Not sent: the birth form, the chart, the place, the name, the case record, or any earlier photo. A test intercepts the request and checks this.

Whatever is written on the photo itself (a name, a birth date, a place) is sent as part of the image. The app cannot remove it. The interface already asks the user to obtain the chart owner's consent before sending a client's चिना.

Anthropic's handling of the request is governed by the key owner's agreement with Anthropic, not by this app.

## 3. Browser storage audit

| Store | What the app keeps | Birth information? |
|---|---|---|
| localStorage | Language (`jyotisha-kundali-lang`), theme, chart style | No |
| sessionStorage | Nothing | No |
| IndexedDB, cookies | Nothing | No |
| Cache Storage (service worker) | The app's own files for offline use | No |
| Files the person saves | The case file (JSON) and printouts, only when the person chooses to save | Yes, by the person's choice |

A test fills in a birth, calculates, runs a चिना check and then searches every store for the date, time and place.

Local-only storage does not guarantee confidentiality. Anyone with access to the unlocked device or browser profile, a browser extension, malware, a shared computer, synced browser data, or saved files and printouts can expose birth information. The app reduces what it keeps; it cannot protect the device.

## 4. Shared-origin residual risks

The public site, the course site (`/jyotisha-darshan/`) and the app (`/jyotisha-darshan-public/kundali/`) are all served from `https://lokpokhrel11.github.io`. Browsers treat these as one origin. Any GitHub Pages site published from another repository of the same account would also share it.

| Risk | After P0 | Mitigation in place | Remaining exposure |
|---|---|---|---|
| A same-origin page reads a stored API key | Removed: nothing is stored | Key in memory only | None from storage |
| A same-origin script reads the key while the app is open and a key is typed | Possible | No third-party scripts on covered pages; key entry disabled when framed | A script running on the origin (through a compromised account, a bad commit, or a future third-party script) can read the open page's DOM, including the field, or replace the app's code |
| A same-origin page frames the app and reads it | Possible in principle | Key entry and photo reading are disabled inside any frame | The framing guard is a convenience: same-origin script can read or alter the framed page directly, so it does not stop a determined same-origin attacker |
| A cross-origin site frames the app (clickjacking) | Possible | Key entry disabled when framed | The rest of the app can still be framed; there is nothing sensitive to click in it |
| A same-origin page reads or clears language, theme or chart-style settings | Possible | Low value | Accepted |
| A same-origin page unregisters or replaces the app's service worker | Possible | Service worker scope is the app folder | A same-origin script could interfere with offline use |
| Account or repository compromise | Possible | None in the app | Recommend two-factor authentication, branch protection on `main`, and reviewing deploy access |
| DOM injection through a course-site page | Low | The site search escapes text before inserting HTML | 123 `innerHTML` assignments across the three repositories were not individually audited |

The move to a separate origin is deferred. It should be reconsidered when any of these is introduced: a third-party script on any same-origin page, sensitive records kept in the browser, user accounts, server-side services, payments, or any capability that changes this model.

## 5. Content Security Policy

The app already sets a restrictive policy in a meta element:

`default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self' data:; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' https://api.anthropic.com; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'`

Evaluation:

- It blocks inline and third-party script, third-party connections other than the Anthropic API, and plugins. `'wasm-unsafe-eval'` is required by the ephemeris.
- `img-src data:` is needed for the photo preview and chart export.
- Further tightening considered: `require-trusted-types-for 'script'` would need the app's `innerHTML` uses to be rewritten; recorded for later, not done in P0 to avoid broad interface changes.
- The policy protects only the app page. The public site and course site pages have no policy (48 pages across the three repositories) and 105 inline scripts. Adding policies there needs those inline scripts moved to files first; recorded as a follow-up.

## 6. What GitHub Pages can and cannot do

GitHub Pages does not let a site set its own HTTP response headers ([community discussion](https://github.com/orgs/community/discussions/54257)). So:

| Protection | Possible on GitHub Pages? | Status |
|---|---|---|
| CSP via meta element | Yes | In place on the app |
| CSP `frame-ancestors` (block framing) | No: browsers ignore it in a meta element, and the header cannot be set ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors), [Chrome Lighthouse](https://developer.chrome.com/docs/lighthouse/best-practices/clickjacking-mitigation)) | Replaced by the in-app framing guard, which is weaker |
| `X-Frame-Options` | No (header only) | Not available |
| `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Embedder-Policy` | No (header only) | Not available |
| `Referrer-Policy` | Yes, via meta element | `no-referrer` in place on the app |
| HTTPS | Yes, enforced by github.io | In place |
| A separate origin | Yes, with another account or organization, or a custom domain | Deferred |

The live headers could not be inspected from this environment (the network proxy refuses github.io), so this table relies on GitHub's documented behaviour, not a measurement.

## 7. Script policy coverage (P0.8)

`dev/kundali/tools/check_script_policy.cjs` scans every HTML, JS, CSS and SVG file in the repositories given and fails on: an external `<script src>`, an external script preload, an external frame or embed, an external static or dynamic `import`, `importScripts` or worker from another origin. It reports for review: script elements created in code, `eval` or `new Function`, external `fetch` other than the Anthropic API, and stylesheets from hosts other than Google Fonts. It lists inline scripts, inline event handlers, pages without a CSP and `innerHTML` assignments for information.

CI runs it on every push over three repositories: jyotisha-darshan-public, jyotisha-darshan and jyotisha-darshan-master. Result on 6 December: 0 violations, 0 to review.

Not covered:

- lokpokhrel11/Sattva-Intelligence.ai, and any other repository of the account that has GitHub Pages turned on. Whether it publishes to the same origin could not be checked from here.
- Scripts injected at run time (browser extensions, a compromised account, the hosting platform).
- Third-party resources that are not scripts but can still affect a page (the Google Fonts stylesheet on the course site can change fonts and layout, not run script).

Checking HTML script tags alone does not protect against script injection; this check is one layer.
