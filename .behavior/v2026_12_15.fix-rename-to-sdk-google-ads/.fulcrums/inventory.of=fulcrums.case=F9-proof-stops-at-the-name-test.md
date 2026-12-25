# F9 — proof of the rename stops at the name contract test

- **fork**: add a pack-metadata snapshot, a tarball install test, a `keywords` entry for the old name, and a repo-side check of the commander's order · stop at `src/package.contract.test.ts`
- **taken**: stop there. the test pins the name across manifest, urls, lockfile, and readme in the unit lane. a tarball install is 29 MB a run; a pack snapshot moves with every regen; an old-name keyword adds a hit the test pins at two; the commander's order is an act on github and npm that no repo file can check, so the pr body is its carrier. the deprecate text is stated once per carrier, each a copy of the vision §5 line
- **rework**: clean. each guard is an additive test
- **confidence**: 70%
- **where**: `src/package.contract.test.ts`
- **verdict**: open
