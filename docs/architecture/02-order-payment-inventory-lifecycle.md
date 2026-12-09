# 02 — Order, Payment & Inventory Lifecycle (Distributed Reliability)

## 1. Idempotent Checkout & Atomic Inventory Sequence

```mermaid
sequenceDiagram
  autonumber
  participant C as Customer
  participant API as POST /api/checkout
  participant DB as MongoDB Atlas
  participant RZP as Razorpay
  participant OUT as Outbox / SQS

  C->>API: POST /api/checkout (Idempotency-Key: uuid)
  API->>DB: Insert/Check idempotency_keys (key + userId)
  alt Key already completed
    DB-->>API: Existing order snapshot
    API-->>C: 200 OK (same orderNumber, no duplicate!)
  else New request
    API->>DB: Atomic conditional decrement (variants.stock >= qty)
    alt Insufficient stock
      DB-->>API: matchedCount = 0
      API-->>C: 409 Conflict (Out of Stock)
    else Stock reserved
      API->>DB: Create Order + Write outbox_events (ORDER_CREATED)
      API->>RZP: Create Razorpay Order (amount in paise)
      API->>DB: Mark idempotency_keys = COMPLETED
      API-->>C: 200 OK (orderNumber + razorpayOrderId)
      OUT-->>OUT: Async worker dispatches Email, Invoice & Analytics
    end
  end
```

## 2. Duplicate Webhook Prevention (Razorpay)
1. Verify HMAC-SHA256 signature using `crypto.timingSafeEqual`.
2. Extract `x-razorpay-event-id` (or `${event}:${paymentId}`).
3. Insert into `idempotency_keys` with unique index `{ scope: 'razorpay_webhook', key: eventId }`.
4. If MongoDB throws duplicate key error `E11000`, immediately return `200 OK { deduplicated: true }` without mutating order state or re-sending emails.

## 3. Cancellation & Return State Transitions
- **Cancellation:** `pending | confirmed -> cancelled` -> atomically increment `variants.$.stock` back (`$inc`) + enqueue refund event if `paymentStatus === 'paid'`.
- **Return & Refund:** `delivered -> return_requested -> approved -> inspected -> refunded` -> guarded state machine prevents double refunds.

## 4. Mentor Comparison: Idempotency vs Deduplication
- **Idempotency:** Client supplies an `Idempotency-Key` so retrying the same operation (e.g., double-clicking *Place Order* on flaky mobile 4G) produces the **exact same response** without repeating side effects.
- **Deduplication:** Server/consumer tracks processed message/event IDs (e.g., SQS `MessageId` or Razorpay `eventId`) to ignore duplicate deliveries from at-least-once messaging systems.
