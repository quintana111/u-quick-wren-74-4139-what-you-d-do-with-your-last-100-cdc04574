import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Locked entry text — do not reword.
const ENTRY =
  "My last $100 goes to the corner shop I stole sweets from when I was nine — $100 of groceries on the counter, and a note that says sorry, thirty years late.";

// The script's own path: argv[1] is the script path when run as
// `node main.ts`, so it must never be treated as an output path —
// writing the entry over main.ts would destroy the entrypoint and
// write into the repo dir. Skip any argv candidate equal to it.
const SCRIPT_PATH = resolve(fileURLToPath(import.meta.url));

function resolveOutputPath(): string {
  if (process.env.MAKEFUN_OUTPUT_DIR) {
    return resolve(join(process.env.MAKEFUN_OUTPUT_DIR, "entry.txt"));
  }
  if (process.env.OUTPUT_PATH) {
    return resolve(process.env.OUTPUT_PATH);
  }
  for (const arg of [process.argv[2], process.argv[1]]) {
    if (!arg) continue;
    const candidate = resolve(arg);
    if (candidate === SCRIPT_PATH) continue;
    try {
      if (statSync(candidate).isDirectory()) {
        return join(candidate, "entry.txt");
      }
    } catch {
      // Path does not exist yet: treat it as the output file path.
    }
    return candidate;
  }
  return "/output/entry.txt";
}

const outPath = resolveOutputPath();
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, ENTRY + "\n", "utf8");
