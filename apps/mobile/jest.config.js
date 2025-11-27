module.exports = {
  preset: "jest-expo",
  testEnvironment: "node",

  transformIgnorePatterns: [
  "node_modules/(?!(jest-)?@?react-native|@react-navigation|@unimodules|expo|@expo|recharts|jazz-tools)"
],


  setupFilesAfterEnv: ["<rootDir>/jest-setup/setupTests.ts"],

  moduleFileExtensions: ["ts", "tsx", "js", "jsx", "json", "node"],

  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },

  testMatch: ["<rootDir>/__tests__/**/*.test.(ts|tsx|js)"],

  reporters: [
    "default",
    [
      "jest-junit",
      {
        outputDirectory: "test-results",
        outputName: "jest-junit.xml",
      },
    ],
    [
      "jest-html-reporter",
      {
        pageTitle: "Jest Test Report",
        outputPath: "test-results/report.html",
        includeFailureMsg: true,
        includeConsoleLog: true,
      },
    ],
  ],
};
