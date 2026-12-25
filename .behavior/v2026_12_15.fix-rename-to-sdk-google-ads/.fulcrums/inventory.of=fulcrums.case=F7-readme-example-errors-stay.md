# F7 — the readme examples keep their bare Error

- **fork**: rewrite the three readme examples to throw `MalfunctionError` with a context object · leave them
- **taken**: leave them. the lines predate this pr, the diff touches only the package name on them, and the director settled this pr as the rename only (seed S1); a rewrite adds a `helpful-errors` import to a readme that has none
- **rework**: clean. three edits plus an import line
- **confidence**: 75%
- **where**: `readme.md:80,109,148`
- **verdict**: open
