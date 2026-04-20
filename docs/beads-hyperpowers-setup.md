# Beads + Hyperpowers Setup (Claude Code)

This guide gives you:
- one-command setup with `make`
- manual fallback steps
- platform coverage for macOS, Linux, and Windows (PowerShell and WSL/Ubuntu)

## Quick Setup with Make

### macOS / Linux / WSL (Ubuntu)

From repo root:

```bash
make setup-beads-hyperpowers TARGET_REPO="."
```

What this does:
1. installs Claude Code CLI (`@anthropic-ai/claude-code`) if missing
2. installs Beads (`bd`) if missing
3. runs `bd setup claude` and `bd setup claude --check`
4. prints plugin commands for Beads + Hyperpowers

### Native Windows (PowerShell)

From repo root:

```powershell
make setup-beads-hyperpowers-windows TARGET_REPO="."
```

What this does:
1. installs Claude Code CLI (`@anthropic-ai/claude-code`) using `npm.cmd` if missing
2. installs Beads via official `install.ps1` if missing
3. runs `bd setup claude` and `bd setup claude --check`
4. prints plugin commands for Beads + Hyperpowers

## Manual Setup (All Platforms)

## 1) Install Claude Code CLI

### macOS / Linux / WSL

```bash
npm install -g @anthropic-ai/claude-code
claude --version
```

### Windows PowerShell

Use `npm.cmd` if execution policy blocks `npm.ps1`:

```powershell
npm.cmd install -g @anthropic-ai/claude-code
claude --version
```

If `npm` is missing, install Node.js LTS first (for example with `winget`):

```powershell
winget install OpenJS.NodeJS.LTS
```

## 2) Install Beads CLI

### macOS / Linux / WSL

```bash
curl -fsSL https://raw.githubusercontent.com/steveyegge/beads/main/scripts/install.sh | bash
bd version
```

### Windows PowerShell

```powershell
irm https://raw.githubusercontent.com/steveyegge/beads/main/install.ps1 | iex
bd version
```

If `bd` is not found immediately, restart terminal/Cursor and run `bd version` again.

## 3) Configure Beads for Claude Code

Run in your target repo:

```bash
bd setup claude
bd setup claude --check
```

## 4) Install Plugins in Claude Code Chat

Run these inside Claude Code (not terminal), one command at a time:

```text
/plugin marketplace add steveyegge/beads
/plugin install beads
/plugin marketplace add withzombies/hyperpowers
/plugin install hyperpowers@withzombies-hyper
```

Important:
- do not paste multiple `/plugin` commands on one line
- if prompted for marketplace source, input only `owner/repo`
- restart Claude Code after plugin installation

## 5) Verify in Claude Code

```text
/plugin list
/mcp
```

You should see Beads and Hyperpowers installed/enabled.

