/**
 * Configuración de Allure 3 (la usan los scripts `report*` y config/report.ts).
 * `environments` separa Android e iOS dentro de un mismo informe a partir de la etiqueta
 * `platform` que pone describeDevice() en cada escenario.
 */
import { defineConfig } from 'allure';
import { apps, type Platform } from './apps.ts';

function platformEnvironment(platform: Platform, name: string) {
  return {
    name,
    matcher: ({ labels }: { labels: { name: string; value?: string }[] }) =>
      labels.some((label) => label.name === 'platform' && label.value === platform),
  };
}

export default defineConfig({
  name: 'My Demo App · Android e iOS',
  variables: {
    'App Android': apps.android.tag,
    'App iOS': apps.ios.tag,
    Node: process.version,
  },
  environments: {
    android: platformEnvironment('android', 'Android'),
    ios: platformEnvironment('ios', 'iOS'),
  },
  categories: {
    rules: [
      {
        name: 'Sesión o entorno de Appium',
        matchers: { message: /session|ECONNREFUSED|WebDriverAgent|instrumentation|socket hang up/i },
      },
      {
        name: 'Elemento no encontrado o no visible',
        matchers: { message: /still not|no muestra|no tiene ningún|StrictSelectorError|wasn't found/i },
      },
    ],
  },
  plugins: {
    awesome: { options: { reportLanguage: 'es', groupBy: ['feature'] } },
  },
});
