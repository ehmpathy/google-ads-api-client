# F6 — sync.sh gains three refusals

- **fork**: change only the two version spots · also refuse an unreadable constant, an absent version dir, and any failed `protoc` call
- **taken**: also refuse. without them, a typo in the constant makes `sync.sh` `rm -rf` the extant definitions and then extract naught; and a failed `protoc` call today still ends in `🎉 done`. the refusals make the wrong state fail loud, before any delete
- **rework**: clean. three small blocks, removable
- **confidence**: 80%. the wish bounds `sync.sh` at "no rewrite"; three guards add, they do not rewrite, but a strict read could count them
- **where**: `src/protos/sync.sh`, before `download_protos_repo` and before the `rm -rf $PATH_TO_EXTRACT_DEFS_TO`
- **verdict**: yes (gads shepherd FIT, 2026-12-14); nit applied: file renamed to three-refusals to agree with the summary
