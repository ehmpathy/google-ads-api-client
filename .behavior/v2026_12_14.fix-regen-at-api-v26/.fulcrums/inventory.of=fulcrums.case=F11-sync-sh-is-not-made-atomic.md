# F11 — `sync.sh` is not made atomic

- **fork**: extract and generate into a temp dir, then swap on success; check every `mkdir` and `cp` in the extract blocks · leave the script's order: it clears `definitions/` and `bindings/`, then extracts and generates
- **taken**: leave the order. the three refusals sit before the first `rm -rf` where they can (the constant, the version dir), and a codegen failure exits 1 with no `done`, with git as the recovery (both dirs are tracked). a temp-dir swap and a check on every copy change how the script runs end to end: a rewrite-scale change under the F1 halt line (seed S1), so it is for the director and the shepherd, not for a regen pr
- **in bound, done**: the download is checked now (`curl --fail`, `unzip`, a `MalfunctionError` and exit 1), since flipping `SKIP_DOWNLOAD` to run by default made an unchecked download a hazard this change created; the index is sorted (`LC_ALL=C sort`), so a rerun gives the same file
- **rework**: clean to add later, as its own change. confidence that leaving it is right for this pr: 70%
- **where**: `src/protos/sync.sh` `extract_protos_from_repo` copy blocks, `generate_typescript_from_protos`
- **verdict**: open; reported to the director
