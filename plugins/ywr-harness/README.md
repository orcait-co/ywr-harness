# YWR Labs Harness (plugin)

Portable Claude Code platform guards plus the slice-close review standard. Everything here
is coupled to Claude Code's own hook payloads and runtime behavior — not to any repo's tech
stack, directory layout, or conventions. That is why it ships as a plugin: the knowledge is
identical in every repo, so it should be maintained in one place and consumed, not re-derived.

Defects in anything here are fixed **in this repo**, never patched in a consuming repo — see
`docs/adr/0010-harness-defects-fixed-in-canon.md`. Managed settings keep the plugin on, so a member
cannot disable it (ADR 0143). The escape hatch for urgency is the owner's managed `false`: report
the problem with `/ywr-harness:report-issue`. A local fork is never the remedy.

## Install

Managed settings register the `ywrlabs` marketplace and enable this plugin on every org machine
(ADR 0143). It installs in the background of your next session, with no command, and loads
from the session after that. That was measured in an interactive terminal session. The docs do
not state the install for Desktop or VS Code, and the Desktop docs say a WSL session loads no
plugins. If the prerequisite band names a missing tool, type `/ywr-harness:setup` and restart
Claude Code.

## Everything here is namespaced

Plugin components resolve as `ywr-harness:<name>`. A bare name does not resolve:

```
/ywr-harness:verify   /ywr-harness:slice-close   /ywr-harness:harness-init   /ywr-harness:report-issue   /ywr-harness:artifact-publish   /ywr-harness:setup   /ywr-harness:update   /ywr-harness:auto   /ywr-harness:loop-start   /ywr-harness:loop-run
```

This is enforced — `manifest-gate.mjs` fails on a shipped instruction that names a component
bare, in the backticked-slash form or, for a shipped workflow, the `Workflow({name: ...})` form. The plugin ships no
workflow now (ADR 0215). The gate exists because
a live session found exactly that defect in shipped text while every selftest passed: the suite
calls the scripts directly and never goes through the host's component registry.

## Platform guards (hooks)

