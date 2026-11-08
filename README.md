# sauce-demo-mobile-wdio

Automatización de pruebas móviles de [My Demo App](https://github.com/saucelabs/my-demo-app-android) de Sauce Labs
en **Android e iOS** con **Appium 3 + WebdriverIO 10 + TypeScript + Cucumber**.

Es un proyecto de aprendizaje construido desde cero. El proyecto Java
[appium-mobile-framework](https://github.com/rosarioQA/appium-mobile-framework) se usa como referencia de
lecciones aprendidas.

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

`TAGS="@local or @wip" npm run test:android`; la exclusión de plataforma se añade siempre.

## Estado

- [x] Fase 1 · Base del proyecto: diseño y configuración
- [ ] Fase 2 · Primer test en Android e iOS
- [ ] Fase 3 · Reportes y evidencias
- [ ] Fase 4 · Cobertura funcional y capa propia
- [ ] Fase 5 · IA como herramienta de desarrollo con MCP
- [ ] Fase 6 · Ejecución en Sauce Labs
- [ ] Fase 7 · CI con GitHub Actions
