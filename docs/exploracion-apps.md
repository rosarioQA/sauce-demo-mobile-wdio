# Exploración de My Demo App con Appium Inspector

Notas de la semana 1: pantallas, selectores candidatos y flujos que difieren entre plataformas.
Versiones exploradas: Android `2.3.0` e iOS `2.3.0` (las de `apps.config.json`).

> ([Android](https://github.com/saucelabs/my-demo-app-android), [iOS](https://github.com/saucelabs/my-demo-app-ios))
> En Inspector, usa la pestaña _Search for element_ para comprobar cuántos elementos devuelve cada selector:
> en WDIO v10 `$()` falla si encuentra más de uno.

## Antes de abrir Inspector

Todo desde la carpeta del proyecto y con `nvm use` hecho. `npx --no appium` usa el Appium de `node_modules` y,
si no está, falla al momento en lugar de intentar descargarlo.

| Paso       | Android                                       | iOS                                       | Valor esperado                                                                                             |
| ---------- | --------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1 · Equipo | `emulator -avd Pixel_9_API_36`                | `open -a Simulator`                       | `adb devices` → `emulator-5554 device` · `xcrun simctl list devices booted` → `iPhone 17 Pro (…) (Booted)` |
| 2 · App    | `npm run apps:download -- --platform android` | `npm run apps:download -- --platform ios` | El fichero de la versión fijada está en `apps/`                                                            |
| 3 · Appium | `npx --no appium`                             | El mismo servidor                         | Log: `listener started on http://0.0.0.0:4723` y los drivers `uiautomator2` y `xcuitest`                   |

Una vez por equipo, o tras actualizar Xcode, Android Studio o dependencias:

| Comprobación | Comando                                                     | Valor esperado                                         |
| ------------ | ----------------------------------------------------------- | ------------------------------------------------------ |
| Node         | `node -v`                                                   | `v26.x`                                                |
| Drivers      | `npx --no appium driver list --installed`                   | `uiautomator2@8.7.3` y `xcuitest@12.22.8`              |
| Entorno      | `npx --no appium driver doctor uiautomator2` · `… xcuitest` | `0 required fixes needed` (los _optional_ no bloquean) |
| Puerto libre | `lsof -i :4723`                                             | Sin salida                                             |

## Capabilities para Appium Inspector

En Inspector, usa _Remote Host_ `127.0.0.1`, _Remote Port_ `4723`, _Remote Path_ `/`. Sustituye
`<RUTA_PROYECTO>` por la ruta absoluta del repositorio.

Android:

```json
{
  "platformName": "Android",
  "appium:automationName": "UiAutomator2",
  "appium:avd": "Pixel_9_API_36",
  "appium:app": "<RUTA_PROYECTO>/apps/my-demo-app-android-2.3.0.apk",
  "appium:appWaitActivity": "com.saucelabs.mydemoapp.android.view.activities.*",
  "appium:autoGrantPermissions": true
}
```

iOS:

```json
{
  "platformName": "iOS",
  "appium:automationName": "XCUITest",
  "appium:deviceName": "iPhone 17 Pro",
  "appium:platformVersion": "26.5",
  "appium:app": "<RUTA_PROYECTO>/apps/my-demo-app-ios-2.3.0-simulator.zip"
}
```

## Catálogo y detalle de producto (fase 2)

Rellena cada valor vacío con lo que muestre Inspector (pestaña _Search for element_) y anota cuántos elementos
devuelve: si es más de uno, en la screen va con `$$()` y se elige por posición.

| Pantalla · elemento       | Android                                                                                                                           | Resultados  | iOS                                                                                                       | Resultados  |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------- | ----------- |
| Catálogo · ancla          | `'Accessibility ID: Displays all products of catalog'`                                                                            | `'1'`       | `'Accessibility ID: Catalog-screen'`                                                                      | `1'`        |
| Catálogo · producto (tap) | `'Accessibility ID: Product Image'`                                                                                               | `'2 o más'` | `'Accessibility ID: ProductItem'`                                                                         | `'2 o más'` |
| Catálogo · nombre         | `'Accessibility ID: Product Title'`                                                                                               | `'2 o más'` | `'Accessibility ID: Product Name'`                                                                        | `'2 o más'` |
| Detalle · ancla           | `'Accessibility ID: Tap to add product to cart'`                                                                                  | `'1'`       | `'Accessibility ID: ProductDetails-screen'`                                                               | `'1'`       |
| Detalle · nombre          | `'-android uiautomator: new UiSelector().resourceId("com.saucelabs.mydemoapp.android:id/productTV").text("Sauce Labs Backpack")'` | `'1'`       | `'-ios predicate string: type == "XCUIElementTypeStaticText" AND label == "Sauce Labs Backpack - Black"'` | `'1'`       |

Nombre del primer producto del catálogo:

- Android: `'Sauce Labs Backpack'`
- iOS: `'Sauce Labs Backpack - Black'`
