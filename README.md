# sauce-demo-mobile-wdio

Automatización de pruebas móviles de [My Demo App](https://github.com/saucelabs/my-demo-app-android) de Sauce Labs
en **Android e iOS** con **Appium 3 + WebdriverIO 10 + TypeScript + Cucumber**.

Es un proyecto de aprendizaje construido desde cero. El proyecto Java
[appium-mobile-framework](https://github.com/rosarioQA/appium-mobile-framework) se usa como referencia de
lecciones aprendidas.

## Inicio rápido

```bash
git clone https://github.com/rosarioQA/sauce-demo-mobile-wdio.git
cd sauce-demo-mobile-wdio
nvm use                 # Node.js de .nvmrc
npm ci                  # dependencias exactas de package-lock.json (incluye Appium y sus drivers)
cp .env.example .env    # opcional: ajustes locales
npm run test:android    # descarga la app si falta, arranca el emulador y ejecuta las features
npm run test:ios        # lo mismo en el simulador de iOS
```

### Requisitos de la máquina

| Herramienta                                                                         | Para qué                          | Comprobación                          |
| ----------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------- |
| Node.js 26 (versión de `.nvmrc`) con nvm                                            | Ejecutar WDIO y Appium            | `node -v`                             |
| JDK 17 o superior y `JAVA_HOME`                                                     | Lo exige el driver UiAutomator2   | `java -version`                       |
| Android SDK con Command-line Tools, `ANDROID_HOME` y los AVD de `config/devices.ts` | Emulador de Android               | `emulator -list-avds`                 |
| Xcode con los runtimes de iOS de `config/devices.ts` (solo macOS)                   | Simulador de iOS y WebDriverAgent | `xcrun simctl list devices available` |

Appium **no** se instala de forma global: es una dependencia del proyecto, igual que sus drivers
(`appium-uiautomator2-driver`, `appium-xcuitest-driver`), así que `npm ci` instala las versiones exactas.
Diagnóstico del entorno: `npx appium driver doctor uiautomator2` y `npx appium driver doctor xcuitest`.

## Scripts

| Script                                  | Qué hace                                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `npm run test:android`                  | Ejecuta todas las features en Android (excluye `@ios-only`)                                            |
| `npm run test:ios`                      | Ejecuta todas las features en iOS (excluye `@android-only`)                                            |
| `npm run test:android:local`            | Solo los escenarios marcados con `@local`, en Android                                                  |
| `npm run test:ios:local`                | Solo los escenarios marcados con `@local`, en iOS                                                      |
| `npm run apps:download`                 | Descarga a `apps/` las versiones fijadas en `apps.config.json` (`-- --platform android`, `-- --force`) |
| `npm run report`                        | Abre el informe Allure de la última ejecución                                                          |
| `npm run report:compare`                | Genera y abre un informe con los últimos resultados de Android y de iOS                                |
| `npm run clean`                         | Borra `allure-results/`, `allure-report/` y `logs/`                                                    |
| `npm run typecheck` · `lint` · `format` | TypeScript estricto, ESLint y Prettier                                                                 |

Cada `test:<plataforma>` tiene un `pretest:<plataforma>` que borra los resultados anteriores de esa plataforma y
descarga la app solo si falta.

## Arquitectura

```text
sauce-demo-mobile-wdio/
├── apps/                     # builds descargados (fuera de git)
├── apps.config.json          # versión fijada de cada app
├── config/
│   ├── allurerc.ts           # configuración de Allure 3: entornos, categorías, idioma
│   ├── apps.ts               # lectura tipada de apps.config.json y rutas en apps/
│   ├── devices.ts            # único sitio con versiones de Android/iOS
│   ├── env.ts                # variables de entorno validadas (.env)
│   ├── report.ts             # carpetas de resultados e informe de la última ejecución
│   ├── wdio.shared.conf.ts   # framework, timeouts, reintentos, hooks, servicio de Appium
│   ├── wdio.android.conf.ts  # capabilities de Android
│   └── wdio.ios.conf.ts      # capabilities de iOS
├── docs/
│   ├── exploracion-apps.md   # pantallas y selectores anotados con Appium Inspector
│   └── guia-rapida.md        # cómo volver al proyecto y lanzar un test
├── features/
│   ├── session.feature       # comprueba que la sesión de Appium arranca
│   └── catalog.feature       # abre el primer producto y comprueba su nombre
├── scripts/
│   └── download-apps.ts      # descarga de apps con versión fijada
├── src/
│   ├── screens/              # una clase por pantalla
│   ├── steps/                # step definitions en TypeScript (+ testData.ts: datos del escenario)
│   └── utils/                # helpers compartidos (app.ts: plataforma y appId; evidence.ts: evidencias)
├── .env.example  .nvmrc  .npmrc
├── eslint.config.js  .prettierrc.json  .prettierignore
├── package.json  package-lock.json
└── tsconfig.json
```

### Capas y responsabilidades

```text
features (.feature)   →  qué se prueba, en lenguaje de negocio, igual en ambas plataformas
steps (TypeScript)    →  traduce cada frase a llamadas a screens; sin selectores ni if de plataforma
screens               →  selectores y acciones de una pantalla; aquí se resuelve Android vs iOS
WebdriverIO + Appium  →  sesión, esperas y comandos (lo da el framework)
```

**Qué hace WDIO por nosotros** (y en Java había que construir): crea y cierra la sesión de Appium
(`DriverFactory`/`DriverManager`), arranca y para el servidor de Appium (servicio `appium`, en un puerto libre),
espera a los elementos antes de usarlos (`waitforTimeout`) y reintenta las aserciones de `expect` hasta el timeout.

### Configuración por capas

`wdio.shared.conf.ts` contiene todo lo común. Cada fichero de plataforma solo añade sus capabilities y su
exclusión de tags. Para ejecutar en otro entorno se añade un fichero nuevo; features, steps y screens no cambian.

Los ficheros de plataforma se construyen con `merge(sharedConfig, { … })` de
[deepmerge](https://github.com/TehShrike/deepmerge). El _spread_ solo copia el primer
nivel: una clave que la plataforma vuelva a escribir sustituye entera a la del padre. `merge()` fusiona en
profundidad:

- **Objetos** (`cucumberOpts`): se combinan clave a clave. La plataforma solo escribe `tags`; `require`, `timeout`
  y el resto vienen del padre.
- **Arrays** (`reporters`, `services`, `specs`): se concatenan. Cada plataforma añade su `allure` y se suma al `spec`
  del padre.
- **Valores simples y funciones** (`waitforTimeout`, hooks): gana el hijo.

### Dispositivos: política N y N−1

Las versiones viven solo en `config/devices.ts`. `DEVICE_PROFILE=n-1` en `.env` ejecuta contra la anterior.

| Perfil | Android (AVD)                 | iOS (simulador)          |
| ------ | ----------------------------- | ------------------------ |
| `n`    | Android 16 · `Pixel_9_API_36` | iPhone 17 Pro · iOS 26.5 |
| `n-1`  | Android 15 · `Pixel_9_API_35` | iPhone 16 · iOS 18.0     |

En iOS, `platformVersion` debe coincidir exactamente con un runtime instalado (`xcrun simctl list runtimes`).

### Apps con versión fijada

`apps.config.json` fija el tag de la Release de GitHub de cada app (My Demo App 2.3.0 en ambas plataformas).
Los binarios no se suben a git: git guarda para siempre cada versión subida y el repositorio crecería con cada
actualización. El nombre local incluye la versión (`my-demo-app-android-2.3.0.apk`), así que al cambiar de versión
el fichero falta y se descarga solo. El campo `sha256` es opcional: el script muestra el checksum de cada descarga
para fijarlo.

## Selectores

Orden de preferencia:

| Prioridad | Estrategia                          | Sintaxis WDIO                                                                                                      | Por qué                                                                      |
| --------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| 1         | Accessibility id                    | `~Catalog-screen`                                                                                                  | Mismo concepto en ambas plataformas, estable y rápido                        |
| 2         | Android: resource id                | `id=com.saucelabs.mydemoapp.android:id/cartBt`                                                                     | Lo define el desarrollador, no cambia con el texto                           |
| 2         | iOS: predicate string / class chain | `-ios predicate string:name == "AddToCart"` · `-ios class chain:**/XCUIElementTypeButton[\`name == "AddToCart"\`]` | Nativas de XCUITest y mucho más rápidas que XPath                            |
| 3         | XPath                               | `//android.widget.TextView[@text="Products"]`                                                                      | Último recurso: lento (sobre todo en iOS) y frágil ante cambios de jerarquía |

Reglas:

- En WDIO v10 `$()` es **estricto**: si el selector encuentra más de un elemento, lanza `StrictSelectorError`.
  Un accessibility id repetido (habitual en Android en esta app) no vale para `$()`; para listas se usa `$$()`.
- No se usan textos visibles como selector salvo que el escenario trate precisamente de ese texto.
- Cada selector se comprueba en Appium Inspector antes de escribirlo en una screen.

## Tags

| Tag             | Para qué                                              | Cómo actúa                                                |
| --------------- | ----------------------------------------------------- | --------------------------------------------------------- |
| `@local`        | Ejecutar solo el escenario en el que estás trabajando | Scripts `test:android:local` / `test:ios:local`           |
| `@android-only` | Escenario que solo existe en Android                  | La config de iOS lo excluye siempre (`not @android-only`) |
| `@ios-only`     | Escenario que solo existe en iOS                      | La config de Android lo excluye siempre (`not @ios-only`) |

`@local` se quita antes de abrir la pull request. Para otras expresiones puntuales se usa la variable `TAGS`,
por ejemplo `TAGS="@local or @wip" npm run test:android`; la exclusión de plataforma se añade siempre.

## Informe y evidencias

Al terminar cada ejecución, también con tests en rojo, se genera el informe en `allure-report/current/`. Contiene
solo esa ejecución. `npm run report` lo abre; `npm run report:compare` junta los últimos resultados de Android y de
iOS, separados por entorno.

| Evidencia                                 | Cuándo                                           |
| ----------------------------------------- | ------------------------------------------------ |
| Plataforma, dispositivo y versión         | En todos los escenarios                          |
| Captura de pantalla                       | En el paso que falla                             |
| Jerarquía de la pantalla                  | En el paso que falla                             |
| Log del dispositivo (`logcat` o `syslog`) | En el paso que falla (últimas 300 líneas)        |
| Vídeo del escenario                       | Solo si falla y en local; con `CI=true` no graba |

El vídeo de iOS necesita `ffmpeg` (`brew install ffmpeg`). Sin él, el test se ejecuta igual y la consola avisa.
Si la sesión de Appium no llega a crearse, el escenario no aparece en el informe: el error está en la terminal y en
`logs/`.

### Política de reintentos

- **Local: 0 reintentos.** Un fallo intermitente tiene que verse.
- **CI: 1 reintento** (`specFileRetries`) del fichero `.feature` completo, con una sesión de Appium nueva.
- Un reintento **no sustituye a corregir la causa**. Un escenario que pasa al segundo intento queda en el informe en
  «Cambió al reintentar» y se trata como un defecto: se abre una issue con su captura y se corrige.
- No se sube el número de reintentos ni se añaden pausas fijas para que un test pase.

## Variables de entorno

Se definen en `.env` (fuera de git) a partir de `.env.example` (en git) y se leen y validan solo en
`config/env.ts`. Ninguna es obligatoria.

| Variable                            | Para qué                                                |
| ----------------------------------- | ------------------------------------------------------- |
| `DEVICE_PROFILE`                    | `n` (por defecto) o `n-1`                               |
| `ANDROID_AVD`                       | AVD distinto del de `config/devices.ts`                 |
| `IOS_UDID`                          | Simulador concreto de iOS                               |
| `ANDROID_APP_PATH` · `IOS_APP_PATH` | Build local en lugar del descargado en `apps/`          |
| `TAGS`                              | Expresión de tags extra                                 |
| `RECORD_VIDEO`                      | `true` o `false`; por defecto graba en local y no en CI |
| `CI`                                | `true` en CI: sin vídeo y con un reintento              |
| `LOG_LEVEL`                         | Nivel de log de WebdriverIO (`info` por defecto)        |
| `GITHUB_TOKEN`                      | Opcional, para la API de GitHub al descargar apps       |

## Calidad de código

- TypeScript en modo `strict` (más `noUncheckedIndexedAccess`): acceder a `lista[0]` obliga a contemplar que no exista.
- ESLint con reglas con información de tipos: `@typescript-eslint/no-floating-promises` marca cualquier comando
  de WDIO sin `await`, el error más común al venir de Java.
- Prettier para el formato; ESLint no opina de estilo.
- `.npmrc` fija el registro público de npm para que `package-lock.json` sea reproducible en cualquier máquina.

## Estado

- [x] Fase 1 · Base del proyecto: diseño y configuración
- [x] Fase 2 · Primer test en Android e iOS
- [x] Fase 3 · Reportes y evidencias
- [ ] Fase 4 · Cobertura funcional y capa propia
- [ ] Fase 5 · IA como herramienta de desarrollo con MCP
- [ ] Fase 6 · Ejecución en Sauce Labs
- [ ] Fase 7 · CI con GitHub Actions
