import { chromium } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  const screenshotsDir = path.resolve(__dirname, '../docs/assets/screenshots');
  const videosDir = path.resolve(__dirname, '../docs/videos');

  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  });

  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

  console.log('Capturing remaining storefront screens...');

  // 1. PDP
  await page.goto('http://localhost:3000/products/double-breasted-wool-cashmere-blazer', { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, '03-product-details.png') });

  // 2. Cart Bag
  await page.goto('http://localhost:3000/cart', { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, '04-cart-bag.png') });

  // 3. Checkout
  await page.goto('http://localhost:3000/checkout', { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, '05-checkout-flow.png') });

  // 4. Payment Result / Success
  await page.goto('http://localhost:3000/checkout/success?orderNumber=NX-2026-0089', { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, '06-payment-success.png') });

  // 5. Order Tracking
  await page.goto('http://localhost:3000/orders/track', { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, '07-order-tracking.png') });

  // 6. Login & Register
  await page.goto('http://localhost:3000/auth/login', { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, '08-auth-login.png') });

  await page.goto('http://localhost:3000/auth/register', { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, '08b-auth-register.png') });

  // 7. Customer Orders
  await page.goto('http://localhost:3000/account/orders', { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, '08c-account-orders.png') });

  await browser.close();

  // Rename recorded videos to clean user-friendly names
  const videoFiles = fs.readdirSync(videosDir).filter(f => f.endsWith('.webm'));
  if (videoFiles.length >= 2) {
    fs.copyFileSync(path.join(videosDir, videoFiles[0]), path.join(videosDir, 'customer-walkthrough.webm'));
    fs.copyFileSync(path.join(videosDir, videoFiles[1]), path.join(videosDir, 'admin-walkthrough.webm'));
    console.log('✓ Cloned clean video names customer-walkthrough.webm & admin-walkthrough.webm');
  }

  console.log('✓ All storefront screenshots successfully captured!');
}

main().catch(console.error);
