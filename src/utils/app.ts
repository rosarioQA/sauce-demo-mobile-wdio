import { apps, type Platform } from '../../config/apps.ts';

/** Plataforma de la sesión actual. La lógica de plataforma vive aquí y en las screens, nunca en los steps. */
export function currentPlatform(): Platform {
  return driver.isAndroid ? 'android' : 'ios';
}

/** Package (Android) o bundle id (iOS) de My Demo App en la sesión actual. */
export function currentAppId(): string {
  return apps[currentPlatform()].appId;
}

/** Valores de `queryAppState` definidos por Appium. */
export const AppState = {
  NotInstalled: 0,
  NotRunning: 1,
  RunningInBackgroundSuspended: 2,
  RunningInBackground: 3,
  RunningInForeground: 4,
} as const;
