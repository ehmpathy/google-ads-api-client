# F19 — no `.acceptance.test.ts` lane for this library

- **fork**: add acceptance tests for the journeys · cover them where they are: the unit, hermetic and contract tests, with the consumer's leaf tests on the link as the done gate
- **taken**: no new lane. this package is a library; its journeys are a call to google (credentialed, F16), a decode (`GoogleAdsApiError.test.ts`, snapshots), the consumer's request shapes (`consumer.contract.test.ts`), and the regen script (`sync.integration.test.ts`, snapshots). an acceptance harness would repeat those with no new proof, and the repo has no acceptance config
- **rework**: clean to add later
- **confidence**: 65%
- **where**: `5.3.verification.yield.md`
- **verdict**: open
