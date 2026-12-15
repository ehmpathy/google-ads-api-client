# F15 — the pr opens when the human grants the commit quota, not before

- **fork**: stop the route at 5.1 until the quota lands · drive the review to its verdict now, and open the pr the tick the quota is granted
- **taken**: drive the review now. the quota is a human grant (`git.commit.uses`), set after the 20:00 switch, and no lever of the driver's can set it. the wish's done gate "a pr is open, green" is therefore unmet at 5.1 by construction, and is closed by the commit, the push and the pr, which are the first acts after the grant
- **rework**: clean: nothing built depends on the order of the pr and the review
- **confidence**: 90%; low only on the clock of the grant
- **where**: `5.1.execution.from_vision.yield.md` todos
- **verdict**: open; the director grants the quota
