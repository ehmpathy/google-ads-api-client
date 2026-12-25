# S6: F9 — a check that walks node_modules is the defect

## .said
F9 cycles: the 35 cycles sit inside protobufjs, grpc-js, and google-auth-library, not our code, so a check that walks node_modules is the defect. read whether the dpdm config skips node_modules (.dpdmrc.yaml vs the practice template) and whether the live declapract tree fix-dep-cycle-check-scope cures it; report which, with the line. drive on.

## .settled
- the cycle check's scope, not this repo's deps, is the defect
- the driver reads .dpdmrc.yaml vs the practice template, and the live declapract tree fix-dep-cycle-check-scope
- the driver reports which cures it, with the line

## .landed
- F9 verdict; overruled by the commander: narrow per-package excludes until #861 ships
