param(
  [string]$ProjectPath = "."
)

$ErrorActionPreference = "Stop"

function Write-Setup([string]$Message) {
  Write-Host "[setup] $Message"
}

function Fail-Setup([string]$Message) {
  throw "[setup] ERROR: $Message"
}

function Ensure-Command([string]$CommandName) {
  return [bool](Get-Command $CommandName -ErrorAction SilentlyContinue)
}

function Install-ClaudeCli {
  if (Ensure-Command "claude") {
    Write-Setup "Claude Code CLI already installed: $(claude --version)"
    return
  }

  if (-not (Ensure-Command "npm.cmd")) {
    Fail-Setup "npm is not installed. Install Node.js LTS first (example: winget install OpenJS.NodeJS.LTS)."
  }

  Write-Setup "Installing Claude Code CLI with npm..."
  & npm.cmd install -g @anthropic-ai/claude-code

  if (-not (Ensure-Command "claude")) {
    Write-Setup "Claude installed but not visible in this shell yet. Open a new terminal after this script."
    return
  }

  Write-Setup "Claude Code CLI installed: $(claude --version)"
}

function Install-Beads {
  if (Ensure-Command "bd") {
    Write-Setup "Beads CLI already installed: $(bd version)"
    return
  }

  Write-Setup "Installing Beads CLI..."
  irm https://raw.githubusercontent.com/steveyegge/beads/main/install.ps1 | iex

  if (-not (Ensure-Command "bd")) {
    $bdDir = Join-Path $env:LOCALAPPDATA "Programs\bd"
    if (Test-Path (Join-Path $bdDir "bd.exe")) {
      $env:Path = "$env:Path;$bdDir"
    }
  }

  if (-not (Ensure-Command "bd")) {
    Fail-Setup "Beads installed but 'bd' is still unavailable. Restart the shell and rerun."
  }

  Write-Setup "Beads CLI installed: $(bd version)"
}

function Configure-BeadsForClaude {
  if (-not (Ensure-Command "bd")) {
    Fail-Setup "bd command not found; cannot run setup."
  }

  $resolvedProjectPath = Resolve-Path $ProjectPath
  Set-Location $resolvedProjectPath

  Write-Setup "Running 'bd setup claude' in: $resolvedProjectPath"
  bd setup claude
  bd setup claude --check
  Write-Setup "Beads Claude integration configured."
}

function Print-NextSteps {
  @"

[setup] Next step (inside Claude Code chat, one command at a time):
  /plugin marketplace add steveyegge/beads
  /plugin install beads
  /plugin marketplace add withzombies/hyperpowers
  /plugin install hyperpowers@withzombies-hyper

[setup] Important:
  - Do NOT paste multiple /plugin commands on one line.
  - Restart Claude Code after plugin installation.

"@ | Write-Host
}

Install-ClaudeCli
Install-Beads
Configure-BeadsForClaude
Print-NextSteps
