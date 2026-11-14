import { chromium } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  const screenshotsDir = path.resolve(__dirname, '../docs/assets/screenshots');
  const videosDir = path.resolve(__dirname, '../docs/videos');

  fs.mkdirSync(screenshotsDir, { recursive: true });
  fs.mkdirSync(videosDir, { recursive: true });

  console.log('--- STARTING SCREENSHOT & VIDEO CAPTURE WORKFLOW ---');

  // 1. Customer Storefront Walkthrough & Screenshots
  console.log('Capturing Customer Storefront session...');
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  });
  const customerContext = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: videosDir,
      size: { width: 1280, height: 720 },
    },
  });

  const page = await customerContext.newPage();

  try {
    // A. Homepage
    console.log('Visiting Homepage...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotsDir, '01-homepage.png') });

    // B. Product Catalog
    console.log('Visiting Product Catalog...');
    await page.goto('http://localhost:3000/products', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotsDir, '02-product-catalog.png') });

    // Scroll to demonstrate infinite scrolling
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotsDir, '02b-product-catalog-scrolled.png') });

    // C. Product Details
    console.log('Visiting Product Details...');
    await page.goto('http://localhost:3000/products/double-breasted-wool-cashmere-blazer', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotsDir, '03-product-details.png') });

    // D. Cart Drawer / Bag
    console.log('Visiting Cart Bag...');
    await page.goto('http://localhost:3000/cart', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotsDir, '04-cart-bag.png') });

    // E. Checkout Flow
    console.log('Visiting Checkout...');
    await page.goto('http://localhost:3000/checkout', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotsDir, '05-checkout-flow.png') });

    // F. Order Tracking
    console.log('Visiting Order Tracking...');
    await page.goto('http://localhost:3000/orders/track', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotsDir, '07-order-tracking.png') });

    // G. Login & Registration
    console.log('Visiting Login Page...');
    await page.goto('http://localhost:3000/auth/login', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotsDir, '08-auth-login.png') });

    await page.goto('http://localhost:3000/auth/register', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(screenshotsDir, '08b-auth-register.png') });
  } catch (err) {
    console.error('Error during storefront capture:', err);
  } finally {
    await page.close();
    await customerContext.close();
  }

  // 2. Admin Console Walkthrough & Screenshots
  console.log('Capturing Admin Console session...');
  const adminContext = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: videosDir,
      size: { width: 1280, height: 720 },
    },
  });

  const adminPage = await adminContext.newPage();

  try {
    // A. Executive Dashboard
    console.log('Visiting Admin Dashboard...');
    await adminPage.goto('http://localhost:3001', { waitUntil: 'networkidle' });
    await adminPage.waitForTimeout(1000);
    await adminPage.screenshot({ path: path.join(screenshotsDir, '09-admin-dashboard.png') });

    // B. Catalog & Products
    console.log('Visiting Admin Products...');
    await adminPage.goto('http://localhost:3001/products', { waitUntil: 'networkidle' });
    await adminPage.waitForTimeout(1000);
    await adminPage.screenshot({ path: path.join(screenshotsDir, '10-admin-products.png') });

    // C. Add New Product
    console.log('Visiting Admin New Product...');
    await adminPage.goto('http://localhost:3001/products/new', { waitUntil: 'networkidle' });
    await adminPage.waitForTimeout(1000);
    await adminPage.screenshot({ path: path.join(screenshotsDir, '10b-admin-new-product.png') });

    // D. Orders Pipeline
    console.log('Visiting Admin Orders...');
    await adminPage.goto('http://localhost:3001/orders', { waitUntil: 'networkidle' });
    await adminPage.waitForTimeout(1000);
    await adminPage.screenshot({ path: path.join(screenshotsDir, '11-admin-orders.png') });

    // E. Inventory
    console.log('Visiting Admin Inventory...');
    await adminPage.goto('http://localhost:3001/inventory', { waitUntil: 'networkidle' });
    await adminPage.waitForTimeout(1000);
    await adminPage.screenshot({ path: path.join(screenshotsDir, '12-admin-inventory.png') });

    // F. Customers
    console.log('Visiting Admin Customers...');
    await adminPage.goto('http://localhost:3001/customers', { waitUntil: 'networkidle' });
    await adminPage.waitForTimeout(1000);
    await adminPage.screenshot({ path: path.join(screenshotsDir, '13-admin-customers.png') });

    // G. Coupons
    console.log('Visiting Admin Coupons...');
    await adminPage.goto('http://localhost:3001/coupons', { waitUntil: 'networkidle' });
    await adminPage.waitForTimeout(1000);
    await adminPage.screenshot({ path: path.join(screenshotsDir, '14-admin-coupons.png') });

    // H. Finance & GST
    console.log('Visiting Admin Finance...');
    await adminPage.goto('http://localhost:3001/finance', { waitUntil: 'networkidle' });
    await adminPage.waitForTimeout(1000);
    await adminPage.screenshot({ path: path.join(screenshotsDir, '15-admin-finance.png') });

    // I. Audit Trail
    console.log('Visiting Admin Audit...');
    await adminPage.goto('http://localhost:3001/audit', { waitUntil: 'networkidle' });
    await adminPage.waitForTimeout(1000);
    await adminPage.screenshot({ path: path.join(screenshotsDir, '16-admin-audit.png') });

    // J. Settings
    console.log('Visiting Admin Settings...');
    await adminPage.goto('http://localhost:3001/settings', { waitUntil: 'networkidle' });
    await adminPage.waitForTimeout(1000);
    await adminPage.screenshot({ path: path.join(screenshotsDir, '17-admin-settings.png') });
  } catch (err) {
    console.error('Error during admin capture:', err);
  } finally {
    await adminPage.close();
    await adminContext.close();
    await browser.close();
  }

  console.log('✓ Successfully captured all screenshots and recorded video sessions in docs/assets/screenshots and docs/videos');
}

main().catch(console.error);
