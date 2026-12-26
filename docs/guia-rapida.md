# 🧠 Guía rápida — volver al proyecto (Android e iOS)

> Orden: **poner al día → dispositivo → test → reporte**. Basta con **1 terminal** (2 si enciendes el emulador
> a mano).

---

## 0. Qué es cada cosa

| Pieza                            | Para qué sirve                                                                |
| -------------------------------- | ----------------------------------------------------------------------------- |
| Emulador Android / Simulador iOS | El "móvil" virtual donde corre la app                                         |
| Appium (servidor)                | Recibe órdenes del test y las manda al móvil. **Lo arranca y para WDIO solo** |
| WebdriverIO (`npm run test:*`)   | Lanza los tests (equivale a `mvn test`)                                       |
| Cucumber (`features/*.feature`)  | Escenarios escritos en Gherkin                                                |
| Steps → Screens (`src/`)         | Código TypeScript que ejecuta cada paso                                       |
| Allure (`npm run report`)        | Reporte visual de resultados                                                  |

---

## 1. Poner el proyecto al día

```bash
cd ~/Documents/appium/sauce-demo-mobile-wdio
nvm use                          # Node de .nvmrc (v26.x)
git status
git pull
npm ci                           # solo si cambió package-lock.json (o tras actualizar Node)
```

Comprobar que todo sigue instalado (sobre todo tras actualizar macOS, Xcode o Android Studio):

```bash
npx --no appium --version                     # 3.9.0
npx --no appium driver list --installed       # uiautomator2@8.7.3 y xcuitest@12.22.8
npx --no appium driver doctor uiautomator2    # 0 required fixes needed
npx --no appium driver doctor xcuitest        # 0 required fixes needed
```

> Usa siempre `npx --no appium`: si Appium no está en `node_modules`, falla al momento en lugar de intentar
> descargarlo.

---

## 2. Encender el dispositivo

**Android** (opcional: si no está encendido, Appium arranca el AVD solo, pero tarda más):

```bash
emulator -list-avds              # debe salir Pixel_9_API_36
emulator -avd Pixel_9_API_36     # en otra terminal, déjalo abierto
adb devices                      # debe salir: emulator-5554   device
```

**iOS** (no hace falta: Appium arranca el simulador de `config/devices.ts`):

```bash
xcrun simctl list devices available   # debe salir iPhone 17 Pro bajo -- iOS 26.5 --
open -a Simulator                     # opcional, para verlo antes
```

> Las apps no hay que descargarlas a mano: `test:android` y `test:ios` las bajan a `apps/` si faltan.

---

## 3. Ejecutar tests

| Qué quiero                                     | Android                                   | iOS                                   |
| ---------------------------------------------- | ----------------------------------------- | ------------------------------------- |
| Todo                                           | `npm run test:android`                    | `npm run test:ios`                    |
| Solo el escenario en el que trabajo (`@local`) | `npm run test:android:local`              | `npm run test:ios:local`              |
| Otro tag                                       | `TAGS=@mi-tag npm run test:android`       | `TAGS=@mi-tag npm run test:ios`       |
| Versión anterior (N−1)                         | `DEVICE_PROFILE=n-1 npm run test:android` | `DEVICE_PROFILE=n-1 npm run test:ios` |
| Sin vídeo                                      | `RECORD_VIDEO=false npm run test:android` | `RECORD_VIDEO=false npm run test:ios` |
| Borrar todas las ejecuciones anteriores        | `npm run clean`                           | `npm run clean`                       |

> `npm run clean` borra los resultados de **las dos** plataformas, los informes y `logs/`. No hace falta antes de
> cada test: `test:android` y `test:ios` ya borran los suyos. No lo lances entre Android e iOS si después quieres
> usar `report:compare`.

> Los tags están encima de cada escenario en `features/`. Búscalos con: `grep -rn "@" features`. Si
> `*:local` no ejecuta ningún escenario, es que ninguno tiene `@local`.

Debe terminar con `X passing` y ningún `failing`. La primera ejecución de iOS tras días (o tras actualizar Xcode)
compila WebDriverAgent y tarda 3–5 minutos: no es un fallo.

---

## 4. Ver el reporte

```bash
npm run report
```

Abre el informe de la última ejecución, que se genera solo al terminar los tests. Para ver Android e iOS juntos:
`npm run report:compare`.

---

## 5. Al terminar

1. Cerrar el reporte (`Ctrl + C` en su terminal).
2. Cerrar el emulador o el simulador. Appium no hace falta pararlo: WDIO lo para al acabar.
3. Si hubo cambios: `npm run typecheck && npm run lint && npm run format:check` antes del commit.

---

## Resumen en 5 líneas

```bash
nvm use && git pull                                   # 1) poner al día (npm ci si cambió el lock)
npx --no appium driver list --installed               # 2) drivers en su sitio
emulator -avd Pixel_9_API_36                          # 3) Android, opcional y en otra terminal
npm run test:android:local                            # 4) o test:ios:local
npm run report                                        # 5) ver reporte
```

---

## Problemas típicos

| Síntoma                                               | Qué hacer                                                                                         |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `npx appium` da `E403 Forbidden` con una URL de jfrog | No estás en la carpeta del proyecto o falta `npm ci`; usa `npx --no appium`                       |
| `adb devices` vacío u `offline`                       | `adb kill-server && adb start-server`, o reiniciar el emulador                                    |
| `Cannot start the 'io.appium.settings' application`   | `adb uninstall io.appium.settings` (y `io.appium.uiautomator2.server` / `.server.test`) y repetir |
| `No supported iOS runtime with version …`             | La versión de `config/devices.ts` no coincide con `xcrun simctl list runtimes`                    |
| iOS se queda minutos al crear la sesión               | Compilación de WebDriverAgent: esperar. Si falla, `npx --no appium driver doctor xcuitest`        |
| El test no arranca mientras Inspector está abierto    | Cerrar la sesión de Inspector y parar su Appium (`Ctrl + C`): se quitan el dispositivo            |
| `StrictSelectorError`                                 | Un `$()` encuentra varios elementos: revisarlo en Inspector; si es una lista, va con `$$()`       |
| `element (…) still not displayed after 10000ms`       | Selector mal escrito o la app está en otra pantalla: comprobar en Inspector                       |
| `Undefined step` / `Multiple step definitions match`  | La frase del `.feature` y la del step no son idénticas                                            |
| `format:check` avisa de ficheros                      | `npm run format` y repetir                                                                        |

Los logs de cada ejecución (WDIO y Appium) están en `logs/`.

---