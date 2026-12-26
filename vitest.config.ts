import { defineConfig } from "vitest/config";

declare module "vitest" {
  interface ProvidedContext {
    drupalURL: string;
  }
}

const drupalURL = process.env.DRUPAL_URL;

// Without DRUPAL_URL, only the unit tests run. See docs/dev/onboarding.md.
export default defineConfig({
  test: {
    include: [`packages/*/tests/${drupalURL ? "*" : "unit"}.test.ts`],
    provide: { drupalURL: drupalURL ?? "" },
    coverage: { include: ["packages/*/src/**/*.ts"], reporter: ["text", "lcov"] },
  },
});
