# Running pstack in different programs

pstack was written for Cursor, and these skills now run in any program that reads skills, such as Claude Code, Cursor, and Codex. Read this file once per session, and use it whenever a skill names a tool, field, path, or feature that your program doesn't have. If a field has no row here and your program has no equivalent, drop it and say so. Never pass a field or value that your tool's schema rejects.

## Tools

| Skill text | Claude Code | Cursor | Other programs |
| --- | --- | --- | --- |
| Spawn a subagent | `Agent` | `Task` | The tool that starts a subagent |
| Ask the user a question | `AskUserQuestion` | `AskQuestion` | The question tool, or plain text if there is none |
| The todo list | `TodoWrite` if the session has it | The todolist tool | The plan or todo tool, or a list in your reply that you update at each phase |
| Run another pstack skill | `Read` the skill's `SKILL.md` and follow it | Invoke the skill | Read the skill's `SKILL.md` and follow it |

pstack skills sit next to each other, so another pstack skill is at `../<name>/SKILL.md` from the current skill's folder. When you tell the user to type a skill, write `/<name>`, with no prefix.

## Subagent settings

| Skill text | Claude Code | Cursor |
| --- | --- | --- |
| A general subagent | `subagent_type: "general-purpose"` | `subagent_type: generalPurpose` |
| A read-only subagent | `subagent_type: "Explore"`. It keeps `Bash`, so also tell it not to edit files, and check `git status` afterward. | `readonly: true` |
| A subagent that needs MCP tools | `general-purpose` | Agent mode, because `readonly: true` removes MCP tools |
| A subagent in its own checkout | `isolation: "worktree"`, and name the branch or commit it checks out | `environment: "cloud"` |
| A subagent on the user's computer | Omit the setting | `environment: "local"` |
| Start from a pushed branch | Tell the subagent to check out the branch first | `cloud_base_branch` |
| Run in the background | Omit the setting, because subagents run in the background already | `run_in_background: true` |
| Continue an earlier subagent | Spawn a new one and paste the earlier result into its brief | `resume` |
| Attach files | List the paths in the brief | `file_attachments` |

In other programs, use the setting that does the same job, or describe the need in the brief when there is no setting.

## Models

`/setup-pstack` writes `~/.agents/pstack-models.md`. The file has one section per program, such as `## claude-code`, `## cursor`, or `## codex`, and each section has one line per role. Use only the section for the program you are running in.

1. When a skill spawns a subagent for a role, read the role's line in your program's section and pass that model on the spawn call.
2. A value is a model name that your program accepts, sometimes followed by an effort level. For example, `opus xhigh` in Claude Code means `model: "opus"` and `effort: "xhigh"`.
3. A value of `inherit-parent` or `auto` means you omit the model, so the subagent runs on the session's model.
4. If the file, your program's section, or the role's line is missing, omit the model. The subagent then runs on the session's model. The exception is `arena runners`, `interrogate reviewers`, and `arena cross-judge pool`, where the **arena** skill picks models from several families instead.

Agent files in pstack don't set a model, so the model you pass on the spawn call is the one the subagent uses.

## Paths

| Skill text | Meaning |
| --- | --- |
| The skills folder | The folder your program reads skills from, such as `.claude/skills/` or `.agents/skills/`. |
| The active workspace's transcripts | Claude Code keeps them in `~/.claude/projects/<slug>/<session>.jsonl`, where the slug is the workspace path with each `/`, `\`, `:`, and `.` changed to `-`. Its `<session>/subagents/` folder holds subagent transcripts. Cursor keeps them in `~/.cursor/projects/<slug>/agent-transcripts/`. Codex keeps them in `~/.codex/sessions/`. Read only the active workspace's transcripts. |
| `https://github.com/cursor/plugins/blob/main/pstack/<path>` | The public copy of a pstack file. Give the user this link when they need one, but read the local copy yourself. |

## Features that only Cursor has

Some steps use features that only Cursor has. When your program doesn't have the feature, put one line in your reply, `Skipped: <step>. <reason>.`, and go on to the next step. Do not stop, ask, or retry. When a later step needs what the skipped step made, such as a URL or a key, leave a placeholder and name it in the line.

| Feature | What to do in other programs |
| --- | --- |
| Cursor Automations, such as routines, `update_state` calls, webhooks on `api2.cursor.sh/automations`, and `SendToUser` secret requests | Skip with the line. |
| Bugbot | Bugbot comments on a GitHub PR are ordinary review threads, so triage them with the forge command that the step gives. Skip a step that starts, waits for, or configures Bugbot when the PR has no Bugbot check or comment. |
| Cursor cloud agents and Project workers | Use a subagent in its own checkout, as in Subagent settings. Skip a step that needs the cloud agent itself, such as its dashboard. |
| Cursor's built-in skills and commands, such as `create-skill`, `babysit`, `/loop`, Plan Mode, and Custom Modes | Use the program's own equivalent if it has one, such as `/loop` in Claude Code. Otherwise skip with the line. |
| Skills from the `cursor-team-kit` plugin, such as `deslop`, `control-ui`, and `control-cli` | Use them if they are installed. Otherwise skip with the line. |
| A built-in PR tool | Use the forge command that the step gives, such as `gh pr create`. This is not a skip, so write no line. |
