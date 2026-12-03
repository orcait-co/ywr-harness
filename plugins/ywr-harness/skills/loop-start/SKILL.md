---
name: loop-start
description: Start, change or stop the ywr-harness cloud loop of this repository. Takes the on or off choice, lands the open loop pull requests, takes a queue of open handoff items, then writes the person's own loop trigger on claude.ai (create or update, never a commit). The off choice turns the trigger off first and can then land the open stack. Use when the person wants the cloud loop to work through items, to change its queue, to start it again after a landing, or to turn it off.
disable-model-invocation: true
---

# loop-start — start the cloud loop of this repository

This skill writes the loop trigger of the person who types it (ywr-harness ADR 0278, ywr-harness ADR 0279,
ywr-harness ADR 0280, ywr-harness ADR 0285, ywr-harness spec 0022). Each trigger run calls `/ywr-harness:loop-run` with the queue that this
skill puts in the trigger prompt. Follow the steps in order.

## Rules for the whole skill

- Ask each question with AskUserQuestion. A stop names its reason in one sentence.
- Do not print environment variables. Do not run `env`, `printenv`, `set`, `export` or a bare `declare`.
- Commit nothing. Push nothing, except the landing pushes and the branch deletions of step 4, each after the person
  says yes.
- Write the trigger only with the RemoteTrigger tool. Never fetch a claude.ai page for it.
- Never put a name in a command before it passes its check. The checks are the section "The branch name rule" and the
  paragraph "Other checks" of `${CLAUDE_PLUGIN_ROOT}/skills/loop-run/SKILL.md`. Read both once, before step 1. The owner
  and repository check is step 2 of "Values of this repository" in that file.
- Run each git command that fetches or pushes as its own Bash call, with nothing chained.
- Start `node "${CLAUDE_PLUGIN_ROOT}/scripts/ci-wait.mjs" <full sha>` from the repository work tree as a background Bash
  command with a timeout of 2000000 ms. Wait for its completion notice. Then read its exit code and its last line.
- **The CI rule.** Exit 0 passes. Exit 2 passes only when its verdict line names the skip marker, `loop.docs_only_skip_ci`
  is true, and every commit of the range is docs-only. Check that with
  `git log --name-only --format= -z origin/<base>..<head sha>`: every file of every commit must be docs-only by the
  definition in the repository `CLAUDE.md`. Any other result fails. A failure stops the skill and quotes the verdict line.

## Step 1. Values

1. From the repository root, run the reader of the plugin. It prints the validated values and every warning as JSON:
   `node --input-type=module -e "import { pathToFileURL } from 'node:url'; const m = await import(pathToFileURL(process.argv[1]).href); const [c, w] = m.load(process.cwd()); console.log(JSON.stringify({ loop: c.loop, handoff: c.handoff, warnings: w }))" "${CLAUDE_PLUGIN_ROOT}/scripts/harness_config.mjs"`
2. A non-zero exit or an output that is not JSON stops the skill.
3. A warning that starts with `.harness.json` or `loop.base` stops the skill. Show the warning. A run of
   `/ywr-harness:loop-run` stops on the same warnings.
4. `loop` is `null` when `.harness.json` declares no `loop` key. Then stop, and print the key to add:
   `"loop": { "base": "main", "landing": "merge", "docs_only_skip_ci": false, "depth_cap": 3 }`. Say that `base` must be
   the default branch of the repository, so it changes when the default is not `main`. Say that `landing`
   `ff-push` fits a `main` without branch protection. Say that the key starts nothing: only a person who types this
   skill starts the loop (ywr-harness ADR 0287). When item 6 stops the skill, or item 12 finds an empty queue, print
   their additions in the same answer.
5. Show every other warning. A warning that starts with `loop.` means the reader used the default of that field. Ask
   whether to go on with the defaults. A no stops the skill.
