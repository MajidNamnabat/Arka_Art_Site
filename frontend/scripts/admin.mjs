import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { randomBytes, scryptSync } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
const root = process.env.NAVA_DATA || join(process.cwd(), ".data");
mkdirSync(root, { recursive: true, mode: 0o700 });
const file = join(root, "admin.json");
const reset = process.argv.includes("--reset");
if (existsSync(file) && !reset)
  throw Error(
    "Already initialized. Use --reset to rotate and invalidate sessions.",
  );
const password = randomBytes(24).toString("base64url"),
  salt = randomBytes(16).toString("hex");
const path = join(root, "shop.sqlite");
if (existsSync(path)) {
  const c = new DatabaseSync(path);
  if (c.prepare("SELECT 1 FROM sqlite_master WHERE name='sessions'").get())
    c.exec("DELETE FROM sessions");
  c.close();
}
writeFileSync(
  file,
  JSON.stringify({
    salt,
    digest: scryptSync(password, salt, 64).toString("hex"),
  }),
  { mode: 0o600, flag: reset ? "w" : "wx" },
);
console.log(password);
