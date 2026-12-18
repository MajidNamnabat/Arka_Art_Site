import { DatabaseSync, backup } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
process.umask(0o077);
const root = process.env.NAVA_DATA || join(process.cwd(), ".data");
const source = new DatabaseSync(join(root, "shop.sqlite"), { readOnly: true });
const dir = join(root, "backups");
mkdirSync(dir, { recursive: true, mode: 0o700 });
const file = join(dir, Date.now() + ".sqlite");
await backup(source, file);
source.close();
const copy = new DatabaseSync(file);
copy.exec("DELETE FROM sessions;DELETE FROM limits;VACUUM;");
if (copy.prepare("PRAGMA integrity_check").get().integrity_check !== "ok")
  throw Error("Integrity check failed");
copy.close();
console.log(file);
