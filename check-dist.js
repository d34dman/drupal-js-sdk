// Checks that every built package can be imported and has type declarations.
import { access, readdir } from "node:fs/promises";

for (const name of await readdir("packages")) {
  const dist = new URL(`./packages/${name}/dist/`, import.meta.url);
  await access(new URL("index.d.ts", dist));
  await import(new URL("index.js", dist));
}
