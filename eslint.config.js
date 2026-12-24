import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'assets/'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: { globals: globals.browser },
    rules: {
      'no-console': ['error', { allow: ['error', 'warn'] }],
      'prefer-const': 'error',
      eqeqeq: 'error',
    },
  },
  {
    files: ['scripts/**/*.mjs', 'tests/**/*.js', '*.js'],
    // Some checks run functions inside the browser page, so both sets apply.
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    rules: { 'prefer-const': 'error', eqeqeq: 'error' },
  },
];
