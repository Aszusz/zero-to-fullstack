import { defineConfig, devices } from "@playwright/test";
import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import { defineBddConfig } from "playwright-bdd";

config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
if (!testDatabaseUrl) {
  throw new Error("Missing TEST_DATABASE_URL in .env. Run bun run env:setup.");
}
const testApiPort = process.env.TEST_PORT;
const testWebPort = process.env.TEST_WEB_PORT;
if (!testApiPort || !testWebPort) {
  throw new Error("Missing TEST_PORT or TEST_WEB_PORT in .env. Run bun run env:setup.");
}
const testApiOrigin = `http://localhost:${testApiPort}`;
const testWebOrigin = `http://localhost:${testWebPort}`;

const testDir = defineBddConfig({
  features: "tests/features/**/*.feature",
  steps: "tests/steps/*.steps.ts",
  outputDir: ".features-gen",
});

export default defineConfig({
  testDir,
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? testWebOrigin,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "bun run dev:test",
    url: testWebOrigin,
    env: {
      ...process.env,
      DATABASE_URL: testDatabaseUrl,
      PORT: testApiPort,
      WEB_PORT: testWebPort,
      BETTER_AUTH_URL: testApiOrigin,
      WEB_ORIGIN: testWebOrigin,
      API_INTERNAL_URL: testApiOrigin,
    },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
