# Project NEXUS: Enterprise Customer Engagement, Marketing Automation & Omnichannel Campaign Architecture
**Document Reference:** `NEXUS-ARCH-PHASE18-ENGAGEMENT`  
**Version:** 1.0.0 — Production Grade  
**Author:** Senior Full-Stack Architecture & Engineering Team  
**Review Status:** Approved by Principal Architect, Backend Lead, Security Lead, DevOps Lead, QA Lead & Product Manager  

---

## 1. Executive Summary & Architecture Discussion

This document details the technical specification, system design, event flows, and database architecture for the **Enterprise Customer Engagement, Marketing Automation, and Omnichannel Campaign Management Platform** of Project NEXUS.

### Multi-Disciplinary Engineering Design Review

#### 1. Principal Software Architect – Architecture & Scalability
* **Design Position:** We must avoid monolithic coupling between event generation (e.g. checkout, cart updates) and message dispatching. The notification platform must be built on an **Adapter Pattern** with uniform channel interfaces (`NotificationChannelProvider`), managed by a central **Notification Dispatcher**.
* **Scalability:** Event ingest must be asynchronous. While transactional notifications (OTP, Order Confirmation) require priority processing, promotional campaigns targeting tens of thousands of users must run in sharded batches with rate limiting, avoiding database locks and provider throttling.
* **Agreed Solution:** Unified `NotificationDispatcher` orchestrating channel adapters (Push, Email, SMS, WhatsApp, In-App). Background scheduling leveraging BullMQ and Redis with fallback in-memory execution for resilience.

#### 2. Senior Backend & Database Architect – Events, APIs, Queues & Schemas
* **Design Position:** We need 12 specialized collections in MongoDB to capture user consent, message history, workflow states, and analytics. Storing all notification attempts in a single flat log will degrade performance over time.
* **Agreed Solution:**
  1. `Notification`: In-app user notifications (polled/real-time).
  2. `PushSubscription`: Web Push subscriptions (VAPID-secured).
  3. `NotificationPreference`: Granular channel & purpose consent.
  4. `Campaign`: Manual and scheduled campaign definitions.
  5. `CampaignTemplate`: Reusable templates with Mustache-style variable validation.
  6. `CampaignDelivery`: Individual message delivery telemetry (sent, delivered, opened, clicked, converted).
  7. `AutomationWorkflow`: Visual DAG (Directed Acyclic Graph) workflow definitions.
  8. `WorkflowExecution`: Per-customer workflow execution state machine.
  9. `CustomerSegment`: Dynamic MongoDB aggregation query criteria.
  10. `AbandonedCart`: Cart lifecycle tracking with recovery sequence checkpoints.
  11. `CommunicationProvider`: Channel credentials and sandbox status.
  12. `ConsentRecord`: Immutable compliance audit trail.

#### 3. Frontend Lead & UI/UX Designer – Customer & Admin Workstations
* **Design Position:**
  - **Storefront:** Push permission requests must never appear as an aggressive immediate browser prompt. We implement a **Soft-Prompt UX** ("Receive order updates and bespoke invitations?") that triggers the browser's native `Notification.requestPermission()` only upon user interaction.
  - **Admin:** The Campaign & Automation console must provide visual workflow building, audience size estimation before blast, test message triggers, and interactive delivery analytics without confusing jargon.

#### 4. Security & Compliance Engineer – Privacy, Consent & DLT
* **Design Position:** Promotional messages without explicit consent violate DPDP / GDPR and TRAI DLT regulations in India.
* **Security Controls:**
  - **Strict Separation:** Transactional messages (Order Placed, OTP) bypass marketing consent filters; Promotional campaigns are strictly filtered by `NotificationPreference.promotional == true`.
  - **Quiet Hours:** Default 22:00 to 08:00 IST quiet hours for promotional SMS/WhatsApp/Push unless overridden with high-priority transactional flags.
  - **Frequency Capping:** Maximum 2 promotional messages per user per 24 hours.
  - **Secret Isolation:** Provider API keys (Resend, Twilio, Meta WhatsApp) stored in encrypted server environment variables, never sent to client browsers.

#### 5. DevOps Lead – Workers, Resiliency & Sandbox Mode
* **Design Position:** Demo environments must NEVER accidentally trigger real SMS or WhatsApp messages to seeded accounts (`customer@demo.com`).
* **Agreed Solution:** Provider adapters feature an automatic **Sandbox / Simulation Mode** with explicit UI indicators (`[SIMULATED - SANDBOX]`), logging delivery details to the database without making billed external API calls. Real provider credentials can be plugged in via Admin Settings seamlessly.

#### 6. QA Lead – Testability & Acceptance
* **Design Position:** Cart recovery timing (5m, 30m, 24h, 48h, 72h) must be deterministically testable via automated unit tests without waiting hours in wall-clock time. We introduce virtual clock time offsets and simulated events.

---

## 2. System Architecture & Component Diagram

