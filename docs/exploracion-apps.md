# Exploración de My Demo App con Appium Inspector

Notas de la semana 1: pantallas, selectores candidatos y flujos que difieren entre plataformas.
Versiones exploradas: Android `2.3.0` e iOS `2.3.0` (las de `apps.config.json`).

> ([Android](https://github.com/saucelabs/my-demo-app-android), [iOS](https://github.com/saucelabs/my-demo-app-ios))
> En Inspector, usa la pestaña _Search for element_ para comprobar cuántos elementos devuelve cada selector:
> en WDIO v10 `$()` falla si encuentra más de uno.

## Capabilities para Appium Inspector

Arranca Appium desde la carpeta del proyecto (`npx appium`) y, en Inspector, usa _Remote Host_ `127.0.0.1`,
_Remote Port_ `4723`, _Remote Path_ `/`. Sustituye `<RUTA_PROYECTO>` por la ruta absoluta del repositorio.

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
  "appium:platformVersion": "26.1",
  "appium:app": "<RUTA_PROYECTO>/apps/my-demo-app-ios-2.3.0-simulator.zip"
}
```
