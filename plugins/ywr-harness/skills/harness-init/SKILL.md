---
name: harness-init
description: Scaffold the docs-as-code shape (docs/adr + docs/spec + templates + build pipeline) into a repo, or refresh an already-scaffolded repo's toolchain from the canon. Use when starting a repo that should accumulate decisions, or after a ywr-harness plugin update.
disable-model-invocation: true
---

# harness-init

Places the docs-as-code shape so a repo can accumulate decisions: `docs/adr/` (why, append-only),
`docs/spec/` (how it works now, living), the templates and rule documents for both, and the build
pipeline that regenerates `index.json` · `INDEX.md` · `docs.html` · `docs.artifact.html`.

Run it:

```
node "${CLAUDE_PLUGIN_ROOT}/skills/harness-init/init.mjs" --target <repo root>
```

Add `--dry-run` to see the plan without writing. `--target` defaults to the current directory.
Exit 0 = placed, 1 = a guard refused or a write failed, 2 = a usage error.

**Pull before you scaffold (ywr-harness ADR 0135).** Do not run `git fetch` yourself: `init.mjs` fetches the
branch's upstream remote and `origin` itself, `--dry-run` included (ywr-harness ADR 0137). A failed or timed-out
fetch prints one `FETCH FAILED` line and the run goes on against the last fetch. When a remote-tracking ref (the
branch's upstream, then `origin/HEAD`) carries a `.harness-version` change this checkout lacks, `init.mjs`
prints `REFUSED — <ref> has commit(s) not in this checkout that change the scaffold` and writes
nothing, `--dry-run` included: another clone already scaffolded or refreshed this repo and pushed.
Tell the member to pull (merge or rebase that ref) and re-run. Pass `--allow-upstream-ahead` only when
the member confirms the branch deliberately diverges — never on your own. `--force` does NOT bypass
this refusal; do not offer it here (it also arms first-run collision replacement).

**On a repo that already has a `.harness-version` stamp, ALWAYS run `--dry-run` first** — not a
habit but a load-bearing order: if the dry run reports a same-version conflict, the upstream
report must be drafted BEFORE the real run (§Same-version conflicts below), because the real run
reverts exactly the drift the report needs to read.

**Brownfield repos (an existing `docs/` or its own build scripts): run `--dry-run` first.** On a
FIRST run (no `.harness-version` stamp yet), an existing file at a toolchain path whose content
differs is REFUSED rather than replaced — it is not the canon's output, and overwriting it
would be data loss (ywr-harness ADR 0055). Merge or move each refused file and re-run; a deliberate
replacement re-runs with `--force`. The version stamp is withheld until the collisions are
resolved, so a later re-run cannot silently overwrite them either.

## What re-running does

Safe by construction, and the split is the reason to re-run rather than diff by hand:

- **Toolchain is overwritten** — the builder, templates, and rule documents come from the canon.
  Re-running is how a plugin-side improvement reaches this repo. Do not hand-edit these files:
  the next run reverts them, which is the intended signal (ywr-harness ADR 0010 — harness defects
  are fixed in the canon, not patched locally). First runs are the exception above (ywr-harness ADR 0055).
- **Seeds are never overwritten** — an existing `CLAUDE.md` or `.gitattributes` is preserved
  byte-identical and reported as preserved (template-only additions are reported on the same
  line, ywr-harness ADR 0051). A seed this repo does not have yet — e.g. the root `.gitignore` (ywr-harness ADR 0053)
  on a repo scaffolded before it existed — IS placed by a re-run: creation is not an overwrite.
  One seed is the exception: `docs/handoff.md` is placed only on a run that finds no `.harness.json`, because a
  repo that already has a declaration may keep its handoff elsewhere (ywr-harness ADR 0287). A re-run never adds it.
- **Nothing is ever deleted.** Accumulated ADRs and specs are untouched.
- **A retired file is named, never removed.** A file that an earlier release placed and this one no
  longer places (today `docs/build.ps1`, replaced by `docs/build.mjs`, and the seven Python files that
  `docs/build_docs.mjs`, `docs/check_docs.mjs` and `scripts/harness/*.mjs` replaced) gets one `retired: <path> —`
  line when it is still in the target, on a dry run and a real run alike. The line asks the member to
  delete it with `git rm`. It changes neither the exit code nor the stamp.
- **Placement writes LF** — no matter how the installed plugin cache was checked out
  (`core.autocrlf` can stamp CRLF onto it), CRLF in a template folds to LF on write (only the
  pair — a lone 0x0D is content and survives), and a file that differs from its template only in
  line endings is left alone rather than counted as a refresh (ywr-harness ADR 0036; same comparison contract
  as the refresh nudge, ywr-harness ADR 0033).

## Same-version conflicts → upstream report (ywr-harness ADR 0067)

An `upstream: SAME-VERSION drift` block in the run output means toolchain files were hand-edited
since the last scaffold at this SAME plugin version — the canon cannot have
changed them, a re-run reverts them, and the canon should hear why they were worth editing
(ywr-harness ADR 0010: the fix belongs in the canon, for every repo). When the DRY RUN prints
the block, do this BEFORE the real run:

1. Draft the report (nothing is filed):
   ```
   node "${CLAUDE_PLUGIN_ROOT}/skills/report-issue/report-issue.mjs" --target="<repo root>" --description="<which files were edited and why — name the files from the block, and what the member says the edit fixes>"
   ```
2. Show the member the FULL body file it printed, and the `similar open reports:` line. A
   fingerprint hit there means this exact conflict is already filed — say so and default to NOT
   filing again.
3. Ask ONE question: file it / skip. On file, run the exact FILE command the draft printed
   (`report-issue.mjs --file --body-path=…`). On skip, print that command so the member can file later.
   Never file without the confirmation, never change the body after showing it, never include
   diff text (ywr-harness ADR 0064).
4. Only then run the real `init.mjs`. The revert is intended — the canon ships the fix in a
   release. The real run's block names a `pre-revert copies:` dir where the local content
   survives, so the diff can still be attached in-thread when the canon asks for it.

If the block appears only on a REAL run's output (someone skipped the dry run), the drift is
already reverted: still offer the report — the body will carry the environment and the block's
file list from your description, and the `pre-revert copies:` dir holds the content — but say
that the drift section of the draft will read "none" because the working tree is already clean.

A one-line `upstream: same-version drift … canon dogfood` note instead of the block means the
plugin is running from inside the target tree (the canon itself): propagation, not a conflict —
no report.

## After running

1. **Fill every `<placeholder>` in `CLAUDE.md`.** Anything still in angle brackets is a line
   nobody has decided yet — leaving them is worse than deleting the section.
2. Read `docs/README.md` — it carries the append-only rule, the frontmatter-is-truth rule, and
   the rebuild step.
3. Write the repo's first ADR from `docs/adr/0000-template.md`. Record rejected options; that is
   what makes the record worth keeping.
4. **Replace the starter invariants in the `## Review canon` section of `CLAUDE.md`** with this
   repo's own review invariants (ywr-harness ADR 0217). `/code-review` reads that section, and until it
   is rewritten reviews run against the generic starters only. When the repo has a root `REVIEW.md`
   from an older scaffold, tell the member to keep the invariants in one of two places. One place is
   the root `REVIEW.md`: set `review.canon` in `.harness.json` to `REVIEW.md` and delete the `## Review
   canon` section, so that the review reads one canon. `/code-review` reads that file from the commit
   of `origin/HEAD` with no import (ywr-harness ADR 0274). The read needs `refs/remotes/origin/HEAD`, and
   `git remote set-head origin --auto` records it. A `REVIEW.md` edit reaches the review only after it
   lands on the default branch. The other place is the `## Review canon` section: copy the invariants
   and gotchas into it, set `review.canon` to `CLAUDE.md` and delete `REVIEW.md`.
5. Rebuild and commit `index.json` + `INDEX.md` with the source change.
6. **Read the two stage prompts** the scaffold seeded, `docs/prompts/review-start.md` and
   `docs/prompts/ready-report.md` (ywr-harness ADR 0180). The template declares both under `decision_prompts`
   with no `check`, and they do nothing until the member types `/ywr-harness:auto on`. An existing
   `.harness.json` stays as it is. When the drift note names `decision_prompts`, tell the member to add
   the key. When the drift note names `review.docs_only`, the repository exempts the named paths
   from review and the template does not (ywr-harness ADR 0191). Tell the member to narrow the value
   until each named path is reviewed. The note prints the template value, which is one correct
   value. A path can stay exempt only when the member confirms that it carries no executable or
   instruction meaning. The note reads only the probed paths, so a value can still exempt a path
   that the note does not name. The template value is the sure fix. When the note says
   `review.docs_only probe skipped`, `docs_only listing stopped` or `not compared`, the compare
   did not finish. Then check the value by hand: no entry may match `CLAUDE.md`, `AGENTS.md`,
   `REVIEW.md`, a file under `docs/prompts/` or a `.py`, `.ps1`, `.mjs` or `.sh` file under `docs/`.
7. **Read the seeded handoff** `docs/handoff.md` when the run created it (ywr-harness ADR 0287). The template
   declares it as `handoff` and declares the `loop` key, so `/ywr-harness:loop-start` needs no hand edit. Tell the
   member to put the first work items under `## Open items`, and to set `loop.base` to the default branch of the repo
   when that branch is not `main`. The `loop` key starts nothing. An existing `.harness.json` stays as it is, and
   the member adds the key and the section by hand when the drift note names `loop`. When the repo already keeps a
   handoff elsewhere, such as `SESSION_HANDOFF.md`, and the run still created `docs/handoff.md`, point `handoff` at the
   existing file. Add the `## Open items` section there when it is missing. Delete the unused `docs/handoff.md` seed.

If the run reported `SKIP build — docs/build.mjs exited <code>` or `SKIP build — docs/build.mjs is not in
this repo`, the four surfaces do not exist yet: no tooling can query this repo's decisions until
`node docs/build.mjs` succeeds.

## The execution layer

Beyond the docs shape, the scaffold vendors the pieces that actually run the gates:

- `.github/workflows/harness-gates.yml` + `scripts/harness/*.mjs` — CI. Vendored rather than a
  reusable workflow because `${CLAUDE_PLUGIN_ROOT}` does not exist in a CI step and cross-repo
  Actions access is closed (ywr-harness ADR 0014).
- `.githooks/pre-commit` — runs the emitter's **file-scoped** gates on staged files. Whole-program
  gates (tests, typecheck) are deferred to CI and the deferral is reported.
- `.githooks/pre-push` — scans **added lines** of the pushed range for secrets. A false positive is
  exempted per line with the marker `harness:allow-secret`, not with `--no-verify`.
- `.githooks/post-commit` + `scripts/harness/harness_retro.mjs` — the slice retro gate: seven
  deterministic docs-drift checks plus SIZE at zero token cost, advisory, silent when clean (ywr-harness ADR 0017).
  Placed **GUARDED** — an existing `post-commit` without the `ywr-harness:post-commit` marker is
  refused rather than overwritten, and the one-line manual wiring is printed instead.

`core.hooksPath` is wired **conditionally** (ywr-harness ADR 0015): set when unset, left alone when already
`.githooks`, and **refused** when it points anywhere else — a repo that aims its hooks elsewhere
made that choice for reasons this scaffold cannot see.

It lives in `.git/config`, which is per-clone and never committed, so this wires only the machine
that ran the scaffold. Every other clone is caught by the `hooks:` line `harness_gates.mjs` prints
on each `/ywr-harness:slice-close` and CI run:

```
hooks: .githooks/ present but core.hooksPath is UNSET — NO git hook runs in this clone
       run: git config core.hooksPath .githooks
```

The **executable bit** is the second per-checkout axis of the same gap (ywr-harness ADR 0056): a repo
scaffolded on Windows commits its hooks at mode 100644, and a POSIX/WSL clone then silently
skips them. The same `hooks:` line reports it on POSIX (CI's ubuntu checkout included) with the
remedy; on a POSIX clone, `chmod +x .githooks/*` fixes this checkout and
`git update-index --chmod=+x .githooks/*` commits the mode for every future clone.

## What this does NOT install

Stack-specific lint tooling. The gates are **selectors** from a closed set (`ruff`, `eslint`, `tsc`,
…) declared in `.harness.json`; installing the tools they name is the repo's job. A gate whose tool
is missing fails loudly rather than passing quietly. A repo whose gate is its own script (a test
entry point no selector could name) declares a **script gate** — a closed-set runner plus a
validated repo-relative path, never a command string (ywr-harness ADR 0024); what that script does is the
repo's code to review, like any code.
