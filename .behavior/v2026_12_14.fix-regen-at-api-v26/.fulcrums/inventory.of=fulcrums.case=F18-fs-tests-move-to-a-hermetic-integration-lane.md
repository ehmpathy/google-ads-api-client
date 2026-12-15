# F18 — the tests that touch the filesystem move to a hermetic integration lane

- **fork**: leave them in `test:unit` and dispute the rule (they are hermetic: a sandbox, stubs, no network) · move them to `*.integration.test.ts`, with an own script and ci job so they still gate every pr
- **taken**: move. the mechanic rule names the filesystem a remote boundary, with no carve-out for a hermetic one. the three files (`sync.integration.test.ts`, `staleVersion.integration.test.ts`, `constants.integration.test.ts`) need no credentials, so `npm run test:hermetic` runs them alone (the credentialed `index.integration.test.ts` is excluded), is part of `npm test`, and is the `test_hermetic` job in `ci_on_commit.yml`. no coverage is lost
- **rework**: clean
- **confidence**: 80%
- **where**: `package.json` scripts, `.github/workflows/ci_on_commit.yml`
- **verdict**: ruled: keep (shepherd)
