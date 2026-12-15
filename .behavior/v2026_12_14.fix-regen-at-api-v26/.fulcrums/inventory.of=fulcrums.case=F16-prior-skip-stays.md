# F16 — the prior `it.skip` on the keyword-ideas integration test stays

- **fork**: remove the skip (the test then needs live creds and a keyword call that google may change) · leave the skip, as on `main`
- **taken**: leave it. it is on `main` at the same line, untouched by this pr, and every test in that file needs live google credentials, which the shepherd ruled need not gate this pr
- **rework**: clean
- **confidence**: 65%: the gate says zero skips, with no carve-out for a prior one
- **where**: `src/index.integration.test.ts:74`
- **verdict**: ruled: keep (shepherd): on main, needs live credentials; a dream catches the credentialed run
