import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const packages = fileURLToPath(new URL("./packages/", import.meta.url));

export default defineConfig({
  resolve: {
    // Test the source of all packages, so that no build is needed before.
    alias: [
      { find: /^@drupal-js-sdk\/(.*)$/, replacement: `${packages}$1/src/index.ts` },
      { find: /^drupal-js-sdk$/, replacement: `${packages}drupal-js-sdk/src/index.ts` },
    ],
  },
  test: {
    include: ["packages/*/src/**/*.test.ts"],
    coverage: {
      include: ["packages/*/src/**/*.ts"],
      exclude: ["**/__tests__/**"],
      reporter: ["text-summary", "lcov"],
    },
  },
});
