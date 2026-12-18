import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
if (Number(process.versions.node.split(".")[0]) < 24)
  throw Error("Use Node 24");
execFileSync("npm", ["run", "build"], {
  stdio: "inherit",
  env: { ...process.env, NAVA_RELEASE: "1" },
});
const root = resolve("releases");
mkdirSync(root, { recursive: true });
const dest = mkdtempSync(join(root, "nava-"));
cpSync(".next/standalone", dest, { recursive: true });
cpSync(".next/static", join(dest, ".next/static"), { recursive: true });
cpSync("public", join(dest, "public"), { recursive: true });
mkdirSync(join(dest, "scripts"), { recursive: true });
for (const name of ["admin", "backup", "restore", "smoke"])
  cpSync("scripts/" + name + ".mjs", join(dest, "scripts", name + ".mjs"));
const archive = dest + ".tar.gz";
execFileSync("tar", ["-czf", archive, "-C", dest, "."]);
writeFileSync(
  archive + ".sha256",
  createHash("sha256").update(readFileSync(archive)).digest("hex") +
    "  " +
    archive.split("/").pop() +
    "\n",
);
console.log(archive);
