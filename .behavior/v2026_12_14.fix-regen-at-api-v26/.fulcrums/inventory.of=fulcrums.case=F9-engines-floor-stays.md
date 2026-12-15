# F9 — `engines.node` rises from `>=8.0.0` to `>=12`

- **fork**: leave the declared floor · raise it to the floor the runtime deps declare (`>=12`) · raise it to the `.nvmrc` major (22)
- **first taken**: leave it, as the wish and the vision never touch `engines`
- **verdict**: overturned by the gads shepherd (2026-12-15): raise it to the floor the deps declare, and name it in the 2.0.0 release notes. the `>=8` floor is false today: an install passes, then fails at runtime. no install that works today breaks, and a major is the moment. a higher floor, the `.nvmrc` major, is a later call
- **taken now**: `>=12`. the number was checked, not assumed: `google-auth-library@8.5.2`, `gaxios@5.0.2`, `gcp-metadata@5.0.1` each declare `>=12`; `protobufjs@7.6.6` declares `>=12.0.0`; `@grpc/grpc-js@1.7.1` declares `^8.13.0 || >=10.10.0`, so the first draft of this entry, which named grpc-js as the source of `>=12`, was wrong about the source and right about the number
- **rework**: clean. one line in `package.json` and its lock
- **confidence**: 90%
- **where**: `package.json` `engines`, `package-lock.json`, README `# migrating from 1.x to 2.0.0`
