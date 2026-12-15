# F1: shield generated code

## the fork
the 0.51.4 practices rewrite 572 generated files (`services-dir` 336, `relative-imports` 235,
`old-import-paths` 1), and each `sync.sh` regen reverts them. options:
- (a) accept the rewrites, and have `sync.sh` run `declapract apply` after each regen
- (b) move the generated tree under `src/protos/.generated/` and add a `**/.generated/**` skip to
  the three practices upstream
- (c) skip by the `// @generated` header upstream and leave the paths as they are

## taken: (b), and why
`.generated/` is already the house name for derived code (`lint/best-practice/biome.jsonc:18`, the
persist practices' `.gitattributes`). one name gets biome's skip, the diff fold, and the practice
skip. (a) leaves google's `services` renamed to `domain.operations`, which misnames the concept
and moves deep paths on every regen. (c) keeps paths stable, but biome would still lint and format
26MB of generated code under `src/protos/bindings`.

## rework: dirty, and why
the move touches 572 files plus `sync.sh`, its sandbox test, and `src/protos/index.ts`. a switch to
(c) after execution means a full move back.

## confidence: 78%, and why it is low
it rests on an upstream maintainer who takes the skip; that is not yet asked.

## where
`1.vision.yield.md` § what this builds (2), § why it works

## verdict
(open)
