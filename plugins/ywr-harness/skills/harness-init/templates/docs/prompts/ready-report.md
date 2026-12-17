# Stage prompt: ready-report

The `harness_gates.mjs --tree` run is the last step before the ready report. Check these points before you write it.

Exception: if you made this `--tree` run as a step of a `ywr-harness:slice-close` that is running now, ignore the points
below. Write no second ready report, and go on with that close, its handoff and its commit. In every other case the
exception does not apply: a close that ended earlier in this session does not count.

- The report's LAST line is this run's output, verbatim. Any edit after this run makes it stale: run it again.
- Every command that the emitter printed ran after the final edit. The report lists each passed gate by name.
- The review ran once, or again only over a rebase overlap. The report states its level, its item count and the
  usage line of its task notification as printed, and the cap note when the count equals a known cap. When the
  notification carries no usage line, the report says so. Every finding has a severity and a disposition. The
  report names each fix that went to an open item, or says `none`.
- The report quotes the line of the review reply about `REVIEW.md`, or says that the reply has none (ywr-harness ADR 0294). When
  that line says that the review did not follow `REVIEW.md`, the report says that the review ran without the canon.
- The report quotes the verify verdict, or the `verify_map.mjs` output when the verify skill did not run.
- Each open owner question is listed in this report.
- Each residual risk and each unverified point is a `node scripts/harness/slice_note.mjs add risk` note.
- Do not write the handoff. Do not commit. The close does both.
- After the report, ask each open owner question with AskUserQuestion, never as plain text in the report.
  When every question has an answer, call the `ywr-harness:slice-close` skill yourself in the main session
  (ywr-harness ADR 0201). A subagent never calls it.
  The person can also type `/ywr-harness:slice-close`.
