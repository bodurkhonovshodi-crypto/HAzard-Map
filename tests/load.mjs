// Loads the website's own scripts (no browser needed) so tests run the exact same code as the pages.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export function loadRules() {
  const ctx = vm.createContext({ console, Intl, Date, Math });
  for (const f of ["js/i18n.js", "js/rules.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });
  return name => vm.runInContext(name, ctx);
}
