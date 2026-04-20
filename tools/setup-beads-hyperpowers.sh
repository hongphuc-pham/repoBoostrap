#!/usr/bin/env bash

set -euo pipefail

PROJECT_PATH="${1:-$(pwd)}"

is_wsl() {
  grep -qi "microsoft" /proc/version 2>/dev/null
}

has_cmd() {
  command -v "$1" >/dev/null 2>&1
}

log() {
  printf '[setup] %s\n' "$1"
}

fail() {
  printf '[setup] ERROR: %s\n' "$1" >&2
  exit 1
}

install_claude_cli() {
  if has_cmd claude; then
    log "Claude Code CLI already installed: $(claude --version)"
    return
  fi

  if ! has_cmd npm; then
    fail "npm is required. Install Node.js first, then rerun this script."
  fi

  log "Installing Claude Code CLI with npm..."
  npm install -g @anthropic-ai/claude-code
  has_cmd claude || fail "Claude CLI install completed but 'claude' is still not on PATH."
  log "Claude Code CLI installed: $(claude --version)"
}

install_beads() {
  if has_cmd bd; then
    log "Beads CLI already installed: $(bd version | head -n 1)"
    return
  fi

  if ! has_cmd curl; then
    fail "curl is required to install beads."
  fi

  log "Installing Beads CLI..."
  if is_wsl; then
    curl -fsSL https://raw.githubusercontent.com/steveyegge/beads/main/scripts/install.sh | bash
  else
    case "$(uname -s)" in
      Darwin|Linux)
        curl -fsSL https://raw.githubusercontent.com/steveyegge/beads/main/scripts/install.sh | bash
        ;;
      *)
        fail "Unsupported platform for this script. Use tools/setup-beads-hyperpowers.ps1 on native Windows."
        ;;
    esac
  fi

  has_cmd bd || fail "Beads installed but 'bd' is still not on PATH. Restart your shell and rerun."
  log "Beads CLI installed: $(bd version | head -n 1)"
}

configure_beads_for_claude() {
  if ! has_cmd bd; then
    fail "bd command not found; cannot run setup."
  fi

  log "Running 'bd setup claude' in: $PROJECT_PATH"
  cd "$PROJECT_PATH"
  bd setup claude
  bd setup claude --check
  log "Beads Claude integration configured."
}

print_next_steps() {
  cat <<'EOF'

[setup] Next step (inside Claude Code chat, one command at a time):
  /plugin marketplace add steveyegge/beads
  /plugin install beads
  /plugin marketplace add withzombies/hyperpowers
  /plugin install hyperpowers@withzombies-hyper

[setup] Important:
  - Do NOT paste multiple /plugin commands on one line.
  - Restart Claude Code after plugin installation.

EOF
}

install_claude_cli
install_beads
configure_beads_for_claude
print_next_steps
