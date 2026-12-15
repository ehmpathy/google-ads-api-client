# F5 — the prebuild handoff is yalc

- **fork**: `npx yalc publish` / `npx yalc add` · `npm pack` and an absolute tarball path
- **taken**: yalc. the consumer's own vision (its F2) names a yalc link, then a pin
- **rework**: clean. `npm pack` is one command; the text to the director changes
- **confidence**: 88%. yalc is not installed here; `npx` fetches it
- **where**: the text to the consumer's director (yield, outputs §4)
- **verdict**: yes (gads shepherd FIT, 2026-12-14): the consumer links 2.0.0 by yalc to build and test; its pr pins the published 2.0.0 when it merges
