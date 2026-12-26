/**
 * Ejecución local en un simulador de iOS.
 * Uso: npm run test:ios  (o test:ios:local para los escenarios @local)
 */
import merge from 'deepmerge';
import { appPath } from './apps.ts';
import { localDevices } from './devices.ts';
import { env } from './env.ts';
import { allureReporter, generateCurrentReport } from './report.ts';
import { buildTagExpression, sharedConfig } from './wdio.shared.conf.ts';

const device = localDevices.ios[env.deviceProfile];

export const config = merge<WebdriverIO.Config>(sharedConfig, {
  reporters: [allureReporter('ios')],
  onComplete: () => generateCurrentReport('ios'),

  cucumberOpts: {
    tags: buildTagExpression('not @android-only'),
  },

  capabilities: [
    {
      platformName: 'iOS',
      'appium:automationName': 'XCUITest',
      'appium:deviceName': device.deviceName,
      'appium:platformVersion': device.platformVersion,
      // Con UDID se usa ese simulador exacto; sin él, Appium busca por nombre y versión.
      ...(env.iosUdid ? { 'appium:udid': env.iosUdid } : {}),
      // Build de simulador (.zip con el .app dentro). El .ipa solo sirve en dispositivos reales.
      'appium:app': env.iosAppPath ?? appPath('ios'),
      // La primera vez se compila WebDriverAgent y tarda varios minutos.
      'appium:wdaLaunchTimeout': 240_000,
      'appium:simulatorStartupTimeout': 240_000,
      'appium:newCommandTimeout': 240,
    },
  ],
});
