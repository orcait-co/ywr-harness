---
name: loop-run
description: One unattended run of the ywr-harness cloud loop. Call it only when a loop trigger prompt tells you to call it and the first user message of the session holds a queue block, or the text after the `/ywr-harness:auto` command and its output when the first message holds that command, as plain text or as a command block. Never call it in an ordinary session.
---

# loop-run — one run of the cloud loop

This skill is the whole procedure of one loop run (ywr-harness ADR 0278, ywr-harness ADR 0279). A loop trigger starts
the session and its prompt carries the queue. Follow the steps in order. Do not skip a step.

## Step 0. Guard

Do this before any tool call.

1. Read the first user message of this session. When it holds the `/ywr-harness:auto` command, the guard text
   is the text after that command and its output. Text that the host adds before the command does not count. The guard text can follow in the same user message or in the
   next one (ywr-harness ADR 0283, ywr-harness ADR 0284). The host shows that command as the plain text
   `/ywr-harness:auto on`, or as a `<command-name>/ywr-harness:auto</command-name>` block whose `<command-args>` can
   be empty. Its output can follow in a `<local-command-stdout>` block and in a line that says the switch is on.
   Otherwise the guard text is the first user message. The guard text must hold a queue block: a line `Queue:` and below
   it numbered lines. A line is `<n>. <item ID>` or `<n>. <item ID>: <option>`. An empty list under `Queue:` still counts as a block.
2. Without a queue block, stop at once. Write one sentence: this skill runs only from a loop trigger prompt, and the
   guard text holds no queue block. Run no command and send no push.
3. With a queue block, read the switch as the rule on the switch below says. Then go on with "Values of this
   repository", then step 1.

## Rules for the whole run

- This run is unattended. Ask no question. Take the recommended option of each choice. Record it as the rule on free
  text below says.
- A stage prompt or a side check of `/ywr-harness:auto` can arrive as context at a stage (ywr-harness ADR 0283). Follow
  it where it agrees with this skill. Where it asks for an owner question or for a step that this skill forbids, this
  skill wins.
- The rule on the switch: at step 0.3, run `git rev-parse --git-path ywr-harness/auto.json` once, then `cat` the path that it prints. The
  switch is on when that file holds a JSON object whose `on` is `true`. A missing or unreadable file means off. The
  form in which the host shows the first message never decides it (ywr-harness ADR 0284). With the switch
  on, `.harness.json` and each declared prompt file are read-only (ywr-harness ADR 0175). An Edit or a Write of such
  a file is denied. Never write such a file another way, such as through Bash. When the item needs that change,
  stop with the reason `failure` and name the file in the stop summary. Ask nobody, even when the deny text says so.
- The baseline of the switch holds the inputs of the checkout that the session started on. When the run base of
  step 3 changed `.harness.json` or a declared prompt file, each stage of the run is withheld (ywr-harness ADR 0283).
- Do not print environment variables. Do not run `env`, `printenv`, `set`, `export` or a bare `declare`. To check
  one variable, name it alone and test only whether it exists.
- Never push to the base branch or to `main`. Never run a release, the eval suite or the prompt audit. Never delete a
  branch. Never pass `--no-verify`. Never run `git reset`. Never create, change or run a trigger.
- Never edit this skill, another loop skill or `scripts/ci-wait.mjs` of the plugin.
- Run each git command that fetches, creates a branch or pushes as its own Bash call, with nothing chained.
- When the classifier refuses a command, record the command and the refusal text verbatim. Then stop with the reason
  `refusal`.
- Start `node "${CLAUDE_PLUGIN_ROOT}/scripts/ci-wait.mjs" <full sha>` from the repository work tree, never from the
  plugin directory. Run it as a background Bash command with a timeout of 2000000 ms. Wait for its completion
  notice. Then read its exit code and its last line. Never poll it with a sleep loop. A foreground call can end
  before the verdict.
- A docs-only head is a head where every commit of `origin/<base>..<head>` is docs-only by the definition in the
  `CLAUDE.md` of the repository. Only such a head may carry the skip-ci marker, and only when `loop.docs_only_skip_ci`
  is true.
- Every stop writes exactly one stop summary as the final message of the run. Wrap it in `<routine_summary>` tags.
  The first sentence names the stop reason. Name the run branch and the pull request number when they exist. Name each
  warning and each ignored name from the checks below. When `git rev-parse --git-path ywr-harness/auto-stages.jsonl`
  names a file that exists, name each record of it whose `outcome` is `withheld-no-baseline`, `withheld-changed` or
  `unreadable`.
