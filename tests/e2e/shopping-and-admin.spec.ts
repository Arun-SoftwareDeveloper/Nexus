import { test, expect } from '@playwright/test';

test.describe('E-Commerce Core Customer Journey', () => {
  test('Customer browses catalog, adds variant to bag, applies coupon and proceeds to checkout', async ({
    page,
  }) => {
    // 1. Visit Storefront Homepage
    await page.goto('http://localhost:3000');
    await expect(page).toHaveTitle(/NEXUS/);

    // 2. Filter by Category
    await page.getByRole('button', { name: "Men" }).click();
    await expect(page.locator('#catalog')).toContainText("Men's Tailoring");

    // 3. Add Blazer to Bag
    const addToBagBtn = page.getByRole('button', { name: /Add to Bag/i }).first();
    await addToBagBtn.click();

    // 4. Cart Drawer Should Open
    const cartDrawer = page.locator('text=Your Shopping Bag');
    await expect(cartDrawer).toBeVisible();

    // 5. Verify Coupon Discount Applied
    await expect(page.locator('text=SAVE10 Applied')).toBeVisible();
    await expect(page.locator('text=- ₹850')).toBeVisible();

    // 6. Verify Free Delivery Applied on ₹8,499 Order
    await expect(page.locator('text=FREE')).toBeVisible();

    // 7. Verify Grand Total
    await expect(page.locator('text=₹7,649')).toBeVisible();
  });
});

test.describe('Enterprise Admin Operations Journey', () => {
  test('Admin reviews telemetry, filters packed orders and assigns courier AWB', async ({ page }) => {
    // 1. Visit Admin Console
    await page.goto('http://localhost:3001');
    await expect(page).toHaveTitle(/NEXUS — Enterprise Operations Console/);

    // 2. Verify Production Cluster Telemetry
    await expect(page.locator('text=● Cluster Healthy')).toBeVisible();
    await expect(page.locator('text=MFA Active')).toBeVisible();

    // 3. Filter Fulfillment Queue by Packed Orders
    await page.getByRole('button', { name: 'Packed' }).click();
    await expect(page.locator('table')).toContainText('PACKED');

    // 4. Assign AWB to Packed Order
    page.on('dialog', async (dialog) => {
      expect(dialog.message()).toContain('AWB Generated via Shiprocket');
      await dialog.accept();
    });

    const assignAwbBtn = page.getByRole('button', { name: 'Assign AWB' }).first();
    await assignAwbBtn.click();
  });
});
