/**
 * Ejecución local en un emulador de Android.
 * Uso: npm run test:android  (o test:android:local para los escenarios @local)
 */
import merge from 'deepmerge';
import { appPath } from './apps.ts';
import { localDevices } from './devices.ts';
import { env } from './env.ts';
import { allureReporter, generateCurrentReport } from './report.ts';
import { buildTagExpression, sharedConfig } from './wdio.shared.conf.ts';

const device = localDevices.android[env.deviceProfile];

export const config = merge<WebdriverIO.Config>(sharedConfig, {
  reporters: [allureReporter('android')],
  onComplete: () => generateCurrentReport('android'),

  cucumberOpts: {
    tags: buildTagExpression('not @ios-only'),
  },

  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': device.deviceName,
      'appium:platformVersion': device.platformVersion,
      // Si el emulador no está encendido, Appium arranca este AVD.
      'appium:avd': env.androidAvd ?? device.avd,
      'appium:avdLaunchTimeout': 180_000,
      'appium:avdReadyTimeout': 180_000,
      'appium:app': env.androidAppPath ?? appPath('android'),
      // La app abre SplashActivity y salta a MainActivity: se acepta cualquiera de sus actividades.
      'appium:appWaitActivity': 'com.saucelabs.mydemoapp.android.view.activities.*',
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 240,
    },
  ],
});
