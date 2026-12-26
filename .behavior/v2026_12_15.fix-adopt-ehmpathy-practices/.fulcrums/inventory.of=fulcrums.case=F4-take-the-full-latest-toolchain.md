# F4: take the full latest toolchain

## the fork
"latest" brings typescript 4.9.5 → 7.0.2, jest 27 → 30, eslint/prettier → biome, and npm → pnpm. options:
- (a) take all of it in this pr
- (b) adopt at latest, but split the toolchain jumps into followup prs

## taken: (a), and why
(b) cannot reach a clean plan (each floor is a `minVersion` check), and the wish names latest.

## rework: clean, and why
the toolchain files are all declapract-owned and replaceable; no hand code depends on them.

## confidence: 80%, and why it is low
measured in scratch: the generated tree fails ts 7 + `@tsconfig/strictest` with 859 errors, all
`noUncheckedIndexedAccess`; F7 clears them. what is still unmeasured is jest 30 + swc on the extant
tests, and biome on the 6 hand-written files.

## where
`1.vision.yield.md` § evaluation (cons), § what is awkward

## verdict
(open)
