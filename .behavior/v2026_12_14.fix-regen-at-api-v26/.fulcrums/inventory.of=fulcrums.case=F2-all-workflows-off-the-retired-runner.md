# F2 — all three workflows move off the retired runner

- **fork**: fix only `publish_on_tag.yml` (as the wish names) · fix all three
- **taken**: all three. the done gate needs a green pr, and `ci_on_commit.yml` runs on `ubuntu-20.04`, which github retired 2025-04-15; its jobs never start. `pr-release-on-main.yml` is the release-please path to the tag, same runner
- **rework**: clean. revert a workflow file
- **confidence**: 90%. the wish names one file, but its own done gate cannot pass without the second
- **where**: `.github/workflows/{ci_on_commit,pr-release-on-main,publish_on_tag}.yml`
- **verdict**: yes (gads shepherd FIT, 2026-12-14): all three workflows, else the pr cannot go green

- **found at the pr, 2026-12-15**: the repo's policy requires every action pinned to a full-length commit SHA, so `@v4` was refused on the first run. all four actions are pinned now (checkout, setup-node and cache at their latest v4, release-please-action at its latest v2, each with the tag in a comment). the pin is a floor for a later bump, not a rule of this pr
