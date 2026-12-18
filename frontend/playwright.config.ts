import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 2,
  timeout: 60000,
  use: {
    baseURL: "http://localhost:3095",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: process.env.NAVA_TEST_RELEASE
      ? "node server.js"
      : "npm start -- -p 3095",
    cwd: process.env.NAVA_TEST_RELEASE,
    env: { HOSTNAME: "127.0.0.1", PORT: "3095" },
    url: "http://localhost:3095",
    reuseExistingServer: false,
  },
});
