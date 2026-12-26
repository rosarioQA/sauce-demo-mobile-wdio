/**
 * Informe Allure: dónde se guarda y cómo se genera.
 * Cada plataforma tiene su carpeta de resultados, así que limpiar una no borra la otra
 * y las dos se pueden comparar con `npm run report:compare`.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, type Platform } from './apps.ts';

const CURRENT_REPORT_DIR = path.join(ROOT_DIR, 'allure-report', 'current');

function resultsDir(platform: Platform): string {
  return path.join(ROOT_DIR, 'allure-results', platform);
}

/** Reporter de Allure de una plataforma. Se añade en su config; `merge()` lo suma a `spec`. */
export function allureReporter(platform: Platform): [string, WebdriverIO.ReporterOption] {
  return [
    'allure',
    {
      outputDir: resultsDir(platform),
      useCucumberStepReporter: true,
      disableWebdriverStepsReporting: true,
      disableWebdriverScreenshotsReporting: true,
    },
  ];
}

/**
 * Genera el informe de la ejecución que acaba de terminar. Se llama desde `onComplete`,
 * que se ejecuta también cuando hay tests en rojo (un script `posttest` de npm, no).
 * Si el informe falla se avisa, pero el resultado de los tests no cambia.
 */
export function generateCurrentReport(platform: Platform): void {
  const results = resultsDir(platform);
  const executed = existsSync(results) && readdirSync(results).some((file) => file.endsWith('-result.json'));
  if (!executed) {
    console.warn(
      '\nSin informe: no se ejecutó ningún escenario. Revisa los tags o el error de sesión en logs/.\n',
    );
    return;
  }

  const allure = path.join(ROOT_DIR, 'node_modules', '.bin', 'allure');
  const args = ['generate', '--config', 'config/allurerc.ts', '--clean', '--output', CURRENT_REPORT_DIR];
  const { status, stderr } = spawnSync(allure, [...args, results], {
    cwd: ROOT_DIR,
    encoding: 'utf8',
  });
  if (status === 0) {
    console.log('\nInforme de esta ejecución listo. Ábrelo con: npm run report\n');
  } else {
    console.warn(`\nNo se pudo generar el informe Allure (código ${status}).\n${stderr}`);
  }
}
