# F12: which peer-review asks sit inside this pr

## the fork

the architecture peer review (r011) asked for five redesigns of code and tests this pr did not
write, or wrote to a practice's layout. each is sound as a follow-up. the fork: do them here, or
catch them as dreams and keep this pr to the wish (adopt the practices, no public api change).

## taken: keep them out of this pr, and why

the wish bounds the pr to adoption with no public api change. each ask would change shipped
behavior or a published contract, so each adds review surface and release risk to a pr whose
promise is that nothing a consumer sees moves:

- **a temp-dir swap for `sync.sh`** (the half-regenerated tree): `rm -rf` then regen is the script's
  design from before this pr; the failure message names the restore (`git checkout -- src/protos`).
  changing the regen's transaction is a change to the maintainer's loop, not an adoption step.
- **a content manifest for the pristine test**: a new artifact and a new test shape, to catch a
  fourth practice rewrite that no run has shown. the guard's four checks are the rewrites seen.
- **a pinned root export snapshot**: a regen legitimately changes the names (336 gone at v26), so a
  pin reds every regen by design. the wish's guarantee is proven for this pr by the diff of two
  builds (2922 names, identical); `consumer.contract.test.ts` pins the names a consumer imports.
- **the trailer key from `GoogleAdsFailure.typeName`**: a change to the runtime that decodes
  errors, in a pr whose promise is that nothing a consumer sees moves.
- **`domain.operations/error/` for the error operations** (item 6) and **a loop over the core proto
  dirs in `sync.sh`** (item 7): the layout is the practice's; the copy block is from before this pr.

each is caught as a dream with its shape, so none is lost.

## rework, why

clean: each is a self-contained follow-up pr; none builds on this pr's choices.

## confidence, why low

80%: the opt-out choke point (item 5) was the one i took in part (a credentials reader that fails
loud, and the title fix), since it closes a friction a maintainer meets on the first local run.

## where

`.dream/v2026_12_26.*` (one per ask); `src/.test/optOutOfCi.ts`.
