import { test, expect, type Page } from "@playwright/test";

// Links on the page carry the basePath (/p/salt-safari/locations/...), so
// match on "/locations/" anywhere and count the segments after it.
async function findLocationHref(page: Page, segmentCount: number) {
  const links = page.locator('a[href*="/locations/"]');
  const count = await links.count();
  for (let i = 0; i < count; i++) {
    const href = await links.nth(i).getAttribute("href");
    if (!href) continue;
    const clean = href.split("?")[0];
    const segments = clean.split("/locations/")[1]?.split("/") ?? [];
    if (segments.length === segmentCount && segments.every(Boolean)) {
      return clean;
    }
  }
  return null;
}

test.describe("Locations pages", () => {
  test("regions index loads and shows region cards", async ({ page }) => {
    await page.goto("locations");
    await expect(page).toHaveTitle(/location|region/i);
    // Should show at least one region link
    await expect(page.locator('a[href*="/locations/"]:visible').first()).toBeVisible();
  });

  test("region page loads via direct navigation", async ({ page }) => {
    await page.goto("locations");
    // Region links have exactly 1 segment (e.g., /locations/sydney)
    const regionHref = await findLocationHref(page, 1);
    expect(regionHref, "regions index should link to a region").toBeTruthy();

    const response = await page.goto(regionHref!);
    expect(response?.status()).toBeLessThan(500);
    await page.waitForLoadState("networkidle");
    await expect(page).not.toHaveTitle(/not found|404/i);
  });

  test("dive site page loads via direct navigation", async ({ page }) => {
    await page.goto("locations");
    let siteHref = await findLocationHref(page, 2);
    if (!siteHref) {
      // The index may only link regions; look on the first region page
      const regionHref = await findLocationHref(page, 1);
      expect(regionHref, "regions index should link to a region").toBeTruthy();
      await page.goto(regionHref!);
      await page.waitForLoadState("networkidle");
      siteHref = await findLocationHref(page, 2);
    }
    expect(siteHref, "should find a dive site link").toBeTruthy();

    const response = await page.goto(siteHref!);
    expect(response?.status()).toBeLessThan(500);
    await page.waitForLoadState("networkidle");
    await expect(page).not.toHaveTitle(/not found|404/i);

    // Check for runtime errors on the page
    const errorDialog = page.locator('dialog:has-text("Runtime Error")');
    const hasError = (await errorDialog.count()) > 0;
    expect(hasError).toBe(false);
  });
});
