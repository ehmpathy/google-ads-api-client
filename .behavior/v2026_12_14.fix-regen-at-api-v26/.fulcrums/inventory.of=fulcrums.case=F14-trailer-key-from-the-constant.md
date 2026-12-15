# F14 — the trailer key comes from the constant, not from the generated type

- **fork**: build the key from `GOOGLE_ADS_API_VERSION` (the wish's one constant sets it), with a test that ties the constant to the generated types · derive it from `GoogleAdsFailure.typeName` (`…v26.errors.GoogleAdsFailure` → `…v26.errors.googleadsfailure-bin`), so the key cannot disagree with the types it decodes
- **taken**: the constant. the wish names it as the source of the trailer key, and the vision's aha is that one constant sets both. what the derived key buys, that the two cannot drift, a test now guards: `src/index.test.ts` asserts the generated `CustomerService` and `GoogleAdsFailure` carry the bound version's proto package, and a stale-version scan covers the bindings and the docs
- **rework**: clean. one function body in `GoogleAdsApiError.ts`; `sync.sh` keeps the constant for its directory
- **confidence**: 60%. the derived key is the safer shape at runtime, and a later pr may prefer it
- **where**: `src/errors/GoogleAdsApiError.ts` `asGoogleAdsFailureTrailerKey`
- **verdict**: open; reported to the director
