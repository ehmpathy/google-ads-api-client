# fulcrums — fix-rename-to-sdk-google-ads

| case | title | rework | status | confidence |
|---|---|---|---|---|
| F1 | the first `sdk-google-ads` version is 2.0.0, not a reset to 1.0.0 | clean | ruled: yes | 88% |
| F2 | `npm deprecate` on the old name is named in the pr as a commander act | clean | ruled: yes | 85% |
| F3 | the release notes ride three carriers: the commit's breaking-change footer, the readme, and a release-notes block in the pr body for the hand tag | clean | open | 70% |
| F4 | the src comment leak is scrubbed here; the route files keep it, as a dream | clean | open | 80% |
| F5 | the changelog's historical links keep the old repo url | clean | open | 90% |
| F6 | the rename reads as absent while uncommitted | clean | open | 90% |
| F7 | the readme examples keep their bare Error | clean | open | 75% |
| F8 | the version has one owner: the hand tag; release-please's own 2.0.0 pr, if it opens, is closed | clean | open | 70% |
| F9 | proof of the rename stops at the name contract test | clean | open | 70% |
| F10 | no credentialed google call is added for a rename | clean | open | 78% |