```mermaid
flowchart TD
    subgraph ClientLayer["Client Applications"]
        SF["Storefront (Next.js 15)"]
        SW["Service Worker (sw.js)"]
        AC["Admin Command Console"]
    end

    subgraph API["API Gateway & Route Handlers"]
        N_API["/api/notifications"]
        P_API["/api/notifications/push/*"]
        M_API["/api/admin/marketing/*"]
        C_API["/api/cart & /api/checkout"]
    end

    subgraph CoreServices["Domain Services Layer"]
        ND["NotificationDispatcher"]
        AE["AutomationEngine"]
        CS["CampaignService"]
        ACS["AbandonedCartService"]
        SE["SegmentationEngine"]
        TR["TemplateRenderer"]
    end

    subgraph ChannelAdapters["Channel Provider Adapters"]
        WP["WebPushAdapter (VAPID)"]
        EA["EmailAdapter (Resend/SMTP)"]
        SA["SmsAdapter (DLT Compliant)"]
        WA["WhatsAppAdapter (Meta Business)"]
        IA["InAppNotificationAdapter"]
    end

    subgraph StorageLayer["Data & State Infrastructure"]
        MDB[("MongoDB 7.0 (Collections)")]
        REDIS[("Redis 7.2 (Distributed Locks & Cache)")]
        BULL[("BullMQ Queue & Workers")]
    end

    SF --> N_API
    SF --> P_API
    SW <--> WP
    AC --> M_API
    C_API --> ACS

    N_API & P_API & M_API --> ND & AE & CS
    ACS --> AE

    ND --> WP & EA & SA & WA & IA
    AE --> ND
    CS --> SE & TR & ND

    ND & AE & CS --> StorageLayer
```

---

## 3. Abandoned Cart Recovery Workflow

The abandoned cart recovery engine tracks carts from inception to checkout completion. If checkout does not occur within 5 minutes of cart inactivity, the state machine initiates multi-stage recovery.

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer (Storefront)
    participant CartAPI as Cart & Checkout API
    participant CartSvc as AbandonedCartService
    participant Engine as AutomationEngine
    participant Dispatcher as NotificationDispatcher
    participant Provider as Channel Provider (Push/Email)

    Customer->>CartAPI: Adds items to shopping bag
    CartAPI->>CartSvc: Touch cart timestamp (active)
    Note over CartSvc: Customer exits or becomes idle for 5 minutes
    CartSvc->>Engine: Trigger CART_ABANDONED Event
    Engine->>CartSvc: Check Order Status (Has customer purchased?)
    alt Order Placed within 5 min
        CartSvc-->>Engine: Order #NX-XXXX exists -> STOP workflow
    else Cart Still Abandoned
        Engine->>Engine: Check Customer Consent & Quiet Hours
        alt Push Permitted & Subscribed
            Engine->>Dispatcher: Dispatch Stage 1: Push Reminder (5 min)
            Dispatcher->>Provider: Send Web Push Notification
            Provider-->>Customer: "Your items are waiting in your bag!"
        else Push Unavailable / Denied
            Engine->>Dispatcher: Fallback to Email (if consented)
            Dispatcher->>Provider: Send Personalized Cart Email
        end
    end

    Note over Engine: Wait 30 minutes -> Check if purchased
    alt Still Abandoned at 30 min
        Engine->>Dispatcher: Dispatch Stage 2: Second Reminder
    end

    Note over Engine: Wait 24 hours -> Check if purchased
    alt Still Abandoned at 24 hours
        Engine->>Dispatcher: Dispatch Stage 3: Product Info & Care
    end

    Note over Engine: Wait 48 hours -> Check if purchased
    alt Still Abandoned at 48 hours
        Engine->>Dispatcher: Dispatch Stage 4: Special 10% Recovery Coupon
    end

    Note over Engine: Wait 72 hours -> Check if purchased
    alt Still Abandoned at 72 hours
        Engine->>Dispatcher: Dispatch Stage 5: Final Notice -> Mark Workflow Closed
    end
```

---

## 4. Multi-Channel Notification Dispatch Pipeline

```mermaid
flowchart TD
    REQ["Incoming Notification Request"] --> AUTH["Validate Recipient & Authenticate"]
    AUTH --> CONSENT{"Check Consent Records"}
    CONSENT -- "Denied / Unsubscribed" --> ABORT["Abort: Consent Withdrawn"]
    CONSENT -- "Consented / Transactional" --> QUIET{"Check Quiet Hours (22:00 - 08:00)"}
    
    QUIET -- "In Quiet Hours (Promotional)" --> DEFER["Schedule for Morning Window (08:30)"]
    QUIET -- "Allowed or Transactional" --> FREQ{"Check Frequency Cap (Max 2/day)"}

    FREQ -- "Capped" --> SUPPRESS["Suppress: Frequency Limit Reached"]
    FREQ -- "Within Limits" --> RENDER["TemplateRenderer: Substitute {{variables}}"]

    RENDER --> CHANNEL{"Target Channel"}
    CHANNEL -- "Push" --> PUSH_P["WebPush Provider (VAPID)"]
    CHANNEL -- "Email" --> EMAIL_P["Email Provider (Resend/SMTP)"]
    CHANNEL -- "SMS" --> SMS_P["SMS Provider (DLT Telemarketer)"]
    CHANNEL -- "WhatsApp" --> WA_P["WhatsApp Provider (Meta Cloud API)"]
    CHANNEL -- "In-App" --> INAPP_P["In-App Notification Model"]

    PUSH_P & EMAIL_P & SMS_P & WA_P & INAPP_P --> TELEMETRY["Log CampaignDelivery Telemetry (Sent/Failed)"]
