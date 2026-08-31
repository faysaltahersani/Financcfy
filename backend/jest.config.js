/** @type {import('jest').Config} */
// Plain JS (not .ts) on purpose — a TS jest config needs ts-node just to
// parse the config file itself, an extra dependency this project otherwise
// has no use for (tsx covers every other "run TS directly" need here).
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  rootDir: ".",
  roots: ["<rootDir>/tests"],
  setupFiles: ["<rootDir>/tests/setup/env.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  clearMocks: true,
};
