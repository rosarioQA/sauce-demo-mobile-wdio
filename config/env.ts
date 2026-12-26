/**
 * Variables de entorno del proyecto, leídas y validadas en un solo sitio.
 * Carga .env (si existe) y expone valores tipados. Así ninguna config ni ningún test
 * lee `process.env` directamente, y un valor mal escrito falla al arrancar con un
 * mensaje claro en lugar de a mitad de la ejecución.
 */
import { config as loadDotenv } from 'dotenv';
import type { DeviceProfile } from './devices.ts';

loadDotenv({ quiet: true });

const LOG_LEVELS = ['trace', 'debug', 'info', 'warn', 'error', 'silent'] as const;
type LogLevel = (typeof LOG_LEVELS)[number];

function optional(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function oneOf<T extends string>(name: string, allowed: readonly T[], fallback: T): T {
  const value = optional(name) ?? fallback;
  if (!(allowed as readonly string[]).includes(value)) {
    throw new Error(`${name}="${value}" no es válido. Valores permitidos: ${allowed.join(', ')}`);
  }
  return value as T;
}

function flag(name: string, fallback: boolean): boolean {
  return oneOf(name, ['true', 'false'], fallback ? 'true' : 'false') === 'true';
}

const ci = flag('CI', false);

export const env = {
  ci,
  recordVideo: flag('RECORD_VIDEO', !ci),
  deviceProfile: oneOf<DeviceProfile>('DEVICE_PROFILE', ['n', 'n-1'], 'n'),
  androidAvd: optional('ANDROID_AVD'),
  iosUdid: optional('IOS_UDID'),
  androidAppPath: optional('ANDROID_APP_PATH'),
  iosAppPath: optional('IOS_APP_PATH'),
  tags: optional('TAGS'),
  logLevel: oneOf<LogLevel>('LOG_LEVEL', LOG_LEVELS, 'info'),
  githubToken: optional('GITHUB_TOKEN'),
};