6. `handoff` must be a file path. An empty value or a value that ends in `/` stops the skill: a loop run reads one
   handoff file. Print the line `"handoff": "docs/handoff.md"` and the section of "The open items section" below. Say
   that a repository with its own handoff file declares that path instead, and that the file needs the same section.
7. Run `git remote get-url origin`. Take `<owner>/<repo>` as step 1 of "Values of this repository" in
   `/ywr-harness:loop-run` says, and check both names. A URL that is not a GitHub URL stops the skill. Never show the
   rest of the URL.
8. Run `gh auth status`. A non-zero exit stops the skill. Tell the person to run `! gh auth login`.
9. Run `gh api repos/<owner>/<repo> --jq .full_name`. Check both names again. Use this canonical name from here on.
   Compare owner and repository names without regard to case.
10. Run `claude plugin list --json`. Take the `id` of the object whose `id` starts with `ywr-harness@`. Without one, the
    plugin id is unknown. Note that, and go on.
11. Read the declared stages of `/ywr-harness:auto` with the parser of the plugin (ywr-harness ADR 0283):
    `node --input-type=module -e "import { pathToFileURL } from 'node:url'; import { readFileSync } from 'node:fs'; const m = await import(pathToFileURL(process.argv[1]).href); const d = m.parseDecl(JSON.parse(readFileSync('.harness.json', 'utf8'))); console.log(JSON.stringify({ stages: Object.keys(d.stages), problems: d.problems }))" "${CLAUDE_PLUGIN_ROOT}/hooks/decision-prompts.mjs"`
    Keep the list `stages`. An empty list means that no stage is declared. Show each problem line. A non-zero exit
    or an output that is not JSON is a failed read. Tell the person the exit code and the output. The list is then
    unknown.
12. Read the file that `handoff` names, from the repository root. Decide whether the queue is empty. Three cases make it
    empty: the file is missing, or it has no line `## Open items`, or that section holds no bullet that starts with
    `- **` and an ID. The section ends at the next `## ` heading. Keep which case holds. This item stops nothing. Step 3
    uses the result, so a person with an empty queue can still turn the loop off (ywr-harness ADR 0287).

## Step 2. The trigger lookup

1. Run the RemoteTrigger action `list`. The loop trigger name is `ywr-harness loop · <owner>/<repo>`, with a middle
   dot (U+00B7). Match each trigger name to it without regard to case.
2. Two or more matches stop the skill. Name each match with its ID.
3. With one match, run the action `get` on it. Keep its ID, its `environment_id` and its cron. Keep its queue block
   from the message of `job_config.ccr.events` that holds the line `Queue:`. A trigger with two messages has an empty
   derived prompt, so never read the queue there. From the same message, keep the base branch that the line
   `The GitHub trigger of this loop filters on the base branch <base>.` names. A message without that line has no
   attached base.
4. With no match, look for any trigger whose name starts with `ywr-harness loop · `. Keep the `environment_id` of the
   first one as the offered environment.

## Step 3. On or off

The choice comes before the landing, so the off choice turns the trigger off before any wait for an open stack.

A loop trigger starts no run on a clock. A GitHub trigger starts a run when a loop pull request opens
(ywr-harness ADR 0285). The cron `0 0 1 1 *` marks a trigger whose GitHub trigger is attached. The cron `0 0 2 1 *`
marks a trigger that waits for it. Each cron fires once each year.

1. With an empty queue (step 1.12) and no trigger from step 2, stop before the choice. Print the section of "The open
   items section" below. Say which case holds: the file to create, the text to add or the first item to add. Step 2
   only reads, so a repository with no queue creates no trigger (ywr-harness ADR 0287).
2. With an empty queue and a trigger from step 2, offer the off choice only. Say that the on choice needs a queue. Print
   the same section. Ask whether to turn the trigger off. A yes goes on as item 4 says. A no ends the skill.
3. Otherwise ask: on or off.
4. Off with a trigger: run the action `update` with `{"enabled": false}`. Relay the answer. A refused update stops
   the skill. Go to "Step 4. Land the open stack" on the off path (ywr-harness ADR 0284).
