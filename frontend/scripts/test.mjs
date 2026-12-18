import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const root = mkdtempSync(join(tmpdir(), "nava-test-"));
try {
  const env = {
    ...process.env,
    NAVA_DATA: root,
    NAVA_SITE_URL: "https://nava.test",
  };
  const password = execFileSync(process.execPath, ["scripts/admin.mjs"], {
    env,
    encoding: "utf8",
  }).trim();
  execFileSync(
    process.execPath,
    ["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)],
    { env: { ...env, NAVA_TEST_PASSWORD: password }, stdio: "inherit" },
  );
} catch {
  process.exitCode = 1;
} finally {
  rmSync(root, { recursive: true, force: true });
}
