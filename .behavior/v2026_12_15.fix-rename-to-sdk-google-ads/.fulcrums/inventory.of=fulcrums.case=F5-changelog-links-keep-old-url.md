# F5 — the changelog's historical links keep the old repo url

- **fork**: rewrite the 1.x compare and commit links to `ehmpathy/sdk-google-ads` · leave them
- **taken**: leave them. they are a record of where each release was cut; github redirects the old url after the rename, and release-please will write new links from the new repo name
- **rework**: clean. one sed over `changelog.md`
- **confidence**: 90%; a "rename everywhere" read of the wish would rewrite them
- **where**: `changelog.md`
- **verdict**: open
