import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Without this file, ESLint's flat-config discovery walks up to the parent
// frontend project's eslint.config.mjs — whose `.next/**` ignore is
// relative to THAT file's location, so it never covers Backend/.next/**.
// That let Next's auto-generated dev artifacts (.next/dev/types/validator.ts
// and friends) get linted once the dev server had run once. This file's
// ignores are relative to here instead.
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "coverage/**", "uploads/**"]),
]);

export default eslintConfig;
