# Learning modules (Stage 3 structure, dormant)

Paid modules are written as a folder per module: `module.json` and one Markdown file per lesson, as in `template/`.

**Where to keep them.** Not in this repository, and not in the course repository: both are public on GitHub, and GitHub Pages serves every file to anyone. Keep paid modules in a private folder on your computer (or a private repository) and point the builder at it.

**Build.** `python3 tools/build_module.py PATH/TO/MODULE OUT_DIR` checks the module and writes:
- `OUT_DIR/<id>/index.html` and one HTML page per lesson, in the site's look, self-contained (styles inside each page), ready to paste or upload into a course platform or to share privately;
- `OUT_DIR/<id>.zip` with the same pages.
It refuses to write inside the site folders of this repository (only `dist-preview/` is allowed), so a paid page cannot be published by accident.

**Checks.** Each lesson needs both titles, objectives and sources; avoided spellings from `shared/glossary.json` fail the build; a lesson marked `interpretive: yes` must carry the line that traditional interpretation is not scientifically validated prediction (the builder adds it and checks it is there); `permissions.teacherMaterial` must be true before a module that cites class notes can leave draft.

**Launch** (only after the enquiry tracker's trigger): choose a platform from the Stage 3 plan, create the course there, upload or paste the built lessons, then put the platform's checkout link in `services-links.js` for the `member` or `cohort` service.
