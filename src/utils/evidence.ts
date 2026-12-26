/**
 * Evidencias del informe Allure: datos del dispositivo, captura y contexto del fallo.
 * Equivale a AllureUtils + ScreenshotUtils del proyecto Java.
 */
import { addArgument, addAttachment, addLabel } from '@wdio/allure-reporter';
import { currentPlatform } from './app.ts';

const LOG_LINES = 300;

/**
 * Recoger una evidencia nunca debe cambiar el resultado del test: si falla
 * (por ejemplo, la sesión se ha caído), se avisa en la consola y se sigue.
 */
async function safely(what: string, action: () => Promise<void>): Promise<void> {
  try {
    await action();
  } catch (error) {
    console.warn(`[evidencias] ${what}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** Plataforma, dispositivo y versión del sistema, leídos de la sesión real y no de la config. */
export async function describeDevice(): Promise<void> {
  const caps = driver.capabilities as Record<string, unknown>;
  const read = (name: string) => caps[name] ?? caps[`appium:${name}`];
  const platform = currentPlatform();

  addLabel('platform', platform);
  await addArgument('Plataforma', platform === 'android' ? 'Android' : 'iOS');
  await addArgument('Dispositivo', String(read('avd') ?? read('deviceName')));
  await addArgument('Versión del sistema', String(read('platformVersion')));
}

/** Captura, jerarquía de elementos y log del dispositivo. Quedan dentro del paso que ha fallado. */
export async function attachFailureEvidence(): Promise<void> {
  await safely('captura', async () => {
    await addAttachment(
      'Captura del fallo',
      Buffer.from(await driver.takeScreenshot(), 'base64'),
      'image/png',
    );
  });
  await safely('jerarquía de la pantalla', async () => {
    await addAttachment('Jerarquía de la pantalla', await driver.getPageSource(), 'application/xml');
  });
  await safely('log del dispositivo', async () => {
    const type = driver.isAndroid ? 'logcat' : 'syslog';
    const entries = (await driver.getLogs(type)) as { message: string }[];
    const text = entries.slice(-LOG_LINES).map((entry) => entry.message);
    await addAttachment(`Log del dispositivo (${type})`, text.join('\n'), 'text/plain');
  });
}

export async function startVideo(): Promise<void> {
  await safely('inicio del vídeo', async () => {
    await driver.startRecordingScreen(
      driver.isAndroid
        ? { forceRestart: true, timeLimit: '180', bitRate: 2_000_000 }
        : { forceRestart: true, timeLimit: '180', videoType: 'libx264', pixelFormat: 'yuv420p' },
    );
  });
}

/** Para siempre la grabación, pero solo adjunta el vídeo si el escenario ha fallado. */
export async function stopVideo({ attach }: { attach: boolean }): Promise<void> {
  await safely('vídeo', async () => {
    const video = await driver.stopRecordingScreen();
    if (attach && video) {
      await addAttachment('Vídeo del escenario', Buffer.from(video, 'base64'), 'video/mp4');
    }
  });
}
