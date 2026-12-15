module.exports = {
  globals: {
    'ts-jest': {
      tsConfig: 'tsconfig.json',
    },
  },
  moduleFileExtensions: ['ts', 'js'],
  transform: {
    '^.+\\.(ts|tsx)$': 'ts-jest',
  },
  testMatch: [
    // note: order matters
    '**/*.test.ts',
    '!**/*.acceptance.test.ts',
    '!**/*.integration.test.ts',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/.agent/'], // the tooling vendors its own tests under .agent
  testEnvironment: 'node',
  setupFiles: ['core-js'], // enables .flat; https://stackoverflow.com/a/59285424/3068233
};
