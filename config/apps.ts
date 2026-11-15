/**
 * Lectura tipada de apps.config.json.
 * apps.config.json fija QUÉ versión de cada app se prueba; este módulo dice DÓNDE
 * queda el fichero descargado. Lo usan el script de descarga, las configs de WDIO
 * y los helpers de los tests, así que la ruta y el id de la app se definen una sola vez.
 */
import path from 'node:path';
import appsJson from '../apps.config.json' with { type: 'json' };

export type Platform = 'android' | 'ios';

export interface AppDefinition {
  /** Repositorio de GitHub que publica la app, formato owner/repo. */
  repo: string;
  /** Tag de la Release de GitHub: es la versión fijada de la app. */
  tag: string;
  /** Nombre del fichero en la Release. Admite `*` para la parte que no se conoce de antemano. */
  asset: string;
  /** Nombre con el que se guarda en apps/. Incluye la versión: si cambias de versión, falta y se descarga. */
  file: string;
  /** Package (Android) o bundle id (iOS). */
  appId: string;
  /** Checksum SHA-256 opcional. Vacío = no se verifica. */
  sha256: string;
}

export const ROOT_DIR = path.resolve(import.meta.dirname, '..');
export const APPS_DIR = path.join(ROOT_DIR, 'apps');

export const apps: Record<Platform, AppDefinition> = appsJson;

/** Ruta absoluta del build descargado de una plataforma. */
export function appPath(platform: Platform): string {
  return path.join(APPS_DIR, apps[platform].file);
}
