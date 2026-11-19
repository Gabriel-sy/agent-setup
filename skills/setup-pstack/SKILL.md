---
name: setup-pstack
description: Configure which models pstack uses per role and at what reasoning budget. Detects your available models and writes them to ~/.agents/pstack-models.md for the program you are running in. Use for /setup-pstack, "configure pstack models", "pstack budget", or changing pstack's model choices.
---

# Setup pstack

Write the section for your program in `~/.agents/pstack-models.md`. The file sets pstack's model per role, and the section lets one file serve Claude Code, Cursor, Codex, and other programs, because each program uses different model names. The [harness reference](../poteto-mode/references/harness.md) explains how skills read the file.

## Steps

### 1. Name your program

Use `claude-code`, `cursor`, or `codex` when you run in one of those programs. In any other program, use the program's name in lowercase with hyphens. The section heading is `## <program>`.

### 2. Detect available models

List the models you can pass when you spawn a subagent in this session. The schema of your subagent tool is the dependable source. In Claude Code, that is the `model` values of the `Agent` tool, each with an effort from its `effort` values, such as `opus xhigh`. In Cursor, it is the model slugs that the `Task` tool accepts. If your program also has a command or API that lists the user's models, prefer it for completeness. If you cannot detect any, ask the user to paste the model names they have access to. Never write a model that you have not confirmed is available. The values `inherit-parent` and `auto` are always valid, and both mean that the role runs on the session's model.

### 3. Load current state

If `~/.agents/pstack-models.md` exists, read it. When it has a section for your program, treat that section's `# budget` line and role values as the current choices. Otherwise start from the defaults in step 4. Keep every other program's section exactly as it is. A line whose role is not in step 6, such as `hardest tasks`, `architect runners`, `reflect tooling`, or `why investigators`, is from a retired role, so drop it.

### 4. Defaults

Build each default from the detected models.

- `feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb`, and `judgment and prose` use the strongest detected model at `xhigh` effort.
- `swarm workers` uses the strongest detected model at `high` effort.
- `arena runners` and `interrogate reviewers` are lists of three entries at `high` effort. Use models from as many different families as you detected, and repeat the strongest model when there are fewer than three families.
- `arena cross-judge pool` is a list of two entries at `high` effort, from two different vendors when you detected two. Otherwise use the strongest model.

For example, in Claude Code with `opus` and `fable` available, the defaults are `opus xhigh` for the code roles, `opus high` for `swarm workers`, and `fable high, opus high, opus high` for the panels. In Cursor, the same roles take Cursor's slugs, such as `claude-opus-5-5-xhigh-fast`.

### 5. Budget, map, and confirm

**(a) Ask for a budget.** Ask with your question tool if you have one, otherwise in plain text. Offer these three options with these exact labels, and name the current budget when your section records one. With no section, say that `large` matches the defaults.

- `large — xhigh reasoning`
- `medium — high reasoning`
- `small — medium reasoning`

**(b) Apply it.** Build the working table from the defaults, and on a re-run keep any role the user changed by model, list, or alias (`inherit-parent`, `auto`). Each role has a target effort, which is its default's effort moved by the budget. `large` keeps it, `medium` lowers it one step, and `small` lowers it two steps, on the ladder `xhigh` > `high` > `medium` > `low`. No role runs above `xhigh`, and a target at the bottom of the ladder stays there. Set the effort of every model in the role, panel entries included, to the role's target. If the result is not an available model and effort, use the same model's highest available effort at or below the target, or else mark the role as needing a choice. `inherit-parent` and `auto` do not change.

**(c) Show the roles and confirm.** Show every role with its model, and mark any model that you did not detect as needing a choice. Also list each line that step 3 dropped. Ask whether to accept the table as it is or change specific roles, and offer the detected models at `xhigh` or below plus `inherit-parent` and `auto`. For panel roles (`arena runners`, `interrogate reviewers`), the value is a list, and one subagent runs per entry, alias entries included, so the list length sets the count. `arena cross-judge pool` is also a list, but Arena runs one judge. It tries only values from a vendor other than the parent's, in list order, so order it by preference. An `inherit-parent` or `auto` value never judges. `swarm workers` is the default model for every worker unless a race or comparison assigns another model per arm.

### 6. Validate and write

Every model written must be one you detected, at `xhigh` or below. `inherit-parent` and `auto` always pass. If a chosen model is not available, ask again.

Write your program's section in `~/.agents/pstack-models.md`. Replace the whole section so re-runs give the same result, and keep the other sections. Create the file with its header lines when it does not exist. Shape:

```
# pstack model configuration. One section per program, and one line per role.
# Delete a line, or the whole section, to run that role on the session's model.
# `inherit-parent` or `auto` as a value also runs the role on the session's model. Alias entries in a panel list still count toward its fan-out.

## claude-code
# budget: large (xhigh)
feature, refactoring: opus xhigh
bug-fix: opus xhigh
perf-issue: opus xhigh
hillclimb: opus xhigh
judgment and prose: opus xhigh
arena runners: fable high, opus high, opus high
arena cross-judge pool: opus high
swarm workers: opus high
interrogate reviewers: fable high, opus high, opus high
```

### 7. Confirm

Tell the user which section you wrote, and that pstack skills read it the next time they spawn a subagent. Re-running this skill updates the section.

### 8. Offer a verification skill (optional)

Check whether the project has a way to drive the real app for proof (a `verify-*` skill, or an existing harness). If not, offer once: "want a project-local verification skill, so agents can drive the app the way a user does and prove changes work? I can generate one with /create-verification-skill." On yes, run `/create-verification-skill`. On no, move on without pushing.

### 9. Offer a formal verification skill (optional)

Check whether the project already has a formal verification skill (a project skill that runs a model checker, a proof, or another verifier against the code). If not, offer once: "want a formal verification skill, so agents can prove a key property of your code holds in every case in scope, not only the cases tests reach? I can generate one with /create-formal-verification-skill." On yes, run `/create-formal-verification-skill`. On no, move on without pushing.
