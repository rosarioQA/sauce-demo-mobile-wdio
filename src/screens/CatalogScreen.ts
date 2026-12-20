/**
 * Catálogo de productos: la primera pantalla de la app en ambas plataformas.
 */
class CatalogScreen {
  /** Ancla de la pantalla: si se ve, el catálogo ha cargado. */
  private get anchor() {
    return $(driver.isAndroid ? '~Displays all products of catalog' : '~Catalog-screen');
  }

  private get productItems() {
    return $$(driver.isAndroid ? '~Product Image' : '~ProductItem');
  }

  private get productNames() {
    return $$(driver.isAndroid ? '~Product Title' : '~Product Name');
  }

  async waitForScreen(): Promise<void> {
    await this.anchor.waitForDisplayed();
  }

  async getFirstProductName(): Promise<string> {
    await this.waitForProducts();
    const first = firstOrFail(await this.productNames, 'nombre de producto');
    return first.getText();
  }

  async openFirstProduct(): Promise<void> {
    await this.waitForProducts();
    const first = firstOrFail(await this.productItems, 'producto');
    await first.click();
  }

  private async waitForProducts(): Promise<void> {
    await driver.waitUntil(async () => (await this.productItems.length) > 0, {
      timeoutMsg: 'El catálogo no muestra ningún producto',
    });
  }
}

function firstOrFail(elements: WebdriverIO.ElementArray, description: string): WebdriverIO.Element {
  const [first] = elements;
  if (!first) {
    throw new Error(`El catálogo no tiene ningún ${description}`);
  }
  return first;
}

export default new CatalogScreen();
