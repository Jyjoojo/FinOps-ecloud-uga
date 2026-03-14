/* eslint-disable @typescript-eslint/no-require-imports */
const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

/** @type {import('jest').Config} */
const customConfig = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  moduleNameMapper: {
    "^@/lib/api$": "<rootDir>/lib/__mocks__/api.ts",
  },
};

// createJestConfig merge ses propres moduleNameMapper avec les nôtres.
// Les entrées de next/jest (CSS, images, etc.) restent actives.
module.exports = createJestConfig(customConfig);
