module.exports = {
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: 'tsconfig.json',
    tsconfigRootDir: __dirname,
    sourceType: 'module',
  },
  plugins: ['@typescript-eslint/eslint-plugin'],
  extends: [
    'plugin:@typescript-eslint/recommended',
    'plugin:prettier/recommended',
  ],
  root: true,
  env: {
    node: true,
    jest: true,
  },
  ignorePatterns: ['.eslintrc.js', 'dist'],
  rules: {
    '@typescript-eslint/interface-name-prefix': 'off',
    '@typescript-eslint/explicit-function-return-type': 'error', // Enforce return types for functions
    '@typescript-eslint/explicit-module-boundary-types': 'error', // Enforce return types on boundary
    '@typescript-eslint/no-explicit-any': 'error', // Disallow 'any' type
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-console': ['warn', { allow: ['warn', 'error', 'info'] }], // Disallow console.log, allow warn/error/info
    'complexity': ['error', { max: 10 }], // Limit cyclomatic complexity to 10
    'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true }], // Max 50 lines per function
  },
};
