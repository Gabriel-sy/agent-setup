import { cpSync, lstatSync, mkdirSync, readdirSync, renameSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values: options } = parseArgs({ options: { clean: { type: "boolean", default: false } } });
const repo = dirname(fileURLToPath(import.meta.url));
const home = homedir();
const backupRoot = join(home, ".agent-setup-backups", new Date().toISOString().replace(/[:.]/g, "-"));

const targets = [
  { dir: join(home, ".agents"), rulesFile: "AGENTS.md" },
  { dir: join(home, ".claude"), rulesFile: "CLAUDE.md" },
];

function exists(path) {
  try {
    lstatSync(path);
    return true;
  } catch {
    return false;
  }
}

function backUp(dest) {
  if (!exists(dest)) return;
  const backup = join(backupRoot, relative(home, dest));
  mkdirSync(dirname(backup), { recursive: true });
  renameSync(dest, backup);
}

function install(src, dest) {
  backUp(dest);
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(src, dest, { recursive: true, filter: (path) => basename(path) !== "__pycache__" });
  console.log(`installed ${dest}`);
}

function installEach(folder, targetDir) {
  for (const name of readdirSync(join(repo, folder))) {
    install(join(repo, folder, name), join(targetDir, folder, name));
  }
}

for (const target of targets) {
  if (options.clean) {
    backUp(join(target.dir, "skills"));
    backUp(join(target.dir, "agents"));
  }
  install(join(repo, "AGENTS.md"), join(target.dir, target.rulesFile));
  installEach("skills", target.dir);
  installEach("agents", target.dir);
}

if (exists(backupRoot)) console.log(`replaced files were moved to ${backupRoot}`);
