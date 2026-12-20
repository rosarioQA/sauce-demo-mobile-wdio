import { Given, When } from '@wdio/cucumber-framework';
import CatalogScreen from '../screens/CatalogScreen.ts';
import type { testData } from './testData.ts';

Given('the catalog is displayed', async () => {
  await CatalogScreen.waitForScreen();
});

When('I open the first product', async function (testData: testData) {
  testData.selectedProductName = await CatalogScreen.getFirstProductName();
  await CatalogScreen.openFirstProduct();
});
