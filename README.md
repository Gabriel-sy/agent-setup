# agent-setup

This repo holds my AI agent setup, and `install.mjs` installs it for the current user on any machine that has Node.js 22 or newer.

## Install

```sh
git clone <this repo> agent-setup
cd agent-setup
node install.mjs
```

Run `node install.mjs` again after you pull changes.

## What gets installed

| Repo path | Installed to |
|---|---|
| `AGENTS.md` | `~/.agents/AGENTS.md` and `~/.claude/CLAUDE.md` |
| `skills/<name>/` | `~/.agents/skills/<name>/` and `~/.claude/skills/<name>/` |
| `agents/<file>.md` | `~/.agents/agents/<file>.md` and `~/.claude/agents/<file>.md` |

The installer replaces any existing file or folder with the same name, and it moves the old version to `~/.agent-setup-backups/<timestamp>/` first. The installer does not touch skills or agents that are not in this repo.

Run `node install.mjs --clean` to remove every skill and agent that is not in this repo. The installer first moves the whole `skills/` and `agents/` folders in `~/.agents` and `~/.claude` to the backup folder, and then installs the repo's copies. It doesn't touch anything else in those folders, such as settings, plugins, or memory.

## Sources

The `thermos`, `thermo-nuclear-review` and `thermo-nuclear-code-quality-review` skills and the two `thermo-nuclear-*` agents come from [cursor/plugins](https://github.com/cursor/plugins/tree/main/thermos) at commit `e58dd04`, under the MIT license in `licenses/thermos-LICENSE`. They were changed to use plain words instead of Cursor tool names.

The pstack skills and the `poteto-agent` and `comment-sicko` agents come from [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack) at commit `e58dd04` (pstack 0.15.44), under the MIT license in `licenses/pstack-LICENSE`. They were changed to run as plain skills in any program instead of as a Cursor plugin. `skills/poteto-mode/references/harness.md` lists how tool names, subagent settings, models and paths map in each program. `/setup-pstack` writes model choices to `~/.agents/pstack-models.md`, with one section per program. pstack's guide and README are kept as written for the plugin in `skills/poteto-help/`. pstack is no longer synced with upstream.
