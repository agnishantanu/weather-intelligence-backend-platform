module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/config/**',
    '!src/middleware/**',
  ],
  coverageDirectory: 'coverage',
  testTimeout: 10000,
  forceExit: true,
  clearMocks: true,
};
