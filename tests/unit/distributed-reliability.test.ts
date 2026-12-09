import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import mongoose from 'mongoose';
import {
  connectToDatabase,
  ProductModel,
  CartModel,
  OrderModel,
  IdempotencyKeyModel,
  OutboxEventModel,
} from '@nexus/db';
import {
  CheckoutService,
  OutboxDispatcherService,
  S3MediaService,
} from '@nexus/services';

describe('Distributed Reliability, Idempotency, Atomic Inventory & S3 Validation', () => {
  const testPrefix = `DIST_TEST_${Date.now()}`;
  let testProductId: mongoose.Types.ObjectId;
  const testSku = `${testPrefix}_SKU_1`;

  beforeAll(async () => {
    await connectToDatabase();
    const product = await ProductModel.create({
      title: `Distributed Test Blazer ${testPrefix}`,
      slug: `dist-test-blazer-${testPrefix}`,
      sku: testSku,
      description: 'Test product for concurrency and idempotency validation',
      brand: 'NEXUS',
      categoryId: new mongoose.Types.ObjectId(),
      status: 'active',
      totalInventory: 2,
      images: [{ url: 'https://example.com/blazer.jpg', alt: 'Blazer', isPrimary: true }],
      variants: [
        {
          sku: testSku,
          price: 499900,
          compareAtPrice: 599900,
          stock: 2,
          isAvailable: true,
          attributeCombination: { Size: 'M', Color: 'Navy' },
        },
      ],
    });
    testProductId = product._id as mongoose.Types.ObjectId;
  });

  afterAll(async () => {
    await ProductModel.deleteMany({ sku: testSku });
    await CartModel.deleteMany({ sessionId: { $regex: `^${testPrefix}` } });
    await OrderModel.deleteMany({ guestEmail: `${testPrefix}@example.com` });
    await IdempotencyKeyModel.deleteMany({ key: { $regex: `^${testPrefix}` } });
    await OutboxEventModel.deleteMany({ correlationId: { $regex: `^${testPrefix}` } });
  });

  it('1. Duplicate Checkout Prevention: identical Idempotency-Key creates only 1 order', async () => {
    const cart = await CartModel.create({
      sessionId: `${testPrefix}_cart_1`,
      items: [
        {
          productId: testProductId,
          variantId: 'v1',
          sku: testSku,
          title: `Distributed Test Blazer ${testPrefix}`,
          image: 'https://example.com/blazer.jpg',
          attributeCombination: { Size: 'M' },
          quantity: 1,
          price: 499900,
          subtotal: 499900,
        },
      ],
      subtotal: 499900,
      taxAmount: 59988,
      total: 499900,
    });

    const idempotencyKey = `${testPrefix}_idem_order_1`;
    const shippingAddress = {
      fullName: 'Arun Test',
      phone: '9876543210',
      addressLine1: '100 MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560001',
      country: 'India',
    };

    const first = await CheckoutService.initiateOrder({
      cartId: cart._id.toString(),
      shippingAddress,
      paymentMethod: 'cod',
      guestEmail: `${testPrefix}@example.com`,
      idempotencyKey,
    });

    const second = await CheckoutService.initiateOrder({
      cartId: cart._id.toString(),
      shippingAddress,
      paymentMethod: 'cod',
      guestEmail: `${testPrefix}@example.com`,
      idempotencyKey,
    });

    expect(second.orderNumber).toBe(first.orderNumber);
    const ordersCount = await OrderModel.countDocuments({ orderNumber: first.orderNumber });
    expect(ordersCount).toBe(1);

    // Outbox event should also be recorded
    const outbox = await OutboxEventModel.findOne({ aggregateId: first.orderNumber }).lean();
    expect(outbox).toBeTruthy();
    expect(outbox?.eventType).toBe('ORDER_CREATED');
  });

  it('2. Atomic Inventory Race Condition: 2 concurrent purchases for last 1 unit -> 1 succeeds, 1 fails', async () => {
    // Remaining stock after test 1 is 1 unit
    const cartA = await CartModel.create({
      sessionId: `${testPrefix}_cart_race_a`,
      items: [
        {
          productId: testProductId,
          variantId: 'v1',
          sku: testSku,
          title: `Distributed Test Blazer ${testPrefix}`,
          image: 'https://example.com/blazer.jpg',
          attributeCombination: { Size: 'M' },
          quantity: 1,
          price: 499900,
          subtotal: 499900,
        },
      ],
      subtotal: 499900,
      taxAmount: 0,
      total: 499900,
    });

    const cartB = await CartModel.create({
      sessionId: `${testPrefix}_cart_race_b`,
      items: [
        {
          productId: testProductId,
          variantId: 'v1',
          sku: testSku,
          title: `Distributed Test Blazer ${testPrefix}`,
          image: 'https://example.com/blazer.jpg',
          attributeCombination: { Size: 'M' },
          quantity: 1,
          price: 499900,
          subtotal: 499900,
        },
      ],
      subtotal: 499900,
      taxAmount: 0,
      total: 499900,
    });

    const addr = {
      fullName: 'Race Test',
      phone: '9876543210',
      addressLine1: '100 MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560001',
      country: 'India',
    };

    const results = await Promise.allSettled([
      CheckoutService.initiateOrder({
        cartId: cartA._id.toString(),
        shippingAddress: addr,
        paymentMethod: 'cod',
        guestEmail: `${testPrefix}@example.com`,
        idempotencyKey: `${testPrefix}_race_a`,
      }),
      CheckoutService.initiateOrder({
        cartId: cartB._id.toString(),
        shippingAddress: addr,
        paymentMethod: 'cod',
        guestEmail: `${testPrefix}@example.com`,
        idempotencyKey: `${testPrefix}_race_b`,
      }),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected');
    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);

    const refreshed: any = await ProductModel.findById(testProductId).lean();
    expect(refreshed.variants[0].stock).toBe(0);
  });

  it('3. Idempotent SQS/Outbox Consumer: duplicate eventId executes handler exactly once', async () => {
    const eventId = `${testPrefix}_evt_1`;
    let executions = 0;

    const first = await OutboxDispatcherService.consumeIdempotently(eventId, async () => {
      executions++;
    });
    const second = await OutboxDispatcherService.consumeIdempotently(eventId, async () => {
      executions++;
    });

    expect(first.processed).toBe(true);
    expect(first.deduplicated).toBe(false);
    expect(second.processed).toBe(false);
    expect(second.deduplicated).toBe(true);
    expect(executions).toBe(1);
  });

  it('4. Outbox Dead-Letter Queue Routing: moves failing event to DEAD_LETTER at maxAttempts', async () => {
    const evt = await OutboxEventModel.create({
      eventId: `${testPrefix}_dlq_evt`,
      eventType: 'ORDER_CREATED',
      aggregateType: 'Order',
      aggregateId: `${testPrefix}_ORD`,
      correlationId: `${testPrefix}_dlq`,
      payload: { test: true },
      status: 'PENDING',
      attempts: 4,
      maxAttempts: 5,
      nextAttemptAt: new Date(Date.now() - 1000),
    });

    const summary = await OutboxDispatcherService.processPendingBatch(async () => {
      throw new Error('Simulated downstream SQS timeout');
    });

    expect(summary.deadLettered).toBeGreaterThanOrEqual(1);
    const updated = await OutboxEventModel.findById(evt._id).lean();
    expect(updated?.status).toBe('DEAD_LETTER');
  });

  it('5. S3 Media Validation: enforces MIME allowlist & size limit', () => {
    expect(() =>
      S3MediaService.validateUpload({
        kind: 'product',
        mimeType: 'application/x-msdownload',
        sizeBytes: 1024,
        filename: 'malware.exe',
      })
    ).toThrow(/Unsupported content type/);

    expect(() =>
      S3MediaService.validateUpload({
        kind: 'product',
        mimeType: 'image/jpeg',
        sizeBytes: 15 * 1024 * 1024,
        filename: 'huge.jpg',
      })
    ).toThrow(/exceeds allowed limit/);

    const meta = S3MediaService.createPresignedUploadMetadata({
      kind: 'product',
      mimeType: 'image/webp',
      sizeBytes: 204800,
      filename: 'blazer.webp',
    });
    expect(meta.objectKey).toContain('nexus/product/');
    expect(meta.isPrivate).toBe(false);
  });
});