| Hook | Event | Contract |
|---|---|---|
| `agent-model-warn.mjs` | `PreToolUse` (matcher `Agent`) | Warn-only (ADR 0086). Speaks exactly when an Agent-tool spawn passes an explicit `model` naming the opus or fable family (`opus`, `fable`, or a full id of the form `claude-<family>-<version>`): the member sees a Korean banner, the model gets the harness rule (ADR 0109; the org guide carried it until v1.19, ADR 0144) — implementation and research workers run sonnet in every session, so the Agent-tool route is `ywr-harness:worker` with no per-call model; mechanical work runs haiku; no ywr-harness agent pin runs opus or fable; the slice-close review is the built-in `/code-review` on the session model, and its fix-check legs run on `ywr-harness:worker` (ADR 0215); any other opus/fable worker needs a demonstrable reason in the spawn's description; a per-call model overrides a pinned agent's frontmatter; ultracode does not lift the pins (ADR 0108). Never returns a permission decision, never blocks, and is silent on an omitted model — it names per-call overrides only; an unpinned type such as `general-purpose` spawned without a model inherits the session model, which the org guide's explicit-model rule governs, not this hook. No `subagent_type` is exempt: no plugin agent pins opus. The hook cannot see the session model. |
| `config-change-audit.mjs` | `ConfigChange` | Visibility only. Reports mid-session permission/hook self-modification. Never blocks. The hooks reference states that ConfigChange discards `systemMessage`, so the banner may reach nobody, in the terminal too (ADR 0248). |
| `directory-added-guard.mjs` | `DirectoryAdded` | Visibility only by construction — the event carries no decision control and fires after the permission refresh. Its banner never reaches you: an `/add-dir` message is next-turn context for CLAUDE, an SDK `register_repo_root` one goes to the debug log. So it is English and tells the model that the added tree is editable and not to be assumed covered by this project's gates, which surfaces it contributes (`.claude/skills`, `.claude/commands`, `.claude/agents`, the two settings keys), and whether its instruction files (`CLAUDE.md`, `.claude/CLAUDE.md`, `.claude/rules`, `CLAUDE.local.md`) are in context — and asks it to tell you in one sentence (ADR 0097). It speaks on every mid-session add whose payload parses; an unusable `directory` gets a SCHEMA DRIFT banner instead. |
| `session-start-githooks-nudge.mjs` | `SessionStart` | Suggest-only (ADR 0029). Speaks exactly when the work tree carries `.githooks/` and this clone's `core.hooksPath` is unset — the state where no git hook runs and nothing else says so until slice close or CI. Names the one-line fix and never sets it, except in a cloud session (`CLAUDE_CODE_REMOTE=true`), where, if no git config scope sets `core.hooksPath`, it prepares the clone itself: `core.fileMode` false, the execute bit on the scaffold hooks and `core.hooksPath` set to `.githooks`, all reported (ADR 0250). A failed config write falls back to the nudge. A wired clone, a repo without `.githooks/`, and a deliberate foreign `hooksPath` are all silent. |
| `session-start-model-route-guard.mjs` | `SessionStart` (matcher `startup\|resume\|fork`) | Warn-only (ADR 0107, ADR 0130, ADR 0132). Speaks exactly when a setting can move a model alias to an older model, or a `CLAUDE_CODE_EFFORT_LEVEL` overrides every worker effort pin: an `ANTHROPIC_DEFAULT_*_MODEL`, a `CLAUDE_CODE_SUBAGENT_MODEL` or `CLAUDE_CODE_WORKFLOW_SUBAGENT_MODEL` (any value; the second moves every workflow agent, the model of each `agent()` call included), a full id in `ANTHROPIC_MODEL` / `ANTHROPIC_DEFAULT_MODEL` / a settings `model`, a non-empty `modelOverrides`, or a `CLAUDE_CODE_USE_*` cloud provider; or a non-empty `CLAUDE_CODE_EFFORT_LEVEL`, which beats an agent's frontmatter `effort`, a per-call Agent `effort` (both per the docs) and a Workflow `agent()` `effort` (measured on 2.1.295) — read from the environment and the user, project and local settings files. One Korean line naming each setting and where it is set; never model context, never a change. Silent otherwise. `node session-start-model-route-guard.mjs --preflight` is the environment-only half the eval runner uses to refuse a paid run (one line per finding, exit 1; `preflight: clear`, exit 0); it never reads the effort variable, which the runner's wrapper sets itself. |
| `session-start-scaffold-refresh-nudge.mjs` | `SessionStart` | Suggest-only (ADR 0033). Speaks exactly when the work tree carries a ywr-harness scaffold whose TOOLCHAIN placements differ from the installed plugin's templates — the stale-vendor state ADR 0014 recorded as undetected. Byte comparison, EOL-insensitive (the seed `.gitattributes` makes CRLF/LF checkout variance legitimate); the placement map is imported from `skills/harness-init/placement.mjs`, the one module that `init.mjs` also reads (a failed import or an empty map is EXTRACTION DRIFT), so no second copy exists to drift. Comparison is exact apart from line endings — letter case, a BOM, U+00AD and NUL all count. Names the count, the files (capped list, cap stated), and the remedy; writes nothing. Seeds are never compared; a marker-less `post-commit` is skipped exactly as the scaffold refuses it. The one read of a seed is the retired-text scan (ADR 0207): the hook names each seed file that still holds a rule phrase that a later release changed, because `harness-init` never overwrites a seed. The advice is DIRECTION-AWARE (ADR 0042) via the repo's `.harness-version` stamp (written by `harness-init` on every successful run): repo ahead of this install → update the plugin, `harness-init` forbidden; repo behind → refresh, direction stated as measured; same version → hand-edit named; no readable stamp → the direction-blind caveat on the human banner AND the model context (a canon working tree mid-slice, or a multi-writer repo refreshed by a newer plugin, is *newer* than the installed copy and a re-run would revert it). When the running copy is itself a superseded cache install (a session that outlived a plugin update — ADR 0039), the advice flips: same file list, but the basis is named STALE, `/reload-plugins` (or a restart) is instructed, and `harness-init` is forbidden from that session — the loaded skill would place the old templates. The registry probe is best-effort; any failure returns the normal nudge. |
| `session-start-slice-notes.mjs` | `SessionStart` (matcher `compact`) | Context only (ADR 0172). After a context compaction it runs `scripts/harness/slice_note.mjs show` and hands the session's own slice notes back to the model, so a decision made before the compaction keeps its reason. The other session sources never start it. Silent when the cwd is not in a work tree, when git is absent, and when there are no notes. |
| `session-start-version-announce.mjs` | `SessionStart` | Announce-once-per-version (ADR 0030). At the first session that loads a new plugin version it says so once — old → new, up to three bullets from `CHANGELOG.md` (the member release-notes canon, Korean), and the onboarding artifact's release-notes tab — then records the version in `<config dir>/ywr-harness/announced-version` (the config dir is `CLAUDE_CONFIG_DIR` when set, else `~/.claude`; ADR 0136), the plugin's only user-scope write. A config dir's very first run gets a one-time link-only welcome instead (ADR 0031, ADR 0136) — "업데이트됨" is claimed only when a previous version was recorded. Steady state and downgrades are silent, and so is a cloud session (`CLAUDE_CODE_REMOTE=true`), which writes nothing because each one starts with a fresh config dir (ADR 0247); `manifest-gate.mjs` refuses a release whose top CHANGELOG entry does not match `plugin.json`. |

A cloud session (`CLAUDE_CODE_REMOTE=true`) shows no hook `systemMessage` line. There, every hook on a
`SessionStart` or `PreToolUse` event also hands its notice to Claude through `additionalContext`, with an
instruction (ADR 0248). A `SessionStart` notice can recur in every cloud session, so Claude does not repeat it in
chat. Claude sends it once as a phone push before the next commit of the session, or when the person asks about
the harness or the setup (ADR 0249, ADR 0255). The push starts with the hook marker, such as
`[hook:githooks-nudge]`, and keeps a command that the notice names. A `PreToolUse` notice stays in Claude's
context only. A terminal session's output is unchanged.

A question that waits for your answer reaches your phone through Claude Code's own mobile push, not through a
plugin hook (ADR 0257, ADR 0261). The managed settings turn on `inputNeededNotifEnabled`, `agentPushNotifEnabled`
and `remoteControlAtStartup`. They also set `CLAUDE_CODE_DISABLE_NOTIFICATION_PRESENCE_CHECK` to `1`, so Claude
Code sends the push also while you focus the terminal or type. You need the Claude mobile app, signed in to the same
organization, with notifications allowed. `/config` shows the push toggles.

### Hooks modules (Claude Mods)

`hooks.json` names one entry under `modules`, `hooks/mods.mjs`, which registers three module files:
the delegation ledger, the prerequisite check and the autonomy switch.

