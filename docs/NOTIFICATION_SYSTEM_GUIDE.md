# Project NEXUS: Omnichannel Notification System Guide

## 1. System Overview
The Project NEXUS Notification Platform is a centralized, multi-channel dispatch architecture that supports:
- **Browser Web Push Notifications:** VAPID key-authenticated Service Worker push alerts.
- **Transactional & Promotional Email:** High-deliverability SMTP / Resend / Amazon SES integration.
- **Enterprise Indian DLT SMS:** TRAI DLT Header (`NEXUSI`) compliant transactional SMS.
- **Meta WhatsApp Business:** Interactive templates with rich call-to-action buttons.
- **In-App Customer Center:** Real-time badge counter, category filters, and mark-as-read history.

---

## 2. Notification Dispatch Flow

```mermaid
sequenceDiagram
    autonumber
    actor Trigger as Event / Admin Trigger
    participant Dispatcher as NotificationDispatcher
    participant Consent as Consent & Preference Engine
    participant Renderer as TemplateRenderer
    participant Provider as Channel Adapter
    actor Customer as Client / Browser

    Trigger->>Dispatcher: dispatch(payload)
    Dispatcher->>Consent: Check client channel toggles & quiet hours
    alt Consent Denied or Quiet Hours active (Promotional)
        Consent-->>Dispatcher: Suppress message
        Dispatcher-->>Trigger: Status: Suppressed
    else Consented / Transactional
        Dispatcher->>Renderer: Interpolate {{customer_name}}, {{coupon_code}}
        Renderer-->>Dispatcher: Rendered HTML / Plaintext
        Dispatcher->>Provider: Send payload (Push / Email / SMS / WhatsApp)
        Provider-->>Customer: Deliver to device / inbox
        Provider-->>Dispatcher: Provider Receipt + Idempotency Key
        Dispatcher->>Dispatcher: Log to CampaignDelivery collection
    end
```

---

## 3. Web Push Architecture & Service Worker
The storefront registers `/sw.js` upon user interaction via `PushPermissionPrompt.tsx`:
- **VAPID Public Key:** Provided dynamically via `/api/notifications/push/public-key`.
- **Subscription Storage:** Push subscriptions are stored in the `push_subscriptions` collection with `p256dh` and `auth` keys.
- **Click Handling:** Clicks on notifications open the specified `deepLink` (e.g. `/cart` or `/orders/track`) using `clients.openWindow()`.
- **Soft Prompt UX:** Notifications are never requested abruptly on first visit. A luxury banner explains the benefits before invoking the native browser permission dialog.

---

## 4. Quiet Hours & Frequency Capping
1. **Indian Quiet Hours:**
   - Active daily from **22:00 to 08:00 IST**.
   - Applies to all non-transactional marketing messages.
   - Transactional messages (OTP, Order Placed, Payment Receipts) bypass quiet hours.
2. **Frequency Capping:**
   - Maximum 2 promotional messages per customer within any rolling 24-hour window.
