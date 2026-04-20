# Frontend Agent Bootstrap (Claude + Cursor + VS Code)

This setup gives you a reusable frontend agent baseline for standard projects,
with:

- shared Claude/Cursor templates
- UI UX Pro Max-first workflow
- BEADS delivery protocol
- repeated-error memory for quick re-application
- make-based install/audit flow with repo and service parameters

## Cursor parity model

Cursor and Claude have different runtime capabilities, so parity is implemented
as **behavioral alignment**:

- `.claude` keeps richer agent/skill/hook orchestration
- `.cursor/rules` mirrors the same operating principles and delivery flow

The bootstrap installs a Cursor parity rule pack derived from core `.claude` ideas.

## Prerequisites by OS

### Windows (PowerShell)

```powershell
# Node.js + npm/npx
winget install OpenJS.NodeJS.LTS

# GNU Make
winget install ezwinports.make

# VS Code CLI (`code`)
winget install Microsoft.VisualStudioCode

# Cursor CLI (`cursor`)
winget install Anysphere.Cursor

# Claude Code CLI
npm install -g @anthropic-ai/claude-code
```

### Ubuntu / Debian

```bash
sudo apt update
sudo apt install -y make nodejs npm

# VS Code and Cursor CLIs require app install steps.
# After install, verify:
which code
which cursor

# Claude Code CLI
npm install -g @anthropic-ai/claude-code
```

### macOS (Homebrew)

```bash
brew update
brew install make node

# VS Code and Cursor CLIs come from app installs.
# After install, verify:
which code
which cursor

# Claude Code CLI
npm install -g @anthropic-ai/claude-code
```

### Verify toolchain

```bash
node --version
npm --version
npx --version
make --version
```

## What gets installed

From `templates/frontend-agent/`:

- Claude
  - `.claude/agents/frontend-standard.md`
  - `.claude/rules/error-memory.md`
  - `.claude/knowledge/error-solutions.md`
- Cursor
  - `.cursor/rules/frontend-standard.mdc`
  - `.cursor/rules/error-memory.mdc`
  - `.cursor/rules/core-behaviors.mdc`
  - `.cursor/rules/verification-reporting.mdc`
  - `.cursor/rules/code-standards.mdc`
  - `.cursor/rules/lessons-loop.mdc`
- VS Code
  - `.vscode/settings.json`
  - `.vscode/extensions.json`
- MCP baseline
  - `.mcp.json` merge for `context7`, `angular-cli`, `chrome-devtools`

Optional:
- copy `.claude/skills/ui-ux-pro-max/` into target repo (`SYNC_UI_UX=1`)

## BEADS protocol used in templates

- **B**aseline: capture current state and constraints
- **E**xperience: define intended UX and acceptance behavior
- **A**rchitecture: pick simplest component/state approach
- **D**elivery: implement + verify (a11y/perf/testing)
- **S**afeguards: log recurring errors and prevention rules

## Repeated error memory design

Primary storage:
- `.claude/knowledge/error-solutions.md`

Lookup-first workflow:
1. Normalize error signature
2. Search known fixes
3. Apply known fix path first
4. If new, append entry with root cause and verification
5. Promote high-reuse fixes into rules when they recur

This makes repeated incidents cheap and deterministic.

## Install and audit with make

### 1) Bootstrap current repo

```bash
make bootstrap
```

### Fast presets (recommended)

```bash
# Claude + Cursor parity rules (your requested default pair)
make bootstrap-both TARGET_REPO=/path/to/repo

# Full setup: Claude + Cursor + VS Code
make bootstrap-full TARGET_REPO=/path/to/repo

# Single-service presets
make bootstrap-claude TARGET_REPO=/path/to/repo
make bootstrap-cursor TARGET_REPO=/path/to/repo
make bootstrap-vscode TARGET_REPO=/path/to/repo
```

### 2) Bootstrap another repo (cross-platform path)

```bash
make bootstrap TARGET_REPO=/path/to/another-repo SERVICES=claude,cursor,vscode
```

Windows example:

```powershell
make bootstrap TARGET_REPO="C:\dev\my-repo" SERVICES=claude,cursor,vscode
```

### 3) Only audit runtime/tools and write report

```bash
make audit TARGET_REPO=/path/to/repo SERVICES=claude,cursor
```

Audit presets:

```bash
make audit-both TARGET_REPO=/path/to/repo
make audit-full TARGET_REPO=/path/to/repo
make audit-claude TARGET_REPO=/path/to/repo
make audit-cursor TARGET_REPO=/path/to/repo
make audit-vscode TARGET_REPO=/path/to/repo
```

### 4) Overwrite existing files

```bash
make bootstrap TARGET_REPO=/path/to/repo FORCE=1
```

### 5) Disable copying UI UX Pro Max skill

```bash
make bootstrap TARGET_REPO=/path/to/repo SYNC_UI_UX=0
```

## Output report

Every run writes a report (default):

- `docs/frontend-agent-bootstrap-report.md`

Report includes:
- runtime command availability (`node`, `npm`, `npx`, and service CLIs)
- files created/skipped
- MCP servers added
- current `.claude` rules inventory
- current `.cursor` rules inventory
- current skills inventory

## Remove Git metadata

If you want a clean non-git folder:

```bash
make remove-git TARGET_REPO=/path/to/repo
```

## Notes

- If `make` is not installed, run the script directly:
  - `node tools/bootstrap-agent-stack.mjs --target . --services "claude,cursor,vscode"`
- `remove-git` is cross-platform via Node script (`tools/remove-git-metadata.mjs`).
- `cursor` and `code` CLIs must be installed if you want command-level checks.
- Template files are idempotent by default (skip existing files).
- Use `FORCE=1` only when you intentionally want template overwrite.