```

---

## 5. Visual Marketing Automation Node Execution Engine

Workflows are modeled as directed graphs consisting of 5 node types:
1. **Trigger Nodes:** Events that initiate execution (`cart.abandoned`, `user.registered`, `order.placed`, `price.drop`).
2. **Delay Nodes:** Time intervals (`5m`, `30m`, `24h`, `custom`).
3. **Condition Nodes:** Boolean branching (`has_purchased`, `cart_value > 5000`, `is_vip`, `clicked_previous`).
4. **Channel / Action Nodes:** Executable dispatches (`send_push`, `send_email`, `send_sms`, `apply_coupon`).
5. **Exit Nodes:** Terminate workflow cleanly with recorded outcome (`converted`, `expired`, `unsubscribed`).

```mermaid
stateDiagram-v2
    [*] --> Triggered: Event Arrives (e.g. cart.abandoned)
    Triggered --> Waiting_5m: Enter Delay Node (5 min)
    Waiting_5m --> CheckPurchase: Evaluates Condition
    CheckPurchase --> Exit_Purchased: Purchased == true
    CheckPurchase --> SendPush: Purchased == false
    SendPush --> Waiting_30m: Enter Delay Node (30 min)
    Waiting_30m --> CheckEngagement: Clicked / Visited?
    CheckEngagement --> SendDiscountEmail: Not visited -> Send 10% Coupon
    CheckEngagement --> Exit_Engaged: Converted through push
    SendDiscountEmail --> Waiting_48h: Delay
    Waiting_48h --> FinalCheck: Final Purchase Check
    FinalCheck --> Exit_Expired: Not Purchased
    FinalCheck --> Exit_Purchased: Purchased
```

---

## 6. Database Collections & Indexing Strategy

1. **`notifications`**: User in-app notifications.
   - Indices: `{ userId: 1, isRead: 1, createdAt: -1 }`, `{ category: 1, createdAt: -1 }`.
2. **`push_subscriptions`**: Client browser Web Push endpoints.
   - Indices: `{ endpoint: 1 }` (unique), `{ userId: 1, active: 1 }`.
3. **`notification_preferences`**: Granular customer consent.
   - Indices: `{ userId: 1 }` (unique), `{ email: 1 }`.
4. **`campaigns`**: Manual & scheduled campaign configurations.
   - Indices: `{ status: 1, scheduledAt: 1 }`, `{ createdAt: -1 }`.
5. **`campaign_deliveries`**: Individual message recipient delivery telemetry.
   - Indices: `{ campaignId: 1, status: 1 }`, `{ userId: 1, sentAt: -1 }`, `{ idempotencyKey: 1 }` (unique).
6. **`automation_workflows`**: Node-based automation workflows.
   - Indices: `{ triggerType: 1, status: 1 }`, `{ updatedAt: -1 }`.
7. **`workflow_executions`**: Live customer workflow instance runs.
   - Indices: `{ workflowId: 1, userId: 1, status: 1 }`, `{ nextStepDueAt: 1 }`.
8. **`customer_segments`**: Segmentation definitions.
   - Indices: `{ name: 1 }`, `{ isDynamic: 1 }`.
9. **`abandoned_carts`**: Abandoned cart tracking state.
   - Indices: `{ cartId: 1 }` (unique), `{ userId: 1, isRecovered: 1 }`, `{ abandonedAt: -1 }`.
10. **`communication_providers`**: Channel integration configurations.
    - Indices: `{ channel: 1 }` (unique).
11. **`consent_records`**: Compliance audit records for DPDP/GDPR.
    - Indices: `{ userId: 1, channel: 1, timestamp: -1 }`.

---

## 7. Security, Privacy & DLT Compliance Controls

1. **Dual-Tier Consent Management:**
   - **Transactional Notifications:** High-urgency receipts, OTPs, and password resets bypass marketing preferences under legitimate interest.
   - **Promotional Notifications:** Strictly require positive opt-in (`promotional: true`). Unsubscribe links embedded in all emails and push payload actions.
2. **Quiet Hours Enforcement:**
   - Indian standard quiet hours between 10:00 PM and 8:00 AM IST. All marketing messages deferred to 8:30 AM queue.
3. **Indian SMS DLT (Distributed Ledger Technology) Compliance:**
   - Pre-registered Header ID (e.g., `NEXUSI`) and Approved Template IDs mapped to every SMS outbound payload. Variable character lengths clamped.
4. **Data Minimization:**
   - Campaign delivery logs store only reference IDs (`userId`, `orderId`) rather than duplicating sensitive PII.
