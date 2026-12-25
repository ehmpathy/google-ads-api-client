# F1 — the first sdk-google-ads version is 2.0.0

- **fork**: continue the version line at 2.0.0 · reset to 1.0.0 under the new name
- **taken**: 2.0.0. `package.json` already reads 2.0.0 on `main`; the readme's migration note, the `Release-As: 2.0.0` footer of #8, and the downstream consumer's pin all say 2.0.0. a reset would make `sdk-google-ads@1.0.0` the v26 build while `google-ads-api-client@1.1.3` is the v11 build: two 1.x lines that mean opposite things
- **rework**: clean. one version string in `package.json`, the lockfile, and the readme
- **confidence**: 88%; low because a fresh name is a common moment to reset, and the commander may prefer it
- **where**: `package.json` `version`
- **verdict**: ruled yes, by the director on approval of 1.vision
