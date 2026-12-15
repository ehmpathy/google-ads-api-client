# F20 — two prior shapes stay as on main

- **fork**: restyle them in this pr · leave them
- **taken**: leave. (1) `src/index.integration.test.ts` keeps its describe/it frame: every case there needs live credentials (F16) and this pr changes only two comment links in it. (2) the `Google Ads Api has reported the following failure:` header of `GoogleAdsApiError` keeps its casing: a caller may match it, and this pr is already a major for the message render
- **rework**: clean
- **confidence**: 70%
- **where**: `src/index.integration.test.ts`, `src/errors/GoogleAdsApiError.ts`
- **verdict**: open
