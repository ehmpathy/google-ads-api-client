# S4: carry the 2.0.0 release through this pr

## .said
2.0.0 ships with your practices adoption. its new release path replaces the old release-please workflow that needs RELEASE_PLEASE_GITHUB_TOKEN, so no one sets that secret. carry the 2.0.0 release through your pr: once merged, the publish cuts 2.0.0 (main already reads version 2.0.0). name in your pr body the one commander act the new publish needs, if any.

## .settled
- no one sets RELEASE_PLEASE_GITHUB_TOKEN; the new release path replaces release-please
- after this pr merges, the publish cuts 2.0.0
- the pr body names the one commander act the new publish needs, if any

## .landed
- release config / version handling
- the pr body
