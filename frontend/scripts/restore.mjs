import { DatabaseSync } from "node:sqlite";
import { mkdirSync, copyFileSync, constants, chmodSync } from "node:fs";
import { resolve, join } from "node:path";
const [snapshot, target] = process.argv.slice(2);
if (!snapshot || !target)
  throw Error("Provide a backup path and a new directory");
process.umask(0o077);
const source = new DatabaseSync(resolve(snapshot), { readOnly: true });
if (
  source.prepare("PRAGMA integrity_check").get().integrity_check !== "ok" ||
  !source
    .prepare("SELECT 1 FROM docs WHERE kind='settings' AND slug='site'")
    .get() ||
  source.prepare("SELECT 1 FROM sessions").get()
)
  throw Error("Expected a healthy session-free NAVA backup");
for (const table of ["media", "limits", "inbox"])
  source.prepare("SELECT 1 FROM " + table).get();
source.close();
mkdirSync(target, { mode: 0o700 });
const file = join(target, "shop.sqlite");
copyFileSync(snapshot, file, constants.COPYFILE_EXCL);
chmodSync(file, 0o600);
console.log("Restored to " + file);
