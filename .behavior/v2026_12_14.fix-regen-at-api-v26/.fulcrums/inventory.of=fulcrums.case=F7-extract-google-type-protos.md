# F7 — sync.sh extracts google/type, a fifth copy block

- **fork**: add a `google/type` extract block, same pattern as the four extant (api, rpc, longrunning, logging) · halt to the director as a `sync.sh` change beyond the listed edits · patch the one proto that needs it
- **taken**: add the block. v26 `services/incentive_service.proto` imports `google/type/money.proto` (1 of 939 protos; 0 of 734 at v11), so without it codegen fails on that file and F6's failed-protoc refusal stops the regen. the block is the same seven lines as its four siblings; it changes neither the codegen nor any export name, so it reads as a toolchain repair inside F1's bound, not a rewrite
- **rework**: clean. delete the block, and the `google/type` dir under `definitions/`
- **confidence**: 75%. the F1 list of cleared edits did not name it; a strict read of "a rewrite of sync.sh" could count any addition. flagged to the director in the 5.1 yield and the report
- **where**: `src/protos/sync.sh`, beside the other extract blocks
- **verdict**: kept (gads shepherd, 2026-12-15): inside the F1 bound, since a fifth extract block in the extant pattern and one explicit `Metrics` re-export change neither the codegen shape nor the 13 names. a future addition that does still halts
