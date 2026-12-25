# F4 — the extant private-name leak stays out of this pr

- **fork**: scrub the private repo name on `main` in this pr · catch it as a dream
- **taken**: the one `src` line is scrubbed in this pr (safe, one comment, no behavior; a level-3 review argued this pr is the package's public identity moment); the route files stay as a dream. the leak predates this pr (`src/consumer.contract.test.ts:20` and the prior route's files under `.behavior/v2026_12_14.fix-regen-at-api-v26/`), the pr is held to the rename (seed S1), and a scrub of the route files is a bulk rewrite of another route's record. git history keeps the name either way
- **rework**: clean. the route files keep the name; git history does either way
- **confidence**: 80%; the wish's public-repo bound argues to scrub on contact
- **where**: `.dream/v2026_12_15.fix.scrub-private-consumer-name.md`
- **verdict**: open
