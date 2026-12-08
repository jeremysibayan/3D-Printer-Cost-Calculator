const nextJest = require("next/jest");

const createJestConfig = nextJest({
  dir: "./",
});

const customJestConfig = {
    setupFilesAfterEnv: ["<rootDir>/setupTests.js"],

  testMatch: [
    "<rootDir>/src/tests/unitTests/**/*.test.js",
    "<rootDir>/src/tests/integration/**/*.test.js",
  ],

  testEnvironment: "jsdom",

  collectCoverageFrom: [
    "src/**/*.{js,jsx}",
    "!src/app/**",
    "!src/assets/**",
    "!src/**/*.css",
    "!src/tests/**",
  ],

  coverageDirectory: "coverage",

  coverageThreshold: {
    global: {
      lines: 50,
      functions: 50,
      statements: 50,
      branches: 40,
    },
  },
};

module.exports = createJestConfig(customJestConfig);