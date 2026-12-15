# F12 — the export guard stays the consumer's names, not a snapshot of every name

- **fork**: pin the names the four consumer leaves import (a test, by leaf) · snapshot all 3,028 sorted export names, so every removal shows as a diff · both
- **taken**: the consumer's names. they are the contract the gads shepherd set (seed S1: the halt line is these names), so the test is the halt line made runnable, keyed by leaf so a failure names the leaf that breaks. a snapshot of 3,028 names is a 70KB generated file whose diff on every regen restates the machine output; the removals this regen made (336 of 2,299) are measured once in the README's migration note, where a reader looks
- **rework**: clean. one more test and its snapshot
- **confidence**: 65%. a generic snapshot would catch a removal the consumer does not import, which is what a major bump is for
- **where**: `src/index.test.ts`
- **verdict**: open; reported to the director
