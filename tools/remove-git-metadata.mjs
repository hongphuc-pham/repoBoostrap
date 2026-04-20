#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);

function parseArgs() {
  const args = process.argv.slice(2);
  const options = { target: "." };
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--target") {
      options.target = args[i + 1] ?? ".";
      i += 1;
    }
  }
  return options;
}

function run() {
  const options = parseArgs();
  const repoPath = path.resolve(options.target);
  const gitPath = path.join(repoPath, ".git");

  if (!fs.existsSync(repoPath)) {
    throw new Error(`Target path does not exist: ${repoPath}`);
  }

  if (!fs.existsSync(gitPath)) {
    process.stdout.write(`.git not found in: ${repoPath}\n`);
    return;
  }

  fs.rmSync(gitPath, { recursive: true, force: true });
  process.stdout.write(`Removed .git from: ${repoPath}\n`);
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

export { parseArgs, run };
