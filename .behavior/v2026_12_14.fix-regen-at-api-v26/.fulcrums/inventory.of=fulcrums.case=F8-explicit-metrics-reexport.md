# F8 — an explicit re-export of `Metrics`

- **fork**: one explicit `export { Metrics } from './bindings/ads/common/metrics'` line in the generated index · skip the new `benchmarks_service` file from the index · alias the new one · halt as a sync.sh change
- **taken**: the explicit line, emitted by `build_export_index`. v26 adds `services/benchmarks_service.ts` with its own `Metrics` (open question q6, now settled: exactly one clash in 1051 bindings, `tsc` TS2308). `common/metrics`' `Metrics` is the v11 export, so it keeps the name; the new one stays reachable by its file path
- **rework**: clean. delete one `echo` line in `sync.sh`
- **confidence**: 80%. it is a named special case in a generated index; a later version may add another clash, and the build will say so (TS2308), loud. `Metrics` is not one of the 13 names the four leaves import
- **where**: `src/protos/sync.sh` `build_export_index`
- **verdict**: kept (gads shepherd, 2026-12-15): inside the F1 bound, since a fifth extract block in the extant pattern and one explicit `Metrics` re-export change neither the codegen shape nor the 13 names. a future addition that does still halts