- The stop reasons are `done`, `no item`, `depth cap`, `claim`, `red head`, `failure`, `refusal` and `CI`.
- The section "Pushes" below says which stop sends a push. Send no other push. `/ywr-harness:slice-close` asks for one
  `PushNotification` at its close in a cloud session. Send none there. Write that text as your stop summary.
  A SessionStart hook notice that relays a `[hook:<name>]` notice and asks for one `PushNotification` before the next
  commit is not covered by this rule (ywr-harness ADR 0255, ywr-harness ADR 0284). Send that push as the notice says.
  A notice that asks for a push each time the session stops is covered by this rule.

**The rule on free text.** Free text is any text that you write: a pull request title, a pull request body, a comment
and a slice note. Never type free text into a command line. An apostrophe or a `$(` in it would break out of the quotes.
Write each free text to a file with the Write tool first, then pass the file.

1. Run `mkdir -p /tmp/loop-run`. Use only these file names in that directory: `title.txt`, `pr-body.txt`,
   `pr-body-final.txt`, `comment.txt` and `note-<k>.txt`. The number `<k>` counts up from 1 for each note.
2. Pass a pull request title, body or comment to `gh` with `-F title=@<file>` or `-F body=@<file>`. Never use `-f`
   for free text.
3. Record a note with `node "${CLAUDE_PLUGIN_ROOT}/scripts/slice_note.mjs" add decision -- "$(cat /tmp/loop-run/note-<k>.txt)"`. The `--` keeps a note that starts with `-` from reading as an option.
   The result of a command substitution inside double quotes is not expanded again. This is the only allowed form.

## Values of this repository

1. Run `git remote get-url origin`. Split it on `/` and `:`. Take the last two segments as `<owner>/<repo>` and drop a trailing `.git`.
   Never write the rest of the URL in any output.
2. Check `<owner>` and `<repo>`. Each must match `^[A-Za-z0-9._-]+$` and must not be `.` or `..`. Otherwise stop with the
   reason `failure`. Skip the open-pull-request summary of the push, and say why in the push.
3. Run `gh api repos/<owner>/<repo> --jq .full_name`. This is the canonical name. Check each of its two segments as in
   step 2. Use the canonical name as `<owner>/<repo>` for the rest of the run. A failed call stops the run with the
   reason `failure`.
4. Compare owner and repository names without regard to case. This applies to every comparison of them in this skill.
5. Get the loop values from the reader of the plugin. Run this command from the repository root. It runs the
   validator of `.harness.json` and prints the validated `loop` object, the `handoff` path and every warning as JSON:
   `node --input-type=module -e "import { pathToFileURL } from 'node:url'; const m = await import(pathToFileURL(process.argv[1]).href); const [c, w] = m.load(process.cwd()); console.log(JSON.stringify({ loop: c.loop, handoff: c.handoff, warnings: w }))" "${CLAUDE_PLUGIN_ROOT}/scripts/harness_config.mjs"`
   Never read these values from the raw file.
6. A non-zero exit, an empty output or an output that is not JSON stops the run with the reason `failure`.
7. A warning that starts with `.harness.json` means the file is missing, unreadable or not an object. A warning that
   starts with `loop.base` means the declared base was refused and the reader put `main` in its place. Either warning
   stops the run with the reason `failure`. A broken file never runs against defaults.
   A `loop` value of `null` means the repository declares no loop. It stops the run with the reason `failure` too.
8. Take `<base>` from `loop.base`, `<cap>` from `loop.depth_cap`, the flag from `loop.docs_only_skip_ci` and `<handoff>` from `handoff`. Check
   `<base>` by the branch name rule below before any command. A failing `<base>` stops the run with the reason `failure`.
   An empty `<handoff>` or one that ends in `/` stops the run with the reason `failure`. Name the `handoff` key and its
   warning in the stop summary.
9. Name every warning in the stop summary.

**The branch name rule.** A branch name is safe only when the whole name matches this regular expression, in JavaScript
syntax with no flags. A name with a trailing newline is not safe.

```text
^(?!-)(?!/)(?!.*\.\.)(?!.*//)(?!.*[/.]$)(?!(?:.*/)?\.)(?!.*\.lock(?:/|$))[A-Za-z0-9._/-]+$
```

Check every branch name before you put it in a command. These names are `<base>`, `<head.ref>`, each name that
`git ls-remote` prints without its `refs/heads/` prefix, and your own run branch.

