# F8 — the hand tag owns the version

- **fork**: the hand-pushed `v2.0.0` tag publishes, as #8 planned · release-please opens a release pr and its merge tags
- **taken**: the hand tag. `package.json` reads 2.0.0 already (hand-set in #8 with `Release-As: 2.0.0`), release-please has no token (run 49513522951), and `publish_on_tag.yml` publishes on any `v*` tag. if release-please later opens its own 2.0.0 pr, it is closed so the version is not tagged twice. not verified against release-please's actual behavior on this repo: it never ran here since #8
- **rework**: clean. a line in the commander's list
- **confidence**: 70%
- **where**: commander list step 4
- **verdict**: open
