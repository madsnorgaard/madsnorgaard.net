import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    ignores: ['playwright-report/**', 'test-results/**', 'tests/e2e/screenshots/**'],
  },
  {
    // WordPress and Drupal JSON:API responses are loosely shaped and read
    // defensively with optional chaining; typing every one is a refactor of
    // its own, not a lint gate.
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
)
