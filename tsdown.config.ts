import { defineConfig } from "tsdown";

// Builds every package: "src/index.ts" to "dist/index.js" and "dist/index.d.ts".
export default defineConfig({
  entry: "src/index.ts",
  workspace: "packages/*",
  platform: "neutral",
  target: "es2022",
  sourcemap: true,
  dts: true,
  outExtensions: () => ({ js: ".js", dts: ".d.ts" }),
});
