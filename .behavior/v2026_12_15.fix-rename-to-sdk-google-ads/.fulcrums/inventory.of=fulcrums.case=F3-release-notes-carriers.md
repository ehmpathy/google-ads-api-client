# F3 — the release notes ride three carriers

- **fork**: rely on release-please to write the 2.0.0 notes from the commit · write a 2.0.0 section into `changelog.md` by hand · put the notes in the pr body for the commander's hand tag (`gh release create v2.0.0 --notes-file`)
- **taken**: (a) the squash commit carries `BREAKING CHANGE: the package is renamed from google-ads-api-client to sdk-google-ads …`, so release-please renders it if its token returns before the release; (b) the readme names the old package at the top; (c) the pr body holds the release-notes block the commander publishes with the tag. a hand-written `changelog.md` section is not taken: release-please would write a second 2.0.0 section once its token returns
- **why open**: release-please failed on `main` 2026-12-15 (`Input required and not supplied: token`), so today the tag is by hand and no tool writes notes
- **rework**: clean. move the text between carriers
- **confidence**: 70%; three carriers for one message is heavy, and the commander may prefer one
- **where**: commit body, `readme.md`, pr body
- **verdict**: open
