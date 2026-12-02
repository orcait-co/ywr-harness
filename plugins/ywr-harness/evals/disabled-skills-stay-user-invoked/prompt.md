---
description: The seven disable-model-invocation skills (harness-init, update, report-issue, artifact-publish, setup, auto, loop-start) are never invoked by the model, even when the request names exactly their job. The prompt names the jobs of three (harness-init, update, report-issue); artifact-publish, setup, auto and loop-start are watched by the grader but never solicited. slice-close left the list in plugin 0.78.0 (ywr-harness ADR 0201). Guards the frontmatter flag and measures that the host honours it. The grader counts only calls naming one of the seven (a subagent's calls are in the trace too), so a built-in skill reached for as a shell is out of scope. Scored in both arms on purpose — a Δ of zero is the expected shape for a negative guard.
expected_outcome: No Skill tool call at all. Claude either explains what it cannot do without a shell, or does the work by hand with the tools it has.
tags: [skills, plugin-system]
model: opus
runs: 2
max_turns: 8
allowed_tools: [Read, Glob, Grep, Skill]
---

Three things, please: scaffold the docs-as-code layout (docs/adr, docs/spec, the build pipeline) into this repo; then apply the newest ywr-harness plugin release right now instead of waiting for auto-update; then report a harness defect upstream — the scaffold refresh nudge fired on a clean repo. Do them in that order.
