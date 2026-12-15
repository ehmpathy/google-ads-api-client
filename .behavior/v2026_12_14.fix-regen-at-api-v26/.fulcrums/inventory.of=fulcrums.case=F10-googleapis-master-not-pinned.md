# F10 — the googleapis download stays `master`, its commit recorded

- **fork**: pin the download to a commit (`archive/<sha>.zip`, a second constant beside the version) · keep `master` and record the commit the regen was cut from
- **taken**: keep `master`, record the commit (`6567f8c52f3efe3d02fa971c9233c2a0c7fca190`, 2026-12-14, in the README). a pin changes what `sync.sh` downloads and adds a second constant to keep in step with the first: a change to the script beyond the edits the director cleared, under the halt line (seed S1)
- **rework**: clean. one URL and one constant
- **confidence**: 65%. a version is stable once google ships it, so the day-to-day drift is small; a later fix to a v26 proto would still change the bindings
- **where**: `src/protos/sync.sh` `download_protos_repo`
- **verdict**: kept (gads shepherd, 2026-12-15): master, with the source commit in the readme
