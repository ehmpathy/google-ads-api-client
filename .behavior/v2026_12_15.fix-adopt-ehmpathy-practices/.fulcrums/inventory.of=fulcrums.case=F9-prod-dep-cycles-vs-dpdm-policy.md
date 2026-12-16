# F9: require cycles in prod deps vs the org dpdm policy

## the fork
`test:lint:cycles` (dpdm, `exclude: []`) finds 35 require cycles, all inside prod dependencies this
repo had before the adoption, and none in its own code:

| package | cycles | how it is reached |
|---|---|---|
| protobufjs@7.6.6 | 31 | `@grpc/grpc-js` `channelz.js` → `@grpc/proto-loader` → `protobufjs` |
| @grpc/grpc-js@1.7.1 | 2 | e.g. `experimental.js` → `load-balancer-outlier-detection.js` |
| google-auth-library@8.5.2 | 2 | `crypto/crypto.js` → `crypto/browser/crypto.js`; `pluggable-auth-client.js` → `pluggable-auth-handler.js` |

`.dpdmrc.yaml` (org policy `rule.forbid.dpdm-exclude-change`) says a prod-dependency cycle is never
excluded: "dispatch the fix upstream or replace the dependency". options:
- (a) three per-package exclude entries, each commented with its cycles, plus an upstream dispatch
- (b) replace or upgrade the grpc stack: a breaking change to the transport the public api returns, out of this pr's scope
- (c) leave `test:lint` red until upstream fixes land

## status
the driver drafted (a); the edit was refused as a policy change that only the org may make. no
workaround was attempted. the pr ships with `test:lint:cycles` red until the director rules.

## rework: clean
three yaml lines, either way.

## verdict
the director ruled (seed S6): a check that walks node_modules is the defect, not this repo. read, 2026-12-15:

- **the config does not skip node_modules, by design.** `.dpdmrc.yaml:18` reads `exclude: []`, byte-equal (sans comments) to the 0.51.4 template `lint/best-practice/.dpdmrc.yaml:18`, whose comment states it walks node_modules on purpose. so no repo-side config cures it, and an exclude entry is the wrong cure
- **the live tree `declapract-typescript-ehmpathy.beav.fix-dep-cycle-check-scope` cures it** (PR ehmpathy/declapract-typescript-ehmpathy#861, OPEN). it keeps the walk and changes the gate: `src/practices/lint/best-practice/package.json:14` runs dpdm with `--no-circular --output .temp/dpdm.cycles.json`, then `node .dpdm/grade.cycles.cjs --report .temp/dpdm.cycles.json`, which fails only on a cycle with a file in the repo own source
- **proof on this repo:** that dpdm call plus that grader, run read-only from the fix tree → `src: 0 cycles`, all 35 F9 cycles under `deps, not graded` (grpc-js 2, protobufjs 31, google-auth-library 2), exit 0
- **so:** no change in this pr. once #861 releases, this repo bumps to it and `test:lint:cycles` goes green on the next apply
