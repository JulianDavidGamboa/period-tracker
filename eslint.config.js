// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,
  {
    ignores: ['dist/*', '.expo/*', 'node_modules/*', 'android/*', 'ios/*'],
  },
  {
    rules: {
      // El cliente de Supabase solo se usa dentro de src/data.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@supabase/supabase-js',
              message: 'Usa la capa src/data; no importes Supabase directamente.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/data/**'],
    rules: { 'no-restricted-imports': 'off' },
  },
]);
