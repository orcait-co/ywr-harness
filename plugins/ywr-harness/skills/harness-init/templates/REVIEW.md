# Review canon

The slice-close review, `/code-review`, reads this file from the commit of `origin/HEAD`, never from the
working tree (ywr-harness ADR 0274). An edit reaches the review after it lands on the default branch.
`.harness.json` `review.canon` names this file. Report each violation of a rule below as a violation of
this file, also when its effect is small. A broken rule of `CLAUDE.md` alone can stay hidden in the review
(ywr-harness ADR 0298).

Check only the rules that the change can break.

## Invariants

Each entry has the number of its short form in the `## Invariants` section of `CLAUDE.md`. It states a
bold claim, what enforces it, what the review checks, and the decision record that says why. Replace the
two starters with this repo's own invariants, and keep the ones that still hold.

1. **Secrets are never committed.** The pre-push hook scans added lines. Review what no scanner reads: a
   committed `.env`, or a real value in `.env.example`.
2. **A skipped check is reported as skipped, never as passed.** No gate reads this. Review each skip, cap
   and count that the change reports. A green that covered less than it claims is worse than a red.

<!-- Add this repo's own invariants here, e.g.:
3. **<data guarantee>** <mechanism that enforces it> (<ADR NNNN>).
4. **<boundary that must hold>** <check that catches a violation> (<spec NNNN>).
-->

## Review-time gotchas

Each entry states a trap that cost a real debugging session, how it was measured, and what to do
instead. A new repo has none yet. The first entry usually comes with the first postmortem.
