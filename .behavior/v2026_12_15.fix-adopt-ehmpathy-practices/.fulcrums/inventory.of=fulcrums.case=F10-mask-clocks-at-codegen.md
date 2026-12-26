# F10: timestamp-hook cure, mask clocks at codegen vs generate `.generated/` at build

## .the fork

the husky timestamp hook halts on the generated tree, with no exemption allowed. two cures:
(a) `sync.sh` post-processes the generated tree and masks each clock where it enters; or
(b) `src/protos/.generated/` leaves git and is generated at build.

## .taken, why

(a). `sync.sh` fetches googleapis `master.zip`, unpinned, so (b) would make every build depend on
the network and on whatever master holds that day: a release could ship different bindings
from the ones reviewed. (a) keeps the reviewed tree as the shipped tree. the Timestamp runtime's
two `Date.parse` bounds become their exact epoch ms (proven equal in `sync.integration.test.ts`
case11), so the runtime check is unchanged; doc clocks become `[time]`.

## .rework, why

clean: the mask is one function in `sync.sh`; to switch to (b), delete it and gitignore the tree.

## .confidence, why low

85%: the mask regexes are tuned to the 87 lines in this google version; a new doc clock shape in
a later version would halt the hook at that regen, which names the line, so it fails loud.

## .where

`src/protos/sync.sh` (`mask_clocks_in_generated_code`), `src/protos/sync.integration.test.ts` case11.

## .the false halts left

the aspect ratio (nine by sixteen) and a sha1 fingerprint are not clocks; the mask
leaves them. they halt only a commit that stages their two files (the squash does), and go to a
separate declapract hook pr.
