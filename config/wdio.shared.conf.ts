/**
 * Configuración común a todas las plataformas: framework, reporters, timeouts y hooks.
 * No contiene capabilities: cada plataforma las añade en su propio fichero
 * (wdio.android.conf.ts, wdio.ios.conf.ts y, en la fase 6, wdio.sauce.*.conf.ts).
 */
import path from 'node:path';
import { ROOT_DIR } from './apps.ts';
import { attachFailureEvidence, describeDevice, startVideo, stopVideo } from '../src/utils/evidence.ts';
import { env } from './env.ts';

/**
 * Combina los tags pedidos por el usuario (variable TAGS) con la exclusión fija
 * de la plataforma. Ejemplo en Android con TAGS=@local:
 *   (@local) and not @ios-only
 */
export function buildTagExpression(platformExclusion: string): string {
  return env.tags ? `(${env.tags}) and ${platformExclusion}` : platformExclusion;
}

export const sharedConfig: Omit<WebdriverIO.Config, 'capabilities'> = {
  runner: 'local',
  tsConfigPath: path.join(ROOT_DIR, 'tsconfig.json'),

  // ===== Specs =====
  specs: [path.join(ROOT_DIR, 'features/**/*.feature')],
  exclude: [],

  maxInstances: 1,

  // ===== Logs =====
  logLevel: env.logLevel,
  outputDir: path.join(ROOT_DIR, 'logs'),

  // ===== Timeouts =====
  // Espera por defecto de los comandos waitFor* y de los elementos ($ espera solo).
  waitforTimeout: 10_000,
  // Crear una sesión de Appium (instalar la app, arrancar WDA en iOS) es lento.
  connectionRetryTimeout: 180_000,
  connectionRetryCount: 1,
  bail: 0,

  // ===== Appium =====
  // El servicio arranca el Appium del proyecto (node_modules) en un puerto libre
  // (a partir del 4723), conecta WDIO a él y lo para al terminar.
  services: [
    [
      'appium',
      {
        logPath: path.join(ROOT_DIR, 'logs'),
        args: { logTimestamp: true },
      },
    ],
  ],

  // ===== Framework =====
  framework: 'cucumber',
  cucumberOpts: {
    require: [path.join(ROOT_DIR, 'src/steps/**/*.ts')],
    tags: '',
    strict: true,
    snippets: true,
    source: true,
    failFast: false,
    // Tiempo máximo de un step.
    timeout: 60_000,
  },

  // ===== Reintentos =====
  specFileRetries: env.ci ? 1 : 0,

  // ===== Reporters =====
  reporters: ['spec'],

  // ===== Hooks =====
  beforeScenario: async () => {
    await describeDevice();
    if (env.recordVideo) await startVideo();
  },
  afterStep: async (_step, _scenario, result) => {
    if (!result.passed) await attachFailureEvidence();
  },
  afterScenario: async (_world, result) => {
    if (env.recordVideo) await stopVideo({ attach: !result.passed });
  },
};
