import { expect, test } from "@playwright/test";
import { installVrtMocks } from "./fixtures/apiMock";
import { VRT_SCENARIOS } from "./scenarios";

for (const scenario of VRT_SCENARIOS) {
  test(scenario.id, async ({ page }) => {
    await installVrtMocks(page, { auth: scenario.auth });
    await page.goto(scenario.path);
    await scenario.waitForReady(page);
    await expect(page).toHaveScreenshot(`${scenario.id}.png`, {
      fullPage: scenario.fullPage ?? true,
    });
  });
}
