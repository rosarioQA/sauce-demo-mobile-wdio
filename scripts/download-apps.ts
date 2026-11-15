/**
 * Descarga los builds de My Demo App fijados en apps.config.json a la carpeta apps/.
 * Uso:
 *   npm run apps:download                         # ambas plataformas
 *   npm run apps:download -- --platform android   # solo una
 *   npm run apps:download -- --force              # vuelve a descargar aunque exista
 *
 */
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, existsSync } from 'node:fs';
import { mkdir, rename, rm, stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { ReadableStream as NodeReadableStream } from 'node:stream/web';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { APPS_DIR, appPath, apps, type AppDefinition, type Platform } from '../config/apps.ts';
import { env } from '../config/env.ts';

const PLATFORMS: readonly Platform[] = ['android', 'ios'];

interface GithubRelease {
  assets: { name: string; browser_download_url: string }[];
}

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'sauce-demo-mobile-wdio',
  };
  if (env.githubToken) headers.Authorization = `Bearer ${env.githubToken}`;
  return headers;
}

/** Convierte un patrón con `*` en una expresión regular que reconoce el nombre completo. */
function globToRegExp(glob: string): RegExp {
  const escaped = glob.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*');
  return new RegExp(`^${escaped}$`);
}

/**
 * Devuelve la URL de descarga del asset.
 * - Nombre exacto: se construye la URL directa, sin llamar a la API.
 * - Nombre con `*`: se consulta la Release en la API de GitHub y debe coincidir un único asset.
 */
export async function resolveDownloadUrl(app: AppDefinition): Promise<string> {
  if (!app.asset.includes('*')) {
    return `https://github.com/${app.repo}/releases/download/${app.tag}/${app.asset}`;
  }

  const releaseUrl = `https://api.github.com/repos/${app.repo}/releases/tags/${app.tag}`;
  const response = await fetch(releaseUrl, { headers: githubHeaders() });
  if (!response.ok) {
    throw new Error(`No se pudo leer la Release ${app.tag} de ${app.repo} (HTTP ${response.status}).`);
  }
  const release = (await response.json()) as GithubRelease;
  const pattern = globToRegExp(app.asset);
  const matches = release.assets.filter((asset) => pattern.test(asset.name));
  const [match] = matches;
  if (matches.length !== 1 || !match) {
    const available = release.assets.map((asset) => asset.name).join(', ') || '(ninguno)';
    throw new Error(
      `El patrón "${app.asset}" coincide con ${matches.length} assets de ${app.repo}@${app.tag}; ` +
        `debe coincidir con uno. Disponibles: ${available}`,
    );
  }
  return match.browser_download_url;
}

export async function sha256Of(filePath: string): Promise<string> {
  const hash = createHash('sha256');
  await pipeline(createReadStream(filePath), hash);
  return hash.digest('hex');
}

/**
 * Descarga a un fichero temporal `.part` y lo renombra al terminar. Si la descarga se corta,
 * no queda en apps/ un fichero a medias que la siguiente ejecución daría por bueno.
 */
async function download(url: string, destination: string): Promise<void> {
  const response = await fetch(url, { headers: { 'User-Agent': 'sauce-demo-mobile-wdio' } });
  if (!response.ok || !response.body) {
    throw new Error(`Descarga fallida (HTTP ${response.status}): ${url}`);
  }
  const partial = `${destination}.part`;
  try {
    // fetch devuelve un stream web; los tipos de DOM y de Node lo describen distinto, de ahí el cast.
    const body = response.body as unknown as NodeReadableStream<Uint8Array>;
    await pipeline(Readable.fromWeb(body), createWriteStream(partial));
    await rename(partial, destination);
  } catch (error) {
    await rm(partial, { force: true });
    throw error;
  }
}

async function ensureApp(platform: Platform, force: boolean): Promise<void> {
  const app = apps[platform];
  const destination = appPath(platform);

  if (existsSync(destination) && !force) {
    console.log(`✔ ${platform}: ya existe apps/${app.file}`);
    return;
  }

  const url = await resolveDownloadUrl(app);
  console.log(`↓ ${platform}: ${app.repo}@${app.tag} → apps/${app.file}`);
  await download(url, destination);

  const { size } = await stat(destination);
  const checksum = await sha256Of(destination);
  if (app.sha256 && app.sha256.toLowerCase() !== checksum) {
    await rm(destination, { force: true });
    throw new Error(
      `${platform}: el SHA-256 no coincide.\n  esperado: ${app.sha256}\n  obtenido: ${checksum}`,
    );
  }
  const verified = app.sha256 ? 'verificado' : 'sin verificar: puedes fijarlo en apps.config.json';
  console.log(`✔ ${platform}: ${(size / 1_048_576).toFixed(1)} MB · sha256 ${checksum} (${verified})`);
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      platform: { type: 'string', default: 'all' },
      force: { type: 'boolean', default: false },
    },
  });

  const requested = values.platform;
  const platforms = requested === 'all' ? PLATFORMS : PLATFORMS.filter((p) => p === requested);
  if (platforms.length === 0) {
    throw new Error(`--platform debe ser android, ios o all (recibido: ${requested})`);
  }

  await mkdir(APPS_DIR, { recursive: true });
  for (const platform of platforms) {
    await ensureApp(platform, values.force);
  }
}

// Solo se ejecuta al lanzar el script, no al importarlo (por ejemplo, desde un test).
const isDirectRun = path.resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url);
if (isDirectRun) {
  main().catch((error: unknown) => {
    console.error(`✖ ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  });
}
