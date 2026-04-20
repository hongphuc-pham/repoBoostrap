#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");
const templateRoot = path.join(repoRoot, "templates", "frontend-agent");

const serviceFiles = {
  claude: [
    [
      path.join(templateRoot, "claude", "agents", "frontend-standard.md"),
      ".claude/agents/frontend-standard.md",
    ],
    [path.join(templateRoot, "claude", "rules", "error-memory.md"), ".claude/rules/error-memory.md"],
    [
      path.join(templateRoot, "claude", "knowledge", "error-solutions.md"),
      ".claude/knowledge/error-solutions.md",
    ],
  ],
  cursor: [
    [
      path.join(templateRoot, "cursor", "rules", "frontend-standard.mdc"),
      ".cursor/rules/frontend-standard.mdc",
    ],
    [path.join(templateRoot, "cursor", "rules", "error-memory.mdc"), ".cursor/rules/error-memory.mdc"],
    [path.join(templateRoot, "cursor", "rules", "core-behaviors.mdc"), ".cursor/rules/core-behaviors.mdc"],
    [
      path.join(templateRoot, "cursor", "rules", "verification-reporting.mdc"),
      ".cursor/rules/verification-reporting.mdc",
    ],
    [path.join(templateRoot, "cursor", "rules", "code-standards.mdc"), ".cursor/rules/code-standards.mdc"],
    [path.join(templateRoot, "cursor", "rules", "lessons-loop.mdc"), ".cursor/rules/lessons-loop.mdc"],
  ],
  vscode: [
    [path.join(templateRoot, "vscode", "settings.json"), ".vscode/settings.json"],
    [path.join(templateRoot, "vscode", "extensions.json"), ".vscode/extensions.json"],
  ],
};

const requiredMcp = ["context7", "angular-cli", "chrome-devtools"];
const runtimeChecks = {
  base: ["node", "npm", "npx"],
  claude: ["claude"],
  cursor: ["cursor"],
  vscode: ["code"],
};

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    target: "",
    services: "claude,cursor,vscode",
    force: false,
    auditOnly: false,
    report: "docs/frontend-agent-bootstrap-report.md",
    syncUiUxProMax: false,
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--target") {
      options.target = args[i + 1] ?? "";
      i += 1;
    } else if (arg === "--services") {
      options.services = args[i + 1] ?? "";
      i += 1;
    } else if (arg === "--report") {
      options.report = args[i + 1] ?? options.report;
      i += 1;
    } else if (arg === "--force") {
      options.force = true;
    } else if (arg === "--audit-only") {
      options.auditOnly = true;
    } else if (arg === "--sync-ui-ux-pro-max") {
      options.syncUiUxProMax = true;
    }
  }

  if (!options.target) {
    throw new Error("Missing --target <path>");
  }
  return options;
}

function parseServices(raw) {
  const services = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const invalid = services.filter((s) => !serviceFiles[s]);
  if (invalid.length > 0) {
    throw new Error(`Unsupported services: ${invalid.join(", ")}`);
  }
  if (services.length === 0) {
    throw new Error("At least one service is required.");
  }
  return services;
}

function exists(cmd) {
  const sep = process.platform === "win32" ? ";" : ":";
  const exts = process.platform === "win32" ? [".exe", ".cmd", ".bat", ""] : [""];
  const paths = (process.env.PATH || "").split(sep);
  for (const p of paths) {
    for (const ext of exts) {
      const candidate = path.join(p, `${cmd}${ext}`);
      if (fs.existsSync(candidate)) return true;
    }
  }
  return false;
}

