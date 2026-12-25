# F6 — the rename reads as absent while it is uncommitted

- **fork**: wait for the commit grant before the peer reviews · run the reviews on the working tree now
- **taken**: run now. the `since-main` diff the reviewers read holds committed work only, so `package.json` and `package-lock.json` (staged, uncommitted) read as absent; the commit is blocked by `no commit quota set`, a human grant
- **rework**: clean. commit, then re-arrive; the reviewer reads the real diff
- **confidence**: 90%
- **where**: `5.1` round i001, behavior-intent-coverage blocker.1
- **verdict**: open; resolves when the commit lands
