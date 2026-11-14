# Project NEXUS: Visual Automation Workflow Builder Guide

## 1. Overview
The **Visual Workflow Builder** (`/marketing/workflows/builder`) allows marketing operators to build, validate, and execute event-triggered customer journeys without writing code.

---

## 2. Supported Node Types

| Node Type | Purpose | Example Parameters |
|---|---|---|
| **Trigger Node** | Initiates workflow enrollment on client actions | `cart.abandoned`, `user.registered`, `order.placed`, `price.drop` |
| **Delay Node** | Imposes a waiting duration before the next evaluation | `5 minutes`, `30 minutes`, `24 hours`, `48 hours` |
| **Condition Node** | Evaluates boolean logic and creates True / False branches | `has_purchased`, `cart_value > 5000`, `is_vip_tier` |
| **Action Node** | Executes outbound message dispatch or promotional action | Send Soft Push, Send Voucher Email, Apply Coupon `ATELIER10` |
| **Exit Node** | Explicitly concludes the workflow instance | Outcome: `converted`, `expired`, `unsubscribed` |

---

## 3. Abandoned Cart 5-Stage Recovery Sequence

```mermaid
flowchart TD
    T["Trigger: Cart Inactivity (5m)"] --> D1["Delay: 5 Minutes Buffer"]
    D1 --> C1{"Has Client Purchased?"}
    C1 -- "Yes (True)" --> E1["Exit: Converted & Terminate"]
    C1 -- "No (False)" --> A1["Action: Send Soft Web Push"]
    A1 --> D2["Delay: 30 Minutes"]
    D2 --> C2{"Clicked or Purchased?"}
    C2 -- "Yes" --> E1
    C2 -- "No" --> A2["Action: Send 10% Voucher Email (ATELIER10)"]
    A2 --> D3["Delay: 24 Hours"]
    D3 --> C3{"Purchased?"}
    C3 -- "Yes" --> E1
    C3 -- "No" --> A3["Action: Editorial Styling & Fit Care"]
    A3 --> D4["Delay: 48 Hours"]
    D4 --> A4["Action: Final Urgency Notice"]
    A4 --> E2["Exit: Sequence Closed"]
```

---

## 4. Instant Purchase Cancellation
When an order is created through `/api/checkout/verify`, the order verification handler invokes `AbandonedCartService.onOrderCompleted()`, immediately flagging the cart as `isRecovered: true` and associating the `recoveredOrderId`. Any future pending delay steps evaluate `isRecovered == true` and terminate gracefully without dispatching further messages.
