# F1 — where the version constant lives, and how sync.sh reads it

- **fork**: (a) `src/constants.ts` exports it, `sync.sh` greps the one line · (b) `sync.sh` holds it, a ts file is generated from it · (c) a `version.json` both read
- **taken**: (a). the wish names a ts constant that sets the shell's two spots and the trailer key; (a) keeps the ts source of truth and exports it, so the consumer's sunset guard can read the bound version from the package
- **rework**: clean. one new file, one grep line; moving it is a rename
- **confidence**: 85%. the grep reads a ts line with a shell pattern, which is brittle to a reformat; the refusal in F6 makes a miss loud
- **where**: `src/constants.ts`, `src/protos/sync.sh:31`, `src/errors/GoogleAdsApiError.ts:51`
- **verdict**: yes (gads shepherd FIT, 2026-12-14). the listed sync.sh edits are repairs inside the bound; the halt line stands (seed S2)