5. Off with no trigger: say there is no trigger to turn off. Go to "Step 4. Land the open stack" on the off path.
6. On: say that the skill starts the first run after the write. Say that each new loop pull request starts the next
   run. Say that a full stack starts no run until the person lands it and runs this skill again.

## Step 4. Land the open stack

On the off path, the trigger is already off, so no new run starts on the stack while it lands. The off path ends
after this step and never reaches the queue.

1. Run `gh api "repos/<owner>/<repo>/pulls?state=open&base=<base>&sort=created&direction=asc&per_page=100"`.
2. Keep the loop pull requests by the filter of step 1.2 of `/ywr-harness:loop-run`. Check each number and head sha.
3. Run `git ls-remote --heads origin "refs/heads/claude/loop-run-*"`. Check each name, and drop each name that fails.
   A remaining name with no pull request in any state is a claim. Use
   `gh api "repos/<owner>/<repo>/pulls?head=<owner>:<branch>&state=all"` to tell.
4. With no loop pull request, show each claim. A claim can belong to a run that is still working. On the off path, say that
   the trigger is off or that there was none, then end the skill. Otherwise go to step 5.
5. Show each loop pull request, oldest first: number, title, head branch and the CI verdict line of its body. Ask
   whether to land the whole stack now. ywr-harness ADR 0270 decision 8 forbids a new queue over an open stack. A no
   stops the skill. On the off path, a no ends the skill and the trigger stays off.
6. Run `git fetch origin +refs/heads/<base>:refs/remotes/origin/<base>` alone. Fetch each loop head branch with an
   explicit refspec, each alone.
7. With `landing` `ff-push`, take the newest loop pull request. Each older loop head must be its ancestor: run
   `git merge-base --is-ancestor <older head sha> <newest head sha>` for each one. A non-zero exit stops the skill
   and names both pull requests.
8. Run `ci-wait.mjs` on the newest head sha and apply the CI rule. On a pass, run
   `git push origin <newest head sha>:refs/heads/<base>` alone.
9. With `landing` `merge`, push nothing. Take each loop pull request, oldest first. Run `ci-wait.mjs` on its head sha
   and apply the CI rule. On a pass, run
   `gh api -X PUT repos/<owner>/<repo>/pulls/<n>/merge -f merge_method=merge -f sha=<head sha>`. Fetch the base again
   before the next pull request.
10. A refused push or a refused merge stops the skill. Quote the GitHub message.
11. Fetch the base again. A landed head is a loop head that is now an ancestor of `origin/<base>`. Check each one with
    `git merge-base --is-ancestor`.
12. List the landed head branches and each claim. Ask whether to delete them. On a yes, run
    `git push origin --delete <branch>` alone for each one. Never offer a head that did not land. A claim of a running
    run must stay.
13. When `<owner>` is an organization, run `gh api orgs/<owner>/settings/billing/usage/summary` and show the Actions
    lines. A failed call is a note only.
14. On the off path, end the skill here. Say that the trigger is off and name each landed pull request.

## Step 5. The queue

1. Read the handoff file whole. Take the open items: the bullets of its open items section, each starting with its ID.
2. Mark each item whose trigger line names a loop run, such as "a loop run picks it".
3. Show the items, marked ones first. Show one line each: ID, a short summary and the mark. Show the queue of the
   current trigger when one exists.
4. Ask for the queue. Offer the marked items in list order as the default, and the current queue when one exists. The
   person can type IDs in order.
5. An ID that is not an open item of the handoff is refused. Ask again. An empty queue is refused: the off choice of
   step 3 stops the loop.
6. For each unmarked item in the queue, ask the person for its option in one line. The queue entry carries it.
7. An entry option is one line of plain text. Refuse a control character or the text `Queue:`.
8. When the list `stages` of step 1.11 is not empty, name the stages and ask whether each run turns
   `/ywr-harness:auto` on. Recommend yes: each run then gets the stage prompts and the side checks of this repository.
   Say that each side check bills the person's account. With an unknown list, ask too, say that the read failed and
   recommend no. With no stage, ask nothing: the answer is no.

