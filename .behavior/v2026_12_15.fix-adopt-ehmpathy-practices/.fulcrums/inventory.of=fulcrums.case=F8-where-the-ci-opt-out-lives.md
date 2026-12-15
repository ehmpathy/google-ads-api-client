# F8: where the ci opt-out of credential-bound suites lives

## the fork
the director asked that credential-bound tests opt out in ci, with the reason in the config (seed S1).
the practice owns every test config ci reads: `jest.integration.config.ts` is an EXACT check (no
`.declapract.ts`), `jest.integration.env.ts` is base-equals-template, and the shared `.test.yml` reads
only `jest.integration.shards.jsonc`, which supports shards, not skips. options:
- (a) add a ci-only `testPathIgnorePatterns` entry + reason comment to `jest.integration.config.ts`
- (b) a repo-owned config module, `src/.test/optOutOfCi.ts`, declares each opted-out suite and its
  reason; each such suite gates itself on `CI`; a unit test keeps the list and the files in sync

## taken: (b), and why
(a) leaves a permanent `FIX_AUTOMATIC` row on `jest.integration.config.ts`, which breaks the wish's
"`declapract apply` leaves it in conformance", and the next apply would strip the line. (b) keeps the
plan clean, keeps the reason in one config beside the opt-out, and its test reds if a new test reads a
google ads credential without being declared.

## rework: clean, and why
one line in the jest config plus the removal of the gate in one test file.

## confidence: 75%, and why it is low
"the config" may have meant the jest config itself, and the director may accept a standing plan row for it.

## where
`src/.test/optOutOfCi.ts`, `src/.test/optOutOfCi.test.ts`, `src/index.integration.test.ts`

## verdict
(open)
