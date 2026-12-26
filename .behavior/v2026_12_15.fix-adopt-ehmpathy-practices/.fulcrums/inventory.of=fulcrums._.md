# inventory.of=fulcrums

| case | title | rework | status | confidence |
|---|---|---|---|---|
| [F1](./inventory.of=fulcrums.case=F1-shield-generated-code.md) | shield generated code: `.generated/` dir + upstream skip | dirty | best-guessed, open for review | 78% |
| [F2](./inventory.of=fulcrums.case=F2-wait-for-upstream-skip.md) | wait for the upstream skip release vs ship at 0.51.4 | clean | best-guessed, open for review | 70% |
| [F3](./inventory.of=fulcrums.case=F3-author-domain-layout.md) | author `src/{contract,domain.objects,domain.operations}` behind an unchanged root | clean | best-guessed, open for review | 82% |
| [F4](./inventory.of=fulcrums.case=F4-take-the-full-latest-toolchain.md) | take the full latest toolchain (ts 7, jest 30, biome, pnpm) in one pr | clean | best-guessed, open for review | 80% |
| [F5](./inventory.of=fulcrums.case=F5-deep-dist-paths-are-not-contract.md) | deep `dist/protos/bindings/**` paths are not public api | clean | best-guessed, open for review | 80% |
| [F6](./inventory.of=fulcrums.case=F6-integration-in-ci-with-real-keys.md) | run integration in ci with real google ads keys, not hermetic-only | clean | ruled: (b), ci opts out (director, S1) | — |
| [F7](./inventory.of=fulcrums.case=F7-generated-code-under-strictest.md) | generated code under `@tsconfig/strictest`: `ts_nocheck` vs a relaxed tsconfig | clean | best-guessed, open for review | 85% |
| [F8](./inventory.of=fulcrums.case=F8-where-the-ci-opt-out-lives.md) | where the ci opt-out of credential-bound suites lives | clean | best-guessed, open for review | 75% |
| [F9](./inventory.of=fulcrums.case=F9-prod-dep-cycles-vs-dpdm-policy.md) | 35 require cycles in prod deps vs the org dpdm policy | clean | ruled (S6): cured upstream by declapract-typescript-ehmpathy#861 (open); no repo change | — |
| [F10](./inventory.of=fulcrums.case=F10-mask-clocks-at-codegen.md) | timestamp-hook cure: mask clocks at codegen vs generate `.generated/` at build | clean | best-guessed (director offered both), open for review | 85% |
| [F11](./inventory.of=fulcrums.case=F11-release-2.0.1-not-2.0.0.md) | after the rename shipped 2.0.0, this pr releases 2.0.1 | clean | best-guessed, open for review | 90% |
| [F12](./inventory.of=fulcrums.case=F12-peer-review-scope-of-this-pr.md) | which peer-review asks sit inside this pr: pre-existing `sync.sh` design, the layout, the export pin, and the version key | clean | best-guessed, open for review | 80% |
