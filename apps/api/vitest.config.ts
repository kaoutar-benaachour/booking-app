import { readFileSync } from "node:fs";
import dotenv from "dotenv";
import { defineConfig } from "vitest/config";

const env = dotenv.parse(readFileSync(".env.test"));

export default defineConfig({
  test: {
    env,
    globalSetup: ["./tests/global-setup.ts"],
    setupFiles: ["./tests/setup.ts"],
    fileParallelism: false,
  },
});
