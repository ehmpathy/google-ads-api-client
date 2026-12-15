# F3 — the 2.0.0 bump in package.json, beside release-please

- **fork**: set `"version": "2.0.0"` on this pr (the wish) · leave it to release-please, via a `!` commit, to open its own release pr
- **taken**: both: the pr sets 2.0.0 and its title carries `!`. the wish asks for the bump on the pr, and the yalc build must say 2.0.0 for the consumer to pin it; release-please, on merge, reads the `!` and proposes 2.0.0 as well, so the two agree
- **rework**: clean. revert one line
- **confidence**: 80%. release-please v2 may open a release pr whose only change is the changelog; harmless, but a human may prefer the one path
- **where**: `package.json:3`, `.github/workflows/pr-release-on-main.yml`
- **verdict**: yes, with a note (gads shepherd FIT, 2026-12-14): release-please or the tag workflow owns the v2.0.0 tag; no human tags by hand beside a release pr that tags too