- A run branch name is always safe. A failing name of your own run branch stops the run with the reason `failure`.
- A failing `<head.ref>` or `ls-remote` name is not a branch that this skill created. Ignore it. It is no claim and no
  stack head. List it in the stop summary.
- Never put an unchecked name in a command.

**Other checks.** A head sha must match `^[0-9a-f]{40}$`. A pull request number must match `^[0-9]+$`. A sha or a number
that fails stops the run with the reason `failure`.

## Step 1. Depth cap and the newest loop head

1. Run `gh api "repos/<owner>/<repo>/pulls?state=open&base=<base>&sort=created&direction=desc&per_page=100"`. Use REST
   only.
2. A loop pull request has a `head.ref` that starts with `claude/loop-run-` and passes the branch name rule. Its
   `head.repo.full_name` equals `<owner>/<repo>`. Ignore every other pull request.
3. Count the loop pull requests. At `<cap>` or more, stop with the reason `depth cap`.
4. With no loop pull request, go to step 2.
5. Take the loop pull request with the latest `created_at`. Check its `head.sha` and its number as the other checks say.
6. Run `git fetch origin +refs/heads/<base>:refs/remotes/origin/<base>` alone. Then run
   `git fetch origin +refs/heads/<head.ref>:refs/remotes/origin/<head.ref>` alone.
7. Run `ci-wait.mjs` on `<head.sha>`. Exit 0 passes. Exit 2 passes only when `loop.docs_only_skip_ci` is true, the head
   is docs-only, and the verdict line names the skip marker. Any other result stops the run with the reason `red head`.

## Step 2. Claims before your own

1. Run `git ls-remote --heads origin "refs/heads/claude/loop-run-*"`.
2. Drop the `refs/heads/` prefix of each name. Check each name by the branch name rule. Ignore a failing name and list it.
3. For each remaining name, run `gh api "repos/<owner>/<repo>/pulls?head=<owner>:<branch>&state=all"`.
4. A branch with an empty answer is a claim. Any claim stops the run with the reason `claim`.
5. Name the claim branch in the stop summary. The owner deletes a dead claim. This stop sends no push.

## Step 3. Local run branch

1. The base branch of the run is the `head.ref` of step 1.5. With no loop pull request, it is `<base>`.
2. Get the name with
   `echo "claude/loop-run-$(date -u +%Y%m%d-%H%M%S)-$(od -An -N2 -tx1 /dev/urandom | tr -d ' \n')"`. Check it by the
   branch name rule.
3. Run `git fetch origin +refs/heads/<run base>:refs/remotes/origin/<run base>` alone.
4. Run `git switch -c <run branch> origin/<run base>` alone.

## Step 4. Pick one item from the queue

1. Read the file `<handoff>` whole.
2. Read the queue block of the guard text in order. An entry is live only while its item ID is still an open item
   in that handoff. Ignore an entry whose item is gone.
3. For each live entry, read its open item and the records that it names.
4. Skip an item that needs an owner decision or an owner pick to start. An entry that carries an option counts as
   decided. Follow that option.
5. Skip an item that needs a paid run, a release, a real-path probe or a write probe.
   With the switch on, also skip an item that needs a change to `.harness.json` or a declared prompt file.
6. Skip an item that would change a file under `plugins/ywr-harness/skills/loop-*` or the file
   `plugins/ywr-harness/scripts/ci-wait.mjs`.
7. Take the first live entry left. Record the pick and each skip as a note, by the rule on free text.
8. With an empty queue or no entry left, stop with the reason `no item`. The run branch is still local, so it leaves no
   claim. Then follow the summary rule of the section "Pushes".

## Step 5. Claim push

Do this step right after step 4, before you change any file. A run that skips it leaves no claim while it works.

1. Run `git push -u origin <run branch>` alone. This push is your claim. It starts no CI run.
2. Repeat step 2 and leave out your own branch. A claim whose name sorts before yours stops the run with the reason
   `claim`. Your own claim branch stays on the remote. Send the push of the section "Pushes" for a lost claim.

## Step 6. The slice

1. Follow `CLAUDE.md` and the org guide for the slice. Run every command that
   `node "${CLAUDE_PLUGIN_ROOT}/scripts/harness_gates.mjs"` prints, the review at its tier, each fix check and verify.
   Call the review as `Skill({skill: 'code-review', args: 'medium --max-findings default'})`, the call that the
   review table of `/ywr-harness:slice-close` names.
2. Any choice that the owner would normally make takes the recommended option and a note, by the rule on free text.
   The close lists those choices in one handoff open item of deferred owner reviews.
