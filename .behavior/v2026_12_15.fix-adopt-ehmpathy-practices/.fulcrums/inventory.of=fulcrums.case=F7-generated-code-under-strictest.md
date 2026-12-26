# F7: generated code under `@tsconfig/strictest`

## the fork
ts 7 with the practice tsconfig reports 859 errors in 286 generated files (`noUncheckedIndexedAccess`;
`appendix/tsc7.generated.strictest.txt`). options:
- (a) `sync.sh` passes `--ts_opt ts_nocheck`, so protobuf-ts writes `// @ts-nocheck` atop each generated file, then regen at v26
- (b) set `noUncheckedIndexedAccess: false` in `tsconfig.json`
- (c) post-process the generated code to add `!` at each index site

## taken: (a), and why
it is a codegen flag the generator ships for this exact case (`@protobuf-ts/plugin/build/our-options.js:153`),
it survives every regen, and it scopes the relaxation to generated code. measured: 0 errors in generated
code, and the hand-written code stays strict (2 real errors surface, in `GoogleAdsApiError.ts:34-35`).
(b) weakens the hand-written code, and the practice owns `tsconfig.json`, so `declapract plan` would
flag it. (c) is a hand edit of generated code, which case 3's pristine guard forbids.

## rework: clean, and why
it is one flag in `sync.sh` and a regen.

## confidence: 85%, and why it is low
`@ts-nocheck` stops tsc from checking the generated internals. consumer-facing types are still checked
at each use site (`src/consumer.contract.test.ts`), but a protobuf-ts internal type bug would no longer
red here.

## where
`1.vision.yield.md` § what this builds (3); case 1 `[t4]`

## verdict
(open)
