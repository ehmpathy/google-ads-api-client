# F2: wait for the upstream skip release

## the fork
- (a) this pr waits until declapract-typescript-ehmpathy releases the `.generated` skip, then bumps to it
- (b) ship at 0.51.4 now with the `.generated/` move, and accept a plan that flags 572 generated files until the skip lands

## taken: (a), and why
the wish asks for a plan that leaves the repo in conformance; (b) cannot meet that, and the pristine
test (case=3) would red on its own adoption pr. the wait gates only the **merge**: execution runs at
0.51.4 alongside the upstream pr (with the in-repo move, the reconcile, and the layout), and the pin
bumps to the skip's release as the last step before merge.

## rework: clean, and why
if the wisher prefers (b), the in-repo work is the same; only the version pin and the release
timing change.

## confidence: 70%, and why it is low
the wisher may weigh a fast merge over a clean plan, and upstream timing is unknown.

## where
`1.vision.yield.md` § what is awkward

## verdict
(open)
