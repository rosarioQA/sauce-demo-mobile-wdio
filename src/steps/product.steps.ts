import { Then } from '@wdio/cucumber-framework';
import ProductScreen from '../screens/ProductScreen.ts';
import type { testData } from './testData.ts';

Then('the product details screen is displayed', async () => {
  await ProductScreen.waitForScreen();
});

Then('the product details show the name seen in the catalog', async function (testData: testData) {
  const name = testData.selectedProductName;
  if (!name) {
    throw new Error('Ningún step anterior ha guardado el nombre del producto abierto');
  }
  await ProductScreen.waitForProductTitle(name);
});
