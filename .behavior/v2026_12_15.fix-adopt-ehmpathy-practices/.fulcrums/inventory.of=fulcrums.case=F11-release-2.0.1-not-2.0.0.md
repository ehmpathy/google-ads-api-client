# F11: after the rename shipped 2.0.0, this pr releases 2.0.1

## .the fork

this pr was to carry the 2.0.0 release. the rename pr (#14) merged first and published
`sdk-google-ads@2.0.0`, tagged `v2.0.0`. keep `package.json` at 2.0.0, or bump it.

## .taken, why

bump to 2.0.1. please-release takes `package.json` as set when it reads above the last
`chore(release)` commit (v1.1.3); at 2.0.0 it would propose `v2.0.0` again, and both the tag and
the npm publish of a version that already exists would fail. the adoption is a `fix`, so a patch.

## .rework, why

clean: one line in `package.json`.

## .confidence, why low

90%: a commander may prefer 2.1.0 to mark the toolchain change; that is the same one-line edit.

## .where

`package.json` `version`.