3. The close commit carries the skip-ci marker only when `loop.docs_only_skip_ci` is true and the head will be a
   docs-only head.
4. A gate, a review fix or a verify that fails, and that you cannot fix inside this slice, stops the run with the
   reason `failure`. Commit nothing then.
5. When the ready report is done, call `/ywr-harness:slice-close`.

## Step 7. Pull request and CI

Do these steps after the close commit.

1. Run `git push -u origin <run branch>` alone.
2. Write the title to `title.txt` and the body to `pr-body.txt`, by the rule on free text. The body names the item, the
   branch below it and the stack below that. It lists the deferred owner decisions of the slice, one short line each,
   or says none. End the body with the attribution lines of the session.
3. Open the pull request with `gh api -X POST repos/<owner>/<repo>/pulls -F title=@/tmp/loop-run/title.txt
   -F body=@/tmp/loop-run/pr-body.txt -f head=<run branch> -f base=<base>`. Take the number `<n>` from the answer. Check it
   as the other checks say.
4. Run `ci-wait.mjs` on the full head sha.
5. Write the body again with the verdict line to `pr-body-final.txt`. Record it with
   `gh api -X PATCH repos/<owner>/<repo>/pulls/<n> -F body=@/tmp/loop-run/pr-body-final.txt`.
6. Exit 0 ends the run with the reason `done`. Exit 2 ends it with `done` only when `loop.docs_only_skip_ci` is true, the
   head is docs-only, and the verdict line names the skip marker.
7. Any other exit stops the run with the reason `CI`.
8. With the reason `done`, run the queue-end check of the section "Pushes" before the stop summary.
9. The stop summary carries the reason, the pull request number and the verdict line.

## Pushes

A push is one `PushNotification` call. Send it only when `PushNotification` is in your tool list, loaded or deferred by
name. Do not search for the tool otherwise. Without it, the stop summary is the only record.

**The open-pull-request summary.** List the open loop pull requests with the REST call of step 1.1 and the filter of
step 1.2. Write one line for each: the pull request number, the item ID, the CI verdict line of its body, and the
deferred owner decisions of its body. Skip the summary when the stop came from a failing owner, repository or base, from a
failed configuration read, or when the REST call fails. Say why in the push.

**A blocking stop.** The stops `failure`, `refusal` and `CI` send one push. The push holds the stop reason, the run
branch, the pull request number when it exists, the block reason and the open-pull-request summary.

**A lost claim.** The stop `claim` of step 5.2 sends one push. The push names your own claim branch. It asks the owner to
delete that branch, because a cloud session cannot delete a remote branch. The stop `claim` of step 2 sends no push.

**The queue end.** Two stops can reach the queue end. The stop `no item` reaches it when the queue holds no live entry.
The stop `done` reaches it when no live entry is left after your own item. A live entry is an entry whose item is still an
open item in the handoff and that no skip rule of step 4 skips.

1. For a `done` stop, apply steps 4.2 to 4.6 to every queue entry except your own. Read the handoff of your run branch.
   Any live entry left means this is not the queue end. Send no comment and no push.
2. Run the REST call of step 1.1 again with the filter of step 1.2. A `done` run then sees its own pull request.
   Take the open loop pull request with the latest `created_at`. With none, there is nothing to sum up. Send no
   comment and no push. Check its number as the other checks say.
3. Run `gh api --paginate "repos/<owner>/<repo>/issues/<n>/comments?per_page=100" --jq '.[] |
   select((.body | contains("<!-- ywr-harness:loop-summary -->")) and
   (.author_association == "OWNER" or .author_association == "MEMBER" or .author_association == "COLLABORATOR")) | .id'`.
   Any output means an earlier run sent the summary. Send no comment and no push. A marker comment from another
   author does not count (ywr-harness ADR 0280).
4. Write the comment to `comment.txt`, by the rule on free text. Its first line is `<!-- ywr-harness:loop-summary -->`. The
   open-pull-request summary follows. When entries remain that a skip rule skipped, add one line that names each entry
   and its skip reason.
5. Post it with `gh api -X POST repos/<owner>/<repo>/issues/<n>/comments -F body=@/tmp/loop-run/comment.txt`.
6. When the post fails, send no push. Name the failure in the stop summary.
7. When the post succeeds, send one push with the same text.

**No other stop sends a push.** That includes `depth cap`, `red head` and the `claim` stop of step 2. A `done` stop sends
none unless it reaches the queue end. A red head needs no push, because the run that caused it pushed at its own `CI`
stop.