`hooks/delegation-ledger.mjs` is a function-hooks module (ADR 0117, ADR 0118). The host runs it in its own environment — not on `node` — from Claude Code 2.1.287.
It hooks `agent.spawn`, `turn.step` and `turn.complete` and is **observe-only**: it passes every
event on unchanged, never rewrites a model or effort, never denies and never draws. Each finished
model loop (a main-loop turn, an Agent-tool subagent, a Workflow `agent()` worker) becomes one row
in its session's file, one of a ring of twenty under `<project>/.claude/telemetry/delegations/`
(`slot-00.json`..`slot-19.json`): the model, effort and usage of every request, the spawn's type and
per-call model when the Agent tool started it, and the loop's duration. A new session takes a free
slot or the oldest one; each file keeps its session's last 500 loops within 360 KiB, so the slot
files never pass ~7 MiB per repo. A workflow worker shows as `loop: "unspawned"`; its steps show the model it inherited.
No prompt, task description or answer is written. It writes only in a repo whose root holds
`.harness.json`. Hosts below 2.1.287, `disableAllHooks`, `--safe-mode` and `--bare` drop it, and
the hooks in the table above keep running.

`hooks/prerequisites.mjs` checks the one tool the plugin needs on a member machine (ADR 0142): `node` 24.24.0 or later
(ADR 0220, ADR 0275, ADR 0295) for the hooks in the table above, the skills' scripts and the gate scripts (ADR 0223 took `python`
out of the list). A mod needs no `node`, so it can report it missing. At
session start it runs the tool's `--version` in the background, so the start never waits for it.
On a missing or too-old tool it shows one Korean band above the prompt naming the tool and
`/ywr-harness:setup`, and adds one note for Claude to the conversation (hidden from you) naming
the same. It installs nothing on its own. `/ywr-harness:setup` is the install, and typing it is
your consent: on Windows it runs `winget install` for the missing tool (a UAC prompt can
appear), shows the progress in the status line with a warning not to press Esc (an interrupt
may cut the install off part-way; unmeasured — the next session's band shows what is left), reports each result and asks you to restart
Claude Code — a running session keeps its old `PATH`. It never claims a tool is on `PATH`: the
next session's check is the proof, and a band that comes back means installed-but-not-found (unmeasured). Off Windows, or without `winget`, it
prints the commands and runs nothing. Where a host drops the module, `/ywr-harness:setup` runs
as an ordinary skill and Claude does the same steps.

`hooks/decision-prompts.mjs` is the autonomy switch (ADR 0174, ADR 0175, ADR 0176). `/ywr-harness:auto on`
turns it on for this checkout only: the state lives under the git directory, so nothing is committed
and other clones stay off. `/ywr-harness:auto off` and `status` do the rest; no command runs a model
turn. While it is on, and `.harness.json` declares `decision_prompts`, the module adds the declared
`.md` prompt to Claude's input at two stages: the `/code-review` Skill call of the slice close
(`review-start`) and the `harness_gates.mjs --tree` run (`ready-report`). A `.harness.json` that still
declares `review-digest` gets a problem line in `status`: ywr-harness ADR 0215 retired that stage. An
entry whose `check` is anything but `false` gets a problem line too: ywr-harness ADR 0289 retired the side check, and the
module ignores the key. No stage makes a model call. While the switch
is on, Claude and its subagents cannot edit `.harness.json` or a declared prompt file with the edit
tools, and the switch file is never theirs to write, on or off. A shell command can still write
them, so the typed `on` also hashes `.harness.json` and every declared prompt file into the session's
memory: a stage whose inputs changed since then, or a session where nobody typed `on` (a new session,
`--resume`, a plugin reload), gets no prompt, only a one-line notice.
Type `on` again after checking the change; its reply names the inputs that differ from the baseline it
replaces. The check holds inside one session only: each `on` trusts the files as they are on disk, so a
loop launcher that sends `on` at every new session accepts whatever an earlier session wrote through a
shell. Check the inputs before a scripted `on`. Off, the module adds nothing. The
module needs Claude Code 2.1.287+ with mods allowed:

```json
{ "decision_prompts": {
    "review-start": { "prompt": "docs/prompts/review-start.md" },
    "ready-report":  { "prompt": "docs/prompts/ready-report.md" } } }
```

`/ywr-harness:harness-init` seeds both stages (ADR 0180). It places `docs/prompts/review-start.md` and
`docs/prompts/ready-report.md` when they are absent and never overwrites them, and the `.harness.json`
template declares both stages. The template's `review.docs_only` excludes `docs/prompts/`, so a
change to a prompt file alone is never review-exempt. A repository that has run `harness-init` before
gets the files and a drift note about the missing declaration on a re-run; its own `.harness.json`
and `review.docs_only` stay as they are. With no stage declared, `status`, `on` and `off` print the declaration shape and
say that `harness-init` places the prompt files.

While the switch is on, each detected stage appends one JSON line to `auto-stages.jsonl` beside the
switch file in the git directory: `{at, stage, outcome, ms}`. `outcome` is `added`,
`withheld-no-baseline`, `withheld-changed`, `undeclared` or `unreadable`. `ms` runs from the switch read to
the end of the stage's work, without the log write. A line that an older release wrote also holds a `check`
field. The file keeps the last 200 lines, and `status`, `on` and `off` print the last one, rebuilt from
its four fields without `check`; a line of any other shape prints as `(형식이 맞지 않는 줄)` (ADR 0181). Two log writes
that overlap can lose one line. A failed log write changes nothing else, a failed read of an existing log
leaves it as it was, and at a stage an off switch neither reads nor writes the file. A shell can write
the file, so a line is a measurement aid and no proof that a stage ran.

`slice-close` is not a stage: Claude Code's built-in mods guard skips the `skill.prompt` hook of a
member-installed plugin, which that stage would need (fact 177).

`hooks/slice-status.mjs` held the slice status line of 0.67.0 (ADR 0138). Since 0.67.1 the entry
does not register it, so no line shows (ADR 0140): its "run again" after every test or script run
confused more than it helped. The file stays for a redesign.

## Slice-close review (`/code-review`)

`/ywr-harness:slice-close` runs the review with the built-in `/code-review` command, through the Skill
tool, on the session model (ADR 0215). The plugin ships no review workflow and no reviewer agent. A
member who still calls `Workflow({name: 'ywr-harness:adversarial-review'})` gets an error and uses
`/ywr-harness:slice-close` instead.

The emitter tier decides whether the review runs. Both review tiers run `medium`, because `medium`
found every seed that `high` found on two seeded fixtures and ran faster in every pair (ADR 0218):

| Tier | Review |
|---|---|
| `skip` | None. Deterministic gates suffice. |
| `small` | `/code-review medium --include-pre-existing` |
| `full` | `/code-review medium --include-pre-existing` (ADR 0218) |

The close passes `--include-pre-existing` and no `--include-nits` (ADR 0297). On Opus 5.5 and Fable below `max`, the
command hides both grades by default. A nit still shows when the command marks it as a security problem or a
`REVIEW.md` violation. A broken `CLAUDE.md` rule is a nit and can stay hidden, so a canon in the root `REVIEW.md`
keeps findings that a `## Review canon` section can lose.

The close record states the level, the item count and the usage line of the review's task notification:
the duration, the tool uses and the tokens. When the count equals a known cap, the record says that the
cap can hide findings.

Every finding gets one of three buckets (ADR 0163): fixed, valid with no action, or false on reading. The
grade of the command (`important`, `pre_existing` or `nit`) goes in the record and limits the bucket (ADR
0216). An `important`, `pre_existing` or ungraded finding ends fixed or false on reading. Only a `nit`
whose fix would change a design or a coverage ends valid with no action, with an open item. A fix that
rests on an untested host behaviour gets a probe first. When the owner defers that probe, the finding
ends valid, no action as the owner's decision, with an open item. Every fixed finding except a `nit` gets
a fix check on `ywr-harness:worker`. A leg holds at most four findings, and a fix on a declared critical
surface gets its own leg. A fixed `nit` goes through the fix gates and gets no leg. A fix gets no
re-review in its slice (ADR 0200).

The command reads `CLAUDE.md` and the files that it imports (ADR 0215). It also reads the root
`REVIEW.md` from the commit of `origin/HEAD` (ADR 0274). A consuming repo keeps its review invariants
in that file, which `/ywr-harness:harness-init` seeds on a first run (ADR 0298). The seed `CLAUDE.md` holds
the short rules under the same numbers. An older scaffold put the canon in a `## Review canon` section of
`CLAUDE.md`. That place still works, and `/ywr-harness:harness-init` offers to move it (ADR 0299). An edit to `REVIEW.md` reaches the review after it lands on the
default branch. The plugin ships no review canon.

The workflow corpus gate stays for a repo's own workflows: `node scripts/workflow-gates.mjs --dir
.claude/workflows`.

## Local execution layer (git hooks)

`/ywr-harness:harness-init` places three hooks into a consuming repo and wires `core.hooksPath`
**conditionally** — set when unset, left alone (byte-identical) when it already names `.githooks`
in any spelling — the literal, `./`, an absolute path, the MSYS `/c/…` form, a `~/` value, or a
link's real target — refused when it points anywhere else, and a worktree-scoped value that
outranks the local one is reported as such (ADR 0015).

| Hook | Scope | Contract |
|---|---|---|
| `.githooks/pre-commit` | staged files | Runs the emitter's **file-scoped** gates. Whole-program gates (tests, typecheck) are deferred to CI and the deferral is reported. A failing gate blocks the commit. |
| `.githooks/pre-push` | added lines of the pushed range | Regex secret scan. Pre-existing secrets outside the range are not re-flagged; a false positive is exempted per line with `harness:allow-secret`. |
| `.githooks/post-commit` | the commit just made | Slice retro gate (ADR 0017) — seven deterministic docs-drift checks plus SIZE, zero tokens, silent when clean. Advisory: it never blocks. |

`post-commit` is placed under a third mode, **GUARDED**: written when absent, refreshed when the
existing file carries the `ywr-harness:post-commit` marker, **refused** otherwise. It is the one
hook filename repos commonly already use — this repo's own `post-commit` republishes the docs
artifact — so TOOLCHAIN would destroy working automation while SEED would silently deny the retro
to every repo that has one.

The retro's checks (DEP · MIGRATION · SPEC · BUILD · FEAT · UNMAPPED · DEADMAP) read their scope
from the `retro` block in `.harness.json`. **An empty list disables the checks it drives, and
`--coverage` says so** — silence must mean clean, never "not configured".

```
node scripts/harness/harness_retro.mjs main~3..HEAD   # whole slice — absorbs mid-slice splits
node scripts/harness/harness_retro.mjs --coverage     # unowned files + dead implements_in
SLICE_RETRO=0 git commit ...                           # skip once
```

`core.hooksPath` lives in `.git/config`, which is per-clone and never committed — so the scaffold
wires exactly the machine it ran on. That gap is closed by reporting, not by wiring harder:
`harness_gates.mjs` prints a `hooks:` line on every `/ywr-harness:slice-close` and CI run, so an
unwired clone can never look identical to a wired one.

The emitter also checks any **declared claude.ai Artifact** (ADR 0032): the `artifacts` section
of `.harness.json` names each url and title, and the emitter verifies the README carries the
link and the title starts with the repo name (convention `<repo> · <purpose>`). The emitter only
reports (`artifact: ok | VIOLATION | none declared`); the vendored CI is the enforcement point —
it fails on `artifact: VIOLATION`. The gate cannot see claude.ai, so an undeclared Artifact is
unchecked, and that state is reported rather than silent.

The hooks degrade the way everything else here does. In `pre-commit` and `post-commit`, a missing
`node`, `awk`, or emitter is a **reported skip, never a silent pass** — an unparsed emitter would otherwise read as "no gates
matched", which is the hardest kind of gate failure to notice.

## Status line (managed settings)

There is nothing to install. The org's managed settings carry a `statusLine` command for every member
(ADR 0292). The command finds `statusline/harness-statusline.js` of the ywr-harness install in your
config dir and runs it. So the line changes when the plugin updates. It needs `node` on PATH.

**The status line shows only in a terminal.** A cloud session in the Claude app or on the web does
not show it. In a cloud session (`CLAUDE_CODE_REMOTE=true`) the command ends before it reads a file.

Renders `location · model · effort · ctx N%/SIZE · 5h N% · 7d N% · ywr-harness vX.Y.Z`, dropping
the model's `(1M context)` suffix — a session constant costing width on every render — in favour
of how much of that window is actually gone.

The trailing segment is the plugin version **installed on this machine**, read from Claude Code's
install registry (`<config dir>/plugins/installed_plugins.json`). It is deliberately the *on-disk*
value, never the repo's or the marketplace's: with marketplace auto-update on (ADR 0026), disk
moves ahead of a live session, and that visible mismatch is the "restart to apply" signal. A
machine without the plugin installed renders no segment. The org-guide version segment this
replaces is retired (ADR 0027) — guide drift detection is spec 0003 §7's job, where it always
really lived.

**A plugin cannot contribute the main status line**: a plugin's `settings.json` supports only
`agent` and `subagentStatusLine`. Managed settings can, and their value wins over the
`statusLine` of your own settings. A personal status line no longer shows. The `statusLine` that an
earlier installer wrote into your `settings.json` does nothing now. You can leave it or delete it.

Outside this org's managed settings, nothing delivers the line. You can set `statusLine` in your own
`settings.json` to `node "<installPath>/statusline/harness-statusline.js"`, where `<installPath>` comes from
`<config dir>/plugins/installed_plugins.json`. That path holds the plugin version, so update it after each
plugin update.

A key the payload does not carry **removes its segment** — never `0%`. Unmeasured and zero are
different states, and rate-limit keys are legitimately absent on a session's first render, before
the first API response. Context and quota use different threshold curves: 50% context is ordinary
working state, 50% of a rate limit is already worth watching.

### Windows: a session that stops responding

One member PC had whole sessions stop: no screen update, no tool result, no reply (dist issue #17,
Claude Code 2.1.325). One stop has a record: the stopped session's `claude --debug` log and the
commands of a second session, with their output and timestamps. The two agree.

- The stopped session sent an API request and logged nothing more. A status-line process started
  in the same second.
- About two minutes later that process had one thread. The thread was suspended, and the process
  had used no CPU time. The canon reads this as a process suspended from its start. That is an
  inference.
- The member then made the process run again by hand, before the canon advised against it. About
  3 s after that, the log read `could not be started (ENOMEM)`, and the stop ended.
- At about the same time the log reads `[event-loop-stall] blocked for 212132ms`. That line also
  carries the log's `[likely sleep/wake]` tag, which is a heuristic.

The cause is **not proven**. The member suspects endpoint security software that hooks process
creation. A file of that software changed before three stops that day. That timing match is weak,
and the logs of that software are encrypted.

The points below are the canon's reading of that one report. They are an inference, not a
measurement.

- **A change to the script is unlikely to end it.** A suspended process runs no code, so no line
  of `harness-statusline.js` can end the stop. In the recorded stop the process had used no CPU
  time before the resume. The `ENOMEM` text fits a stop at process start, and the canon cannot
  explain the code.
- **Every process that Claude Code starts may carry the risk**: a hook, a Bash tool command, an
  MCP server. The member also found a suspended `bash` of the Bash tool. The status line starts a
  process after each reply, also in a session that runs no command. On Windows with Git Bash,
  Claude Code runs the status line through Git Bash.
- **You cannot switch the status line off yourself.** Managed settings deliver it, and a member
  setting does not turn a managed status line off. If your sessions stop, tell the owner of the
  harness. The owner can remove the status line from the managed settings for the whole org. That
  lowers the risk and does not remove it.
- **Do not resume a suspended process by hand.** A security product can hold a process on purpose,
  and a resume goes around that check. Do not end the process either until the administrator of
  that product answers. Nobody tested what such a product does when its held process is ended.
  Give the administrator the `[event-loop-stall]` line and the output of the command below.

From a second terminal, this read-only command lists each `node` or `bash` process whose every
thread is suspended. It changes nothing. It was tested once, in PowerShell 7, on a `node` process
that the test itself had suspended.

```
Get-Process node, bash -ErrorAction SilentlyContinue | Where-Object { $_.Threads.Count -gt 0 -and -not ($_.Threads | Where-Object { $_.ThreadState -ne 'Wait' -or $_.WaitReason -ne 'Suspended' }) } | Select-Object Id, ProcessName, StartTime
```

Three more stops on that PC have no record of their cause. Claude Code 2.1.330 fixes two other
causes of a session that stops for minutes, so update first. A public report on the Claude
desktop app (anthropics/claude-code#111408) measures a process start that blocks the main thread
for about 3.5 s under another security product. It is context, not proof of this cause.

## Upstream reports (`report-issue` skill)

`/ywr-harness:report-issue <description>` — send a defect or request to the canon (ADR 0064). The canon
repo is private, so the report is filed as an issue on the PUBLIC dist repo `orcait-co/ywr-harness`,
and the canon's session-start inbox lists every open dist issue (ADR 0085 — no label is set, because
GitHub drops one set by a filer without push access). The skill drafts the body
(running + registered plugin versions, `claude --version`, OS, `owner/repo` + `.harness-version`,
the refresh nudge's verdict and `init.mjs --dry-run` output quoted verbatim, `git log --oneline -3`
of every file a re-run would change, a dedupe fingerprint), shows it, and files it only after ONE
confirmation — the reviewed file is what gets filed. It never includes file contents or diffs
(the tracker is public; the canon asks in-thread), never runs `harness-init`, and without `gh`
keeps the body and prints the by-hand URL (`NOT FILED`, exit 2).

## Artifact publish (skill)

`/ywr-harness:artifact-publish` — republish a declared claude.ai Artifact safely (ADR 0068). A
repo that commits a GENERATED Artifact source declares `source` + `check` on its
`artifacts.items[]` entry; the emitter enforces that the source exists and rides the drift check
through CI, and this skill closes the loop: list the declared items, run each check, ONE
confirmation, then the Artifact-tool publish with the enforced read-before-republish sequence
and a byte-level lockstep proof against the committed file. Never headless (headless sessions
have no Artifact tool — measured), never from a hook, never past a VIOLATION or a failed check;
an ownership refusal is reported, not worked around.

## Apply-now update (skill)

`/ywr-harness:update` — for the member who does not want to wait for the background auto-update
(ADR 0026), or whose install stayed on an old version. That update normally applies by a later session start, but it
can miss a machine with no signal. The skill reads the plugin's marketplace
version and scope from `claude plugin list --json`, runs the two CLI commands with `--json`
(`claude plugin marketplace update`, then `claude plugin update -s <scope>`), reports the on-disk
old → new from the result line, falls back to the text forms on a host without `--json`, never
accepts a marketplace-declared command (`-y`, `--accept-command`), and hands off the two
steps no skill can perform: `/reload-plugins` (a REPL built-in — the remedy for the update CLI's
own "restart required to apply"), and `/ywr-harness:harness-init` *only when* the ADR 0033 nudge
reports drifted toolchain files.
It never runs the scaffold refresh itself — the byte comparison alone cannot prove direction
(the `.harness-version` stamp orients the nudge's advice since ADR 0042, but a stampless repo
stays ambiguous), and an automatic re-run could revert a working tree deliberately newer than
the installed plugin (ADR 0034).

## Cloud loop run (skill)

`/ywr-harness:loop-run` is the procedure of one unattended run of the cloud loop (ADR 0278, ADR 0279, spec 0022). A
loop trigger prompt calls it and carries the queue of open items in the first user message. A model can call the
skill, so its description is narrow and its first step is a guard: without a queue block in that message the skill
stops and says so. It gets the repository values from the `loop` key of `.harness.json` through
`harness_config.mjs`, which validates the key: `base`, `landing`, `docs_only_skip_ci` and `depth_cap` (an integer from
1 to 10, default 3). A bad field warns and takes its default. The skill checks every branch name it uses against the
same safe-name rule. A failing `loop.base` stops the run with the reason `failure`, and a failing branch name from
GitHub is ignored and listed. The skill passes every title, body, comment and note through a file, never through the
command line. The depth cap counts only open loop
pull requests: a head branch that starts with `claude/loop-run-` in the same repository. Every other open pull request
is ignored. The skill starts `scripts/ci-wait.mjs` by the plugin path. It sends a push only when its tool list holds
`PushNotification`: once at a blocking stop and once when it loses the claim race. The queue end posts at most
one comment and sends no push (ADR 0285). Apart from these pushes, the host sends its own push when a run ends. Members start a
loop with `/ywr-harness:loop-start`. They never call `/ywr-harness:loop-run` by hand.

## Cloud loop start (skill)

`/ywr-harness:loop-start` starts, changes or stops the cloud loop of a repository that declares the `loop` key
(ADR 0278, ADR 0280, spec 0022). Only a person types it. It asks for on or off first, and off turns the trigger
off before anything lands (ADR 0284). It then lands the open loop pull requests, after one confirmation:
`ff-push` pushes the newest head to the base branch after `scripts/ci-wait.mjs` passes on that head alone, and
`merge` merges each pull request over REST, oldest first, after `scripts/ci-wait.mjs` passes on its head. With
on, it shows the open items of the handoff, marks each item whose trigger names a loop run, and takes the queue.
It asks for no interval: each new loop pull request starts the next run through a GitHub trigger (ADR 0285). It
writes the person's own trigger `ywr-harness loop · <owner>/<repo>` with the RemoteTrigger tool: the queue sits
in the trigger prompt, so a request commits nothing. A new trigger needs the ID of a cloud environment. The runs
bill the account that owns the trigger.

## Gate assets

`scripts/workflow-gates.mjs` is the workflow corpus gate (parse + behavioral gate over a workflow
corpus; `--dir` selects the corpus, default `.claude/workflows`). The plugin runner, locally and in
CI, calls it only when the plugin ships a `workflows/` directory, and the plugin ships none (ADR 0215).
A repo runs it on its own workflows. CI invokes `scripts/resolve-base.sh` (CI diff-range base
resolution — since ADR 0043 vendored by the scaffold as `scripts/harness/resolve-base.sh` and
invoked by the vendored workflow to resolve the PR base once, `MODE=blocking`).
`scripts/ci-wait.mjs` waits for the GitHub Actions runs of one commit and ends in one verdict line and one exit code
(ywr-harness spec 0019, ywr-harness ADR 0278). Start it by the plugin path from the repository work tree, never from the
plugin directory: it resolves the revision and the repository in the current directory.
`lib/selftest-lib.mjs` is the shared assertion core the selftests import, and `lib/selftest-runner.mjs`
is the suite engine of both runners (ADR 0231) — import them, do not run them.

## Prerequisites

- `node` 24.24.0 or later (ADR 0220, ADR 0275, ADR 0295; older versions get the prerequisite band) — runs every hook in the table above (`hooks/*.mjs`, with the shared `hooks/hook-lib.mjs`; Node
  costs ~70 ms per hook call against ~780 ms for pwsh, ADR 0116), the skills' scripts (`harness-init`,
  `report-issue`), the managed status line, `manifest-gate.mjs` and the
  workflow corpus gate `scripts/workflow-gates.mjs`. Absent `node`: those hooks cannot
  start on a member machine — the host reports a hook error and never a blocked call, since no
  hook can block; the selftest runner is itself a Node program, so it does not start without `node`.
- `pwsh` (PowerShell 7+) — not needed. No hook, skill script or selftest starts it (ywr-harness ADR 0220,
  ywr-harness ADR 0264), so the prerequisite check does not name it. No `.harness.json` runner starts it
  either: the closed set dropped `pwsh` (ywr-harness ADR 0263). No selftest starts the OS Windows PowerShell 5.1:
  the file-lock cases inject the error through a preload and run on every platform (ywr-harness ADR 0264).
- `python` — no script of the plugin runs it since 0.85.0 (ADR 0223). A repository that took an older scaffold keeps its
  `scripts/harness/*.py` files; `/ywr-harness:harness-init` names each one with a `retired:` line and never deletes it.

The prerequisite check (`hooks/prerequisites.mjs`, above) names `node` when it is missing
or too old at each session start, and `/ywr-harness:setup` installs it on your command.

Hooks run wherever the session runs; the gates and selftests are also exercised on Linux,
so nothing here may assume Windows.

## Gates

`selftest.mjs` is the single entry point — the manifest/wiring gate, the workflow corpus gate (one line
here, because the plugin ships no workflow), then every shipped `*.selftest.mjs`, each as its own `node` child:

```
node ./selftest.mjs
```

The two gates run first; the suites then run side by side (`--jobs=N`, default the CPU count
capped at 8; `--jobs=1` runs them one at a time). Each finished suite prints one `done` line, then
the results come back in discovery order: a failed suite in full, a passing suite as one line
plus any `SKIP` lines. `--full` prints every suite's whole output. To iterate on one component,
run its own `*.selftest.mjs` with `node`.

`manifest-gate.mjs` is deterministic and CLI-free; it is Node with built-ins only (ADR 0141). It fails on the defects with distribution
blast radius: `version` missing (omitted `version` falls back to the git commit SHA, so every
commit ships as a new version to every consumer), a hook path that does not resolve, a
regression from exec form to shell form where a path placeholder is used, and a release-notes
canon that lies (top `CHANGELOG.md` entry ≠ `plugin.json` version, or the artifact link
diverging between the CHANGELOG and the announce hook — ADR 0030).
`manifest-gate.selftest.mjs` proves it can fail — one or more mutations per check class (the
suite prints the count) plus an unmutated control, because a suite that only ever passes and a
gate that fails on everything score identically without the control. The control has earned its
place: it caught a broken identity gate while the negative suite was reporting every mutation
caught.

### Eval suite (host-coupled behavioral probes)

`evals/` is a `claude plugin eval` suite (Claude Code ≥ 2.1.269; ADR 0076, spec 0014). Where the
selftests above are hermetic — they call the scripts and never the host — each eval case runs a
fresh, isolated `claude -p` child with ONLY this plugin loaded and grades what came out: a
SessionStart hook's `additionalContext` reaching the model, `ywr-harness:verify` triggering on
natural phrasing, and the seven `disable-model-invocation` skills staying uninvoked. Every case pins `model:` to one worker model alias (`opus`, ADR 0103/0107), and `manifest-gate.mjs`
refuses a case that does not (or that carries an unknown frontmatter key or grader type — refusals the
runner would otherwise deliver only after the paid run). The runner forwards most `ANTHROPIC_*` and
`CLAUDE_CODE_*` variables, so an `ANTHROPIC_DEFAULT_*_MODEL`, a `CLAUDE_CODE_SUBAGENT_MODEL`, a `CLAUDE_CODE_WORKFLOW_SUBAGENT_MODEL`, a full-id
`ANTHROPIC_MODEL` or a `CLAUDE_CODE_USE_*` provider in your shell changes the model the child
runs, and the result JSON does not show it — unset them first (the session-start model-route warning
names any it finds). The child's effort has no flag and no
frontmatter key: set it once per shell, or the child runs opus at its default effort (unmeasured;
the sonnet child's was `high` at 2.1.278). The variable also overrides `/effort` for any `claude` session started later
from that shell, and every worker's pinned effort with it, so close the shell (or remove the variable) when the run is done — the session-start model-route warning names it until then.

```
$env:CLAUDE_CODE_EFFORT_LEVEL = 'low'                          # PowerShell, once per shell — the suite's effort pin (spec 0014 §4.3)
export CLAUDE_CODE_EFFORT_LEVEL=low                            # the same pin in bash/zsh
claude plugin eval . --no-publish                              # from the plugin root: two arms, 3 runs per case
claude plugin eval . --case <name> --runs 1 --ablation none     # iterate on one grader cheaply
claude plugin eval ywr-harness@ywrlabs                          # the INSTALLED copy — a member self-check
```

Every run is a paid model call on the operator's own plan. Native Windows has no sandbox backend,
so cases that would grant `Bash` are refused there — the suite is read-only cases only, and the
shell-needing skills, the `DirectoryAdded`/`ConfigChange` hooks and the two
scaffold nudges are NOT in it (their selftests and hand runs stay the verification). Results land
in `evals/results/` and are never committed. The suite is run by hand at each compat sweep
(spec 0012) and before a release; the ledger of what it measured is spec 0014.

`claude plugin validate --strict` is the richer manifest check but needs the CLI installed, so
it stays a local pre-commit habit rather than a CI step.

Fixtures live under the OS temp directory with exception-safe teardown — the runner never
writes into the host repository, and it runs unchanged against a read-only mount. An empty
discovery set exits 1, and a skipped gate is reported as skipped rather than folded into the
pass count: both would otherwise be a gate judged from the wrong observable.

CI runs the same entry point on both OSes (ADR 0071), on different triggers. The Linux run is the
script gate `harness-gates.yml` executes on `ubuntu-latest` on every push to main and every pull
request (the gate of record, ADR 0024). `.github/workflows/plugin-windows.yml` runs it on
`windows-latest` as a 4-shard matrix (`node selftest.mjs --shard=i/N` — the runner deals the
discovered suites round-robin, so the shards partition the set by construction and no suite list
lives in the yaml) on dispatch only (ADR 0245). Between dispatches the Windows evidence is the
owner's local run of the same entry point before each slice closes. `.github/workflows/plugin.yml`
runs `manifest-gate.mjs` on one ubuntu job for the release tag (`ywr-harness--v*`) and for a change
to its own yaml; the release waits for that run. Both OSes matter: hooks run on member machines (Windows) while a
consuming repo's gates run on Linux, and the same runner serves both.

A consuming repo's CI cannot reach these scripts through the plugin — `${CLAUDE_PLUGIN_ROOT}`
is substituted when Claude Code spawns a hook, not in an arbitrary CI step. So the scaffold
**vendors** them instead (ADR 0014): `/ywr-harness:harness-init` copies `scripts/harness/*.mjs`
and `.github/workflows/harness-gates.yml` into the consumer, and `manifest-gate.mjs` enforces
byte identity between the two copies so a fix here cannot silently fail to reach them. A
reusable workflow (`on: workflow_call`) was rejected — it needs cross-repo Actions access
widened from `none` to `organization`, which opens every workflow in this repo to the whole org.

### Declared coverage debt

The gate prints `coverage: shipped=N with-selftest=N uncovered=N` on every run and names the
uncovered files. Nothing is excluded from that count but the selftests themselves — excluding
the runner, the gate, or the shared lib would narrow the population without saying so, which
is how a partial count comes to read as full coverage.

Currently uncovered: `harness_config.mjs`, `harness_git.mjs` and `placement.mjs` (exercised only through the
scripts that import them), `hooks/mods.mjs`, and the runner helpers `lib/selftest-glob.mjs`, `lib/selftest-lib.mjs`,
`lib/selftest-reporter.mjs` and `lib/selftest-runner.mjs` (exercised only through the runners). The gate's own `UNCOVERED` line is the list of record. `resolve-base.sh` left this list with ADR 0043 — its selftest is ported
hermetic (fixture repos, all ten cases deterministic on every platform).

The count reads `template-payload-excluded=N` separately for files under `templates/` — payload
this plugin copies rather than runs, which cannot have a selftest here. Three of them are the
exception: `.githooks/pre-commit` and `.githooks/pre-push` are the only shipped artifacts that
can block a commit or a push, so `githooks.selftest.mjs` runs them for real, in throwaway git
repositories, against real staged changes and real commit ranges; and the vendored workflow's
`Fail on a committed enabledPlugins` step (ADR 0022's CI half) is extracted from the template by
`ci-enabled-plugins.selftest.mjs` and run the same way. They stay in the excluded count — it is a
placement-based rule, not a claim that nothing tests them.

## Installing this alongside an existing harness

Hook deduplication is by command string (`hooks.md`), and a plugin's path placeholder is
`${CLAUDE_PLUGIN_ROOT}` while a repo's is `${CLAUDE_PROJECT_DIR}` — the strings can never
match, so **nothing is deduplicated**. A repo that already registers these hooks in
`.claude/settings.json` will fire both copies. Consequences are not uniform:

- Visibility hooks emit duplicate banners (noise).
- Permission-decision hooks are safe by precedence (`deny > defer > ask > allow`), so a
  duplicated guard cannot be weakened.

This plugin **replaces** those registrations. Remove the repo's own hook block when installing.
Hooks registered for *other* events, or for the same event with a different purpose, coexist
correctly — all matching hooks run in parallel.
