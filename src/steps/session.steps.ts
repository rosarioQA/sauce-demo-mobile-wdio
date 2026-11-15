import { Then } from '@wdio/cucumber-framework';
import { expect } from '@wdio/globals';
import { AppState, currentAppId, currentPlatform } from '../utils/app.ts';

Then('the Appium session runs on the expected platform', () => {
  const platformName = String(driver.capabilities.platformName).toLowerCase();
  expect(driver.sessionId).toBeTruthy();
  expect(platformName).toBe(currentPlatform());
});

Then('My Demo App is in the foreground', async () => {
  const state = await driver.queryAppState(currentAppId());
  expect(state).toBe(AppState.RunningInForeground);
});
