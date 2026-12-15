# F21 — the sync integration test stands in for curl and protoc

- **fork**: run the real download and the real protoc in the test · stand in for them, and cite the real run
- **taken**: stand in. the real download is a ~100MB archive and the real protoc run is ~25 minutes, which no pr check can pay. the exception is documented inline in the test (`documented exception`, `real verification`), and the real run is this pr's own: the regen ran the real script three times, the last proved the index equal to the script's own sorted output
- **rework**: clean
- **confidence**: 75%
- **where**: `src/protos/sync.integration.test.ts`
- **verdict**: open
