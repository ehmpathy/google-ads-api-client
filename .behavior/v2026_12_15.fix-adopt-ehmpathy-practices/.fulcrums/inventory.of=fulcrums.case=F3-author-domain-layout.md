# F3: author the domain layout

## the fork
`directory-structure-src` and `domain` raise 4 `FIX_MANUAL` items: there is no `src/contract`, no
`src/domain.objects` (+ `index.ts`), and no `src/domain.operations`. options:
- (a) move `src/auth/getAuthenticatedGoogleAdsApiGrpcTransport.ts` → `src/domain.operations/`,
  `src/errors/*` → `src/domain.objects/`, add `src/contract/sdk/index.ts`, and have `src/index.ts`
  re-export from them with the same names
- (b) leave the 4 `FIX_MANUAL` items open

## taken: (a), and why
the wish asks for conformance, and (b) leaves the plan unclean. `sdk-aws-s3/src` shows the target
shape. the root export-set diff proves no name moved.

## rework: clean, and why
there are four hand-written files and re-exports, with no caller outside `src/index.ts`.

## confidence: 82%, and why it is low
`src/protos` and `src/constants.ts` stay where they are; whether the practice accepts that is
untested until apply.

## where
`1.vision.yield.md` § what this builds (3)

## verdict
(open)
