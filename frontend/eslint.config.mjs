import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Backend/ is a separate, independent Next.js project (its own
    // package.json, its own eslint.config.mjs) that happens to live in a
    // subfolder here -- without this, this config's unanchored ".next/**"
    // above doesn't reach nested Backend/.next/**, and this linter ends up
    // scanning Backend's generated dev artifacts along with its own.
    "Backend/**",
  ]),
]);

export default eslintConfig;
