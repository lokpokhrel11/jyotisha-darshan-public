# Source code and how to build it

Every published version of Kundali Kaksha has a tag in this repository: `kundali-<version>`, for example `kundali-2026.12.29-p16`. The version is shown in the case record and in `version.json`. The tag holds the complete source of the website app, the offline page `Jyotisha-Private.html` and `Jyotisha-Kundali-Maker.zip`.

## The app

Needs git, Python 3.11 or later and Node 22.

```sh
git clone --branch kundali-<version> https://github.com/lokpokhrel11/jyotisha-darshan-public.git
cd jyotisha-darshan-public
npm --prefix dev/kundali ci
npm --prefix dev/kundali run build
```

The site is written to `_site/`. Two builds of the same commit give the same bytes; `_site/kundali/SHA256SUMS` lists every file. The app's own JavaScript is served as written, without minifying.

## The calculation engine

`assets/v2/vendor/wasm/swisseph.wasm` is Swiss Ephemeris compiled to WebAssembly by sweph-wasm. The three engine files are the ones in the npm package `sweph-wasm@2.6.9`, unchanged.

| Part | Exact version |
|---|---|
| sweph-wasm | tag `v2.6.9`, commit `aecf87e` |
| Swiss Ephemeris C source | commit `fa78b5065810fa9077e96475e33decb8f3ecd61c` (2.10.03 and 65 commits) |
| Compiler | Emscripten 4.0.14 |
| Result | SHA-256 `b8edc953c490d073f542fce22a9d50df85169fbb2e5e6573ec064df9d0bf622d` |

A copy of both source trees is kept in `dev/kundali/third-party/engine-source.tar.xz`, so the source stays available if either project moves. To rebuild the engine and compare it with the shipped file:

```sh
git clone https://github.com/emscripten-core/emsdk.git && cd emsdk
git checkout 4.0.14 && ./emsdk install 4.0.14 && ./emsdk activate 4.0.14 && source ./emsdk_env.sh && cd ..
dev/kundali/tools/rebuild_engine.sh /tmp/engine
```

The last line reads `SAME` when the rebuilt engine is byte for byte the shipped one. GitHub runs this check in `.github/workflows/engine-rebuild.yml`. It passed on 28 December 2026. Other Emscripten versions give a working engine with different bytes.

The wrapper `ephemeris.mjs` is built from the TypeScript in the same tag with `npm install && npm run build` (Rollup). That project does not pin its build tools, so its output may differ in form.

## The place lists

`birthplaces.json` and `birthplaces-world.json` are filtered GeoNames records and are kept here in the form the app edits and reads. `dev/kundali/tools/build_nepal_places.mjs` ties the Nepal records to their local level.