function ensureParent(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function copyFileSafe(src, dest, force, summary) {
  ensureParent(dest);
  if (fs.existsSync(dest) && !force) {
    summary.skipped.push(dest);
    return;
  }
  fs.copyFileSync(src, dest);
  summary.created.push(dest);
}

function mergeMcp(targetRepo, force, summary) {
  const templatePath = path.join(templateRoot, "mcp.json");
  const mcpPath = path.join(targetRepo, ".mcp.json");
  const templateJson = JSON.parse(fs.readFileSync(templatePath, "utf8"));

  if (!fs.existsSync(mcpPath)) {
    ensureParent(mcpPath);
    fs.writeFileSync(mcpPath, `${JSON.stringify(templateJson, null, 2)}\n`, "utf8");
    summary.created.push(mcpPath);
    summary.mcpAdded.push(...requiredMcp);
    return;
  }

  const existing = JSON.parse(fs.readFileSync(mcpPath, "utf8"));
  if (!existing.mcpServers) existing.mcpServers = {};
  let changed = false;
  for (const serverName of requiredMcp) {
    if (!existing.mcpServers[serverName]) {
      existing.mcpServers[serverName] = templateJson.mcpServers[serverName];
      summary.mcpAdded.push(serverName);
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(mcpPath, `${JSON.stringify(existing, null, 2)}\n`, "utf8");
    summary.created.push(mcpPath);
  } else {
    summary.skipped.push(mcpPath);
  }
}

function copyDir(source, target) {
  fs.mkdirSync(target, { recursive: true });
  const entries = fs.readdirSync(source, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(source, entry.name);
    const dstPath = path.join(target, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, dstPath);
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function maybeSyncUiUxSkill(targetRepo, summary) {
  const src = path.join(repoRoot, ".claude", "skills", "ui-ux-pro-max");
  const dst = path.join(targetRepo, ".claude", "skills", "ui-ux-pro-max");
  if (!fs.existsSync(src)) {
    summary.warnings.push("Source ui-ux-pro-max skill is missing.");
    return;
  }
  if (fs.existsSync(dst)) {
    summary.skipped.push(dst);
    return;
  }
  copyDir(src, dst);
  summary.created.push(dst);
}

function buildInventory(targetRepo) {
  const rulesDir = path.join(targetRepo, ".claude", "rules");
  const skillsDir = path.join(targetRepo, ".claude", "skills");
  const cursorRulesDir = path.join(targetRepo, ".cursor", "rules");
  const rules = fs.existsSync(rulesDir)
    ? fs.readdirSync(rulesDir).filter((f) => f.endsWith(".md")).sort()
    : [];
  const cursorRules = fs.existsSync(cursorRulesDir)
    ? fs.readdirSync(cursorRulesDir).filter((f) => f.endsWith(".mdc")).sort()
    : [];
  const skills = [];
  if (fs.existsSync(skillsDir)) {
    for (const name of fs.readdirSync(skillsDir)) {
      const skillPath = path.join(skillsDir, name, "SKILL.md");
      if (fs.existsSync(skillPath)) skills.push(name);
    }
    skills.sort();
  }
  return { rules, cursorRules, skills };
}

function writeReport(targetRepo, reportRel, services, summary) {
  const reportPath = path.join(targetRepo, reportRel);
  ensureParent(reportPath);
  const inventory = buildInventory(targetRepo);
  const lines = [];
  lines.push("# Frontend Agent Bootstrap Report", "");
  lines.push(`- Timestamp: ${new Date().toISOString()}`);
  lines.push(`- Target repo: \`${targetRepo}\``);
  lines.push(`- Services: \`${services.join(", ")}\``, "");
  lines.push("## Runtime Checks", "");
  for (const [cmd, ok] of Object.entries(summary.checks).sort((a, b) => a[0].localeCompare(b[0]))) {
    lines.push(`- \`${cmd}\`: ${ok ? "OK" : "MISSING"}`);
  }
  lines.push("", "## File Actions", "");
  if (summary.created.length > 0) {
    lines.push("- Created/updated:");
    for (const item of summary.created) lines.push(`  - \`${item}\``);
  }
  if (summary.skipped.length > 0) {
    lines.push("- Skipped (already exists):");
    for (const item of summary.skipped) lines.push(`  - \`${item}\``);
  }
  if (summary.mcpAdded.length > 0) {
    lines.push(`- MCP servers added: \`${Array.from(new Set(summary.mcpAdded)).sort().join(", ")}\``);
  }
  if (summary.warnings.length > 0) {
    lines.push("- Warnings:");
    for (const item of summary.warnings) lines.push(`  - ${item}`);
  }
  lines.push("", "## Current Rule Inventory", "");
  lines.push(`- Count: ${inventory.rules.length}`);
  lines.push(`- Files: ${inventory.rules.length ? inventory.rules.map((n) => `\`${n}\``).join(", ") : "None"}`);
  lines.push("", "## Current Cursor Rule Inventory", "");
  lines.push(`- Count: ${inventory.cursorRules.length}`);
  lines.push(
    `- Files: ${
      inventory.cursorRules.length ? inventory.cursorRules.map((n) => `\`${n}\``).join(", ") : "None"
    }`
  );
  lines.push("", "## Current Skill Inventory", "");
  lines.push(`- Count: ${inventory.skills.length}`);
  lines.push(
    `- Skills: ${inventory.skills.length ? inventory.skills.map((n) => `\`${n}\``).join(", ") : "None"}`,
    "",
    "## Notes",
    "",
    "- Frontend template includes UI UX Pro Max workflow and BEADS protocol.",
    "- Repeated-error memory uses `.claude/knowledge/error-solutions.md`."
  );
  fs.writeFileSync(reportPath, `${lines.join("\n")}\n`, "utf8");
  return reportPath;
}

function run() {
  const options = parseArgs();
  const services = parseServices(options.services);
  const targetRepo = path.resolve(options.target);
  if (!fs.existsSync(targetRepo)) {
    throw new Error(`Target repository does not exist: ${targetRepo}`);
  }

  const summary = {
    created: [],
    skipped: [],
    warnings: [],
    checks: {},
    mcpAdded: [],
  };

  const commandSet = new Set(runtimeChecks.base);
  for (const service of services) {
    for (const command of runtimeChecks[service]) commandSet.add(command);
  }
  for (const command of Array.from(commandSet).sort()) {
    summary.checks[command] = exists(command);
  }

  if (!options.auditOnly) {
    for (const service of services) {
      for (const [src, relDest] of serviceFiles[service]) {
        copyFileSafe(src, path.join(targetRepo, relDest), options.force, summary);
      }
    }
    if (services.includes("claude")) {
      mergeMcp(targetRepo, options.force, summary);
      if (options.syncUiUxProMax) maybeSyncUiUxSkill(targetRepo, summary);
    }
  }

  const reportPath = writeReport(targetRepo, options.report, services, summary);
  process.stdout.write(`Report written to: ${reportPath}\n`);
}

/* c8 ignore next 7 */
if (process.argv[1] === __filename) {
  try {
    run();
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }
}

export {
  parseArgs,
  parseServices,
  exists,
  ensureParent,
  copyFileSafe,
  mergeMcp,
  copyDir,
  maybeSyncUiUxSkill,
  buildInventory,
  writeReport,
  run,
};
