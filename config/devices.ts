/**
 * Único sitio con versiones de Android e iOS (política N y N−1).
 * Regla: una vez al año, la versión nueva pasa a ser N,
 * la N pasa a N−1 y la más antigua se retira. Ningún otro fichero repite estas versiones.
 * Los dispositivos de Sauce Labs se añadirán aquí en la fase 6 (objeto `sauceDevices`).
 */

export type DeviceProfile = 'n' | 'n-1';

export interface AndroidDevice {
  /** Nombre descriptivo; con un AVD, Appium no lo usa para elegir el emulador. */
  deviceName: string;
  /** Versión de Android del system image del AVD. */
  platformVersion: string;
  /** Nombre del AVD que Appium arranca si no hay emulador encendido (`emulator -list-avds`). */
  avd: string;
}

export interface IosDevice {
  /** Nombre exacto del simulador (`xcrun simctl list devices available`). */
  deviceName: string;
  /** Versión exacta del runtime del simulador (p. ej. 26.5). */
  platformVersion: string;
}

export const localDevices: {
  android: Record<DeviceProfile, AndroidDevice>;
  ios: Record<DeviceProfile, IosDevice>;
} = {
  android: {
    n: { deviceName: 'Pixel 9', platformVersion: '16', avd: 'Pixel_9_API_36' },
    'n-1': { deviceName: 'Pixel 9', platformVersion: '15', avd: 'Pixel_9_API_35' },
  },
  ios: {
    n:     { deviceName: 'iPhone 17 Pro', platformVersion: '26.5' },
    'n-1': { deviceName: 'iPhone 16',     platformVersion: '18.0' },
  },
};
