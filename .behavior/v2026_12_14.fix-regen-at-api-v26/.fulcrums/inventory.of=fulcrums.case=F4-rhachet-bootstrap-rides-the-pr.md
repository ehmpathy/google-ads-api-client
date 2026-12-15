# F4 — the rhachet bootstrap rides this pr

- **fork**: commit the tree's uncommitted bootstrap (`rhachet*` devDeps, `ts-jest` 27.0.5, `skipLibCheck`, `.nvmrc`, `.agent/`, `.behavior/`) with the regen · split it to its own pr · leave it out
- **taken**: ride. `.nvmrc` is what `publish_on_tag.yml` reads for node (F2); `skipLibCheck` likely keeps `tsc` 4.4.3 from a red on newer `@types`; the route artifacts are this pr's own record
- **rework**: clean. drop the files from the commit
- **confidence**: 70%. the lock diff is ~25k lines and widens review; a human may want it split
- **where**: `package.json`, `package-lock.json`, `tsconfig*.json`, `.gitignore`, `.nvmrc`
- **verdict**: no drift on the shepherd's seam; stays the commander's call at the gate. `.nvmrc` and `skipLibCheck` are owed by the build either way (2026-12-14)
