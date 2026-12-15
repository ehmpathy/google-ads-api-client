# F13 — the repo's readme becomes `readme.md`

- **fork**: leave `README.md`, as an extant file this pr does not own · rename it `readme.md`, as the mechanic's file-name rule asks
- **first taken**: leave it
- **overturned by a reviewer's argument**: the rule forbids editing a shouted readme, not only creating one, and this pr edits the file (the development section, the migration note, the version links). the violation is the edit, so a rename is the only way to edit it lawfully
- **taken now**: `git mv README.md readme.md`; git reads it as a rename with edits. npm and github pick up `readme.md` the same; `package.json` `files` names `/dist` only, and nothing in the repo names `README.md` (grepped: `package.json`, workflows, `src`, jest configs, ignores)
- **rework**: clean. `git mv readme.md README.md`
- **confidence**: 75%
- **where**: the repo root
- **verdict**: open; reported to the director
