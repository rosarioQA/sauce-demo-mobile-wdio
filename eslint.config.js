import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import wdio from 'eslint-plugin-wdio';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['node_modules/', 'apps/', 'allure-results/', 'allure-report/', 'logs/'],
  },

  js.configs.recommended,

  // Reglas con información de tipos: son las que detectan un `await` olvidado.
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Una promesa sin await ni manejo: el error más común al venir de Java.
      '@typescript-eslint/no-floating-promises': 'error',
      // Pasar una función async donde se espera una síncrona (p. ej. en un forEach).
      '@typescript-eslint/no-misused-promises': 'error',
      // `await` sobre algo que no es una promesa suele indicar un malentendido.
      '@typescript-eslint/await-thenable': 'error',
    },
  },

  // Reglas de WebdriverIO para tests: p. ej. obliga a usar await con expect sobre elementos.
  {
    files: ['src/**/*.ts'],
    ...wdio.configs['flat/recommended'],
  },

  // Este fichero es JavaScript: sin reglas de tipos.
  {
    files: ['**/*.js'],
    ...tseslint.configs.disableTypeChecked,
  },

  // Siempre al final: desactiva las reglas de estilo que ya resuelve Prettier.
  prettier,
);