## Step 6. The trigger write

1. Build the trigger prompt from the template below. Put the queue block at its end.
2. Build `job_config` as the body below shows. Use a new random UUID for each message:
   `node -e "console.log(crypto.randomUUID())"`. On a yes to step 5.8, `events` holds two messages. The first one is
   exactly `/ywr-harness:auto on`. The second one is the trigger prompt. On a no, `events` holds the trigger prompt alone.
3. `enabled_plugins` holds the plugin id of step 1.10, or `[]` when it is unknown.
4. `extra_marketplaces` holds the marketplace of that id from `claude plugin marketplace list --json`, as
   `{"name": <name>, "source": <its source object>}`. Send it only when the source is a `github` source, or a `git`
   source whose URL starts with `https://github.com/` and holds no `@`. Otherwise send `[]`. A local path or a URL with
   a credential never leaves the machine.
5. The trigger is attached when the cron of step 2.3 is exactly `0 0 1 1 *` and its attached base equals `<base>`. Any
   other trigger needs the GitHub trigger. The action `get` shows no GitHub trigger, so these two marks are the only
   record (ywr-harness ADR 0285).
6. A trigger with the cron `0 0 1 1 *` and another attached base, or none, has a GitHub trigger with a stale filter.
    Run the action `update` with `{"cron_expression": "0 0 2 1 *", "enabled": false}`. Then stop. Tell the person to
    remove the GitHub trigger on the trigger page and to run this skill again.
7. With one match from step 2, run the action `update` on its ID. The body holds `cron_expression`, `enabled`,
   `job_config`, `enabled_plugins` and `extra_marketplaces`. Keep its `environment_id` in `job_config`. An attached
   trigger gets `0 0 1 1 *` and `enabled` true. Any other trigger gets `0 0 2 1 *` and `enabled` false.
8. With no match, ask for the environment ID. Offer the environment of step 2.4 when one exists. The person finds an
   environment ID on the cloud environments page of claude.ai.
9. Then run the action `create` with the body below, `clear_mcp_connections: true`, `0 0 2 1 *` and `enabled` false.
10. A refused create or update stops the skill. Quote the error.
11. A trigger that needs the GitHub trigger gets it now. After an update, first ask whether the trigger page already
    shows a GitHub trigger. A yes stops the skill, and the trigger stays off. Tell the person to remove each GitHub
    trigger on that page and to run this skill again. A second one would start two runs for each pull request.
12. Run the action `create_webhook_trigger` with the webhook body below. Check that its answer shows both filter clauses.
13. A refused call stops the skill. The trigger stays off. Quote the error. Say that the Claude GitHub App must be
    installed on the repository.
14. An answer without both clauses stops the skill. The trigger stays off. Tell the person to remove that GitHub
    trigger on the trigger page, because an unfiltered one starts a run on every pull request.
15. After the attach, run the action `update` with `{"cron_expression": "0 0 1 1 *", "enabled": true}`. A refused update
    stops the skill. Say that the GitHub trigger is attached. Tell the person to set the cron `0 0 1 1 *` and turn the
    trigger on at the trigger page. On a rerun instead, answer yes at step 6.11 and remove the GitHub trigger first.
16. Run the action `get` on the trigger. Check the name, `cron_expression` `0 0 1 1 *`, `enabled` true, the model
    `opus`, the allowed tools and that `mcp_connections` is `[]`. Check that the message contents of
    `job_config.ccr.events` equal the messages you sent, in order.
17. A non-empty `mcp_connections` gets one `update` with `{"clear_mcp_connections": true}` and one more `get`.
18. A failing check names the field and its value. Tell the person to fix it on the trigger page.
19. Report the values of `enabled_plugins` and `extra_marketplaces` that `get` shows. Empty values are no stop: the
    managed settings deliver the plugin to a run (ywr-harness ADR 0280).
