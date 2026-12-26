import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import ts from "typescript-eslint";

// "index -> auth, menu -> http -> error", see ROADMAP.md.
const layers = { error: [], http: ["error"], auth: ["error", "http"], menu: ["error", "http"] };

export default defineConfig(
  globalIgnores(["**/dist/", "**/coverage/", "apps/"]),
  {
    files: ["packages/**/*.ts"],
    extends: [js.configs.recommended, ts.configs.strictTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "no-console": "error",
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      "@typescript-eslint/no-confusing-void-expression": "off",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  {
    // The type is the request of the caller.
    files: ["packages/**/*.ts"],
    rules: { "@typescript-eslint/no-unnecessary-type-parameters": "off" },
  },
  ...Object.entries(layers).map(([name, allowed]) => ({
    files: [`packages/*/src/${name}.ts`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: `^(?!\\./(${allowed.join("|") || "-"})$)`,
              message: "See the layers in ROADMAP.md.",
            },
          ],
        },
      ],
    },
  }))
);
