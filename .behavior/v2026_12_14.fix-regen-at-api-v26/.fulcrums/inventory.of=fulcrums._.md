# fulcrums — fix-regen-at-api-v26

| case | title | rework | status | confidence |
|---|---|---|---|---|
| F1 | the constant lives in `src/constants.ts`; `sync.sh` greps it | clean | ruled: yes | 85% |
| F2 | all three workflows move off `ubuntu-20.04`, not only `publish_on_tag.yml` | clean | ruled: yes | 90% |
| F3 | the 2.0.0 bump lands in `package.json` on this pr, beside release-please | clean | ruled: yes | 80% |
| F4 | the tree's rhachet bootstrap (devDeps, `skipLibCheck`, `.nvmrc`) rides this pr | clean | ruled: commander's call at the gate; `.nvmrc` + `skipLibCheck` owed | 70% |
| F5 | the prebuild handoff is `yalc`, not a packed tarball | clean | ruled: yes | 88% |
| F6 | `sync.sh` gains three refusals (unreadable constant, absent version dir, failed protoc) | clean | ruled: yes | 80% |
| F7 | `sync.sh` extracts `google/type` (a fifth copy block, for `money.proto`) | clean | ruled: kept, inside the F1 bound | 75% |
| F8 | `sync.sh` re-exports `Metrics` from `common/metrics` explicitly (v26 adds a second `Metrics`) | clean | ruled: kept, inside the F1 bound | 80% |
| F9 | `engines.node` rises to `>=12` | clean | ruled: overturned, applied | 90% |
| F10 | the googleapis download stays `master`, its commit recorded | clean | ruled: kept | 65% |
| F11 | `sync.sh` is not made atomic (the download is now checked) | clean | best-guessed, reported | 70% |
| F12 | the export guard stays the consumer's names, not a snapshot of every name | clean | best-guessed, reported | 65% |
| F13 | the repo's readme becomes `readme.md` | clean | best-guessed, reported | 75% |
| F14 | the trailer key comes from the constant, not from the generated type | clean | best-guessed, reported | 60% |
| F15 | the pr opens when the human grants the commit quota, not before | clean | open | 90% |
| F16 | the prior `it.skip` on the keyword-ideas integration test stays | clean | ruled: keep | 65% |
| F17 | typescript 4.4.3 → 4.9.5 and `test-fns` 1.17.1, so the tests use given/when/then | clean | ruled: keep; the 1.0.1B consumer build and types check on the link must pass before it counts as settled | 70% |
| F18 | the tests that touch the filesystem move to a hermetic integration lane (`test:hermetic`, ci `test_hermetic`) | clean | ruled: keep | 80% |
| F19 | no `.acceptance.test.ts` lane for this library | clean | open | 65% |
| F20 | two prior shapes stay as on main (the integration test's frame, the `Google Ads Api` header casing) | clean | open | 70% |
| F21 | the sync integration test stands in for curl and protoc, with the exception documented | clean | open | 75% |
| F22 | the live no-credentials refusal is asserted by substring, not snapped | clean | open | 70% |
| F23 | four snapshot-style nitpicks stay (codegen-failure shape, decode reason hint, escaped quotes, old message text) | clean | open | 70% |
