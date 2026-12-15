# F5: deep dist paths are not contract

## the fork
the move to `.generated/` shifts `dist/protos/bindings/**` → `dist/protos/.generated/bindings/**`.
- (a) treat deep paths as non-contract: the root export set is the public api
- (b) treat deep paths as contract, and keep them (which forces F1 to option c)

a second effect rides the move: `tsc` include globs skip dot-dirs (a scratch `tsc --listFilesOnly`
lists an imported `src/.generated/a.ts` and omits an unimported sibling). so a `.generated/` file
reaches `dist` only through an import. 123 of the 1174 binding files are not exported by
`src/protos/index.ts` (for example `google/api/apikeys/v2/*`). the root import graph reaches 1058
of the 1174 (`tsc --listFilesOnly` with `files: [src/index.ts]`), so 116 drop from `dist` as deep paths. none is in the root export set.

## taken: (a), and why
package.json has no `exports` field, the readme imports only from the root, and the consumer tests
(`src/index.test.ts`) pin root names. the sdk-google-ads rename that follows is breaking regardless.

## rework: clean, and why
a re-export shim at the old paths, or F1(c), restores them.

## confidence: 80%, and why it is low
an unknown consumer could deep-import, and the dot-dir effect drops some deep paths outright (today `dist/protos/bindings/google/api/apikeys/v2/` exists). neither is provable safe from this repo.

## where
`1.vision.yield.md` § open questions & assumptions; inventory I6

## verdict
(open)
