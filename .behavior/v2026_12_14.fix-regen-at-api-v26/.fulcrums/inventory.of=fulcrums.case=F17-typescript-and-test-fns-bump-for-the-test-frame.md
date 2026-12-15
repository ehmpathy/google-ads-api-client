# F17 — typescript 4.4.3 → 4.9.5 and test-fns 1.17.1, for the given/when/then frame

- **fork**: bump typescript so `test-fns` (given/when/then, useThen) type-checks · keep jest's describe/it and dispute the peer rule
- **taken**: bump. the mechanic rule `rule.require.given-when-then` is a standard this repo's peer lane enforces; `test-fns@1.17.1`'s typings need instantiation expressions (ts 4.7+). ts 4.9.5 is the highest that `ts-jest@27.0.5` accepts (peer `<5.0`), and the build, the types check and all tests pass on it. no generated file changed
- **rework**: clean: a revert of two devDependencies and the test frame
- **confidence**: 70%: a typescript bump is a toolchain move the wish's bound does not name, though it stays inside the toolchain
- **where**: `package.json` devDependencies
- **verdict**: ruled: keep (shepherd), inside F1; the consumer build and types check on the link must pass before it is settled