20. Run the action `run` when step 4 found no claim. This starts the first run of the queue. A claim can belong to a
    run that still works, and its pull request will start the next run. With a claim, ask whether to start one run
    now. Recommend no.
21. Relay the trigger URL from the answer. Say that each run bills the account of the person. Say that the host sends
    one push to the phone when each run ends.

## The open items section

The loop queue is the `## Open items` section of the handoff file. `/ywr-harness:harness-init` seeds it in
`docs/handoff.md` on the first run of a repository, and never on a re-run (ywr-harness ADR 0287). Print this shape
when a step above asks for it:

```markdown
## Open items

Next ID: O1

- **O1** <action>. Trigger: <when>.
```

Each bullet starts with `- **O<n>**`. The `Next ID:` line holds the number of the next item. A new item takes that
number and raises it. A trigger that says "a loop run picks it" marks the item for the queue of step 5.

## The trigger prompt

```text
This session is one run of the ywr-harness cloud loop of <owner>/<repo>. No one watches it and nobody answers a
question. Call the skill ywr-harness:loop-run with the Skill tool and follow it exactly. It reads the queue block at
the end of this message. If your skill list holds no ywr-harness:loop-run, run no command. Write one final message in
<routine_summary> tags whose first sentence is "Stop reason: no plugin." Do not print environment variables.
The GitHub trigger of this loop filters on the base branch <base>.

Queue:
1. <item ID>
2. <item ID>: <option>
```

The base line records the filter of the GitHub trigger for step 2.3. The run skill reads its base from `.harness.json`.
The prompt holds no rule that forbids a push. The run skill decides each push (ywr-harness ADR 0279).

## The body

```json
{
  "name": "ywr-harness loop · <owner>/<repo>",
  "cron_expression": "0 0 2 1 *",
  "enabled": false,
  "enabled_plugins": ["<plugin id>"],
  "extra_marketplaces": [{ "name": "<marketplace>", "source": { "source": "git", "url": "<marketplace url>" } }],
  "job_config": {
    "ccr": {
      "environment_id": "<environment ID>",
      "session_context": {
        "model": "opus",
        "sources": [{ "git_repository": { "url": "https://github.com/<owner>/<repo>" } }],
        "allowed_tools": ["Bash", "Read", "Edit", "Write", "Glob", "Grep", "Skill", "Agent", "ToolSearch", "PushNotification"]
      },
      "events": [
        {
          "data": {
            "type": "user",
            "uuid": "<new UUID>",
            "session_id": "",
            "parent_tool_use_id": null,
            "message": { "role": "user", "content": "/ywr-harness:auto on" }
          }
        },
        {
          "data": {
            "type": "user",
            "uuid": "<new UUID>",
            "session_id": "",
            "parent_tool_use_id": null,
            "message": { "role": "user", "content": "<the trigger prompt>" }
          }
        }
      ]
    }
  }
}
```

The first event exists only on a yes to step 5.8 (ywr-harness ADR 0283).
The model is the alias `opus` (ywr-harness ADR 0272 decision 24). Keep the alias. Never write a full model ID.
The body above is the create body. An update sends the same fields with the values of step 6.7.

## The webhook body

```json
{
  "hook_type": "app",
  "source": "github",
  "scope_id": "github.com/<owner>/<repo>",
  "events": ["pull_request.opened"],
  "routine_trigger_id": "<trigger ID>",
  "filter": {
    "clauses": [
      { "field": "pr.head_branch", "op": "FILTER_OP_STARTS_WITH", "values": ["claude/loop-run-"] },
      { "field": "pr.base_branch", "op": "FILTER_OP_EQ", "values": ["<base>"] }
    ]
  }
}
```

A draft pull request sends another event name, so this trigger skips it. A loop run never opens a draft.
