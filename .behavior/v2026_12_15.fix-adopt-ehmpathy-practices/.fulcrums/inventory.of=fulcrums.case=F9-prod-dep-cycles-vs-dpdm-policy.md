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
(awaits the director)
