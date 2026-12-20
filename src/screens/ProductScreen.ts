/**
 * Detalle de un producto, al que se llega pulsando un producto del catálogo.
 */
import { apps } from '../../config/apps.ts';

const ANDROID_ID = `${apps.android.appId}:id/`;

class ProductScreen {
  /** Ancla de la pantalla. En Android, el botón «Add To Cart» solo existe en el detalle. */
  private get anchor() {
    return $(driver.isAndroid ? '~Tap to add product to cart' : '~ProductDetails-screen');
  }

  private productTitle(name: string) {
    const quoted = JSON.stringify(name);
    if (driver.isAndroid) {
      return $(`android=new UiSelector().resourceId("${ANDROID_ID}productTV").text(${quoted})`);
    }
    return $('~ProductDetails-screen').$(
      `-ios predicate string:type == "XCUIElementTypeStaticText" AND label == ${quoted}`,
    );
  }

  async waitForScreen(): Promise<void> {
    await this.anchor.waitForDisplayed();
  }

  async waitForProductTitle(name: string): Promise<void> {
    await this.productTitle(name).waitForDisplayed({
      timeoutMsg: `El detalle no muestra el producto "${name}"`,
    });
  }
}

export default new ProductScreen();
