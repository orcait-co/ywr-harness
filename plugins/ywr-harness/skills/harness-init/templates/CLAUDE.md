# <REPO NAME>

> One paragraph: what this repo is, and what it is NOT. Name where the context that does not
> live here is kept, so a session knows when to go look elsewhere instead of guessing.

## What this repo is

- <purpose · owner · deployment target>
- <the one or two facts a new session would otherwise get wrong>

## Architecture (settled decisions — detail in docs/adr)

- **<stack>**: <languages · frameworks · datastore · job queue · auth>
- <invariants that must not be violated, each with its ADR number>

## Commands

- Local dev: <command>
- Docs regeneration: `node docs/build.mjs`
- Lint: <per-language lint command, scoped to the slice — not the whole tree>
- Tests: <command>

## Working principles

- The org guide states the general rules. The org's managed SessionStart hook states the ywr-harness
  slice rules at each session start: the review, the close, the handoff, Artifacts and slice notes
  (ywr-harness ADR 0266). Add here only this repo's own principles.

## Invariants

These rules bind every change you write. The root `REVIEW.md` holds the review rule for each one, under the
same number (ywr-harness ADR 0298). The slice-close review, `/code-review`, reads that file from the default
branch. Replace the two starters in both files with this repo's own invariants, and keep the ones that
still hold.

1. **Secrets are never committed.** `.env` is gitignored. Commit `.env.example` only. A false positive of
   the pre-push hook takes `harness:allow-secret` on its line, never `--no-verify`.
2. **A skipped check is reported as skipped, never as passed.** State a coverage cap, such as top-N,
   sampling or an exclusion filter, with the result.

<!--
  Scaffolded by the ywr-harness plugin (`/ywr-harness:harness-init`). Replace every <placeholder>.
  Anything still in angle brackets is a line nobody has decided yet.
-->
