# F22 — the live no-credentials refusal is asserted by substring, not snapped

- **fork**: snapshot the live `CouldNotExtractGoogleAdsApiError` message with masked meta values · assert the stable parts (`UNAUTHENTICATED`, the header)
- **taken**: assert the stable parts. the live refusal's metadata (header values, binary trailers) is google's, varies by call, and would need a mask per key, so a snapshot would pin google's front-end, not this client. the unit layer snapshots the same message shape with fixed bytes (`GoogleAdsApiError.test.ts`, case 5)
- **rework**: clean
- **confidence**: 70%
- **where**: `src/index.integration.test.ts`
- **verdict**: open
