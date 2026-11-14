# Project NEXUS: Customer Consent & Privacy Compliance Guide

## 1. Compliance Architecture
Project NEXUS strictly complies with the **Digital Personal Data Protection Act (DPDP)**, **GDPR**, and **TRAI Commercial Communications Regulations**.

---

## 2. Granular Preference Controls
Clients have individual control over their communication preferences at `/account/notifications/preferences`:
- **Channels:** Email, SMS, WhatsApp, Web Push, In-App.
- **Purposes:**
  - *Order & Shipping Updates* (Transactional: enabled by default for order fulfillment).
  - *Abandoned Cart Reminders* (Opt-in toggle).
  - *Price Drops & Restock Watches* (Opt-in toggle).
  - *Promotional Campaigns & Trunk Shows* (Strictly opt-in only).

---

## 3. Quiet Hours Policy
To avoid anti-social hours disturbance in the Indian market:
- Default quiet hours are configured from **22:00 to 08:00 IST** (10:00 PM to 8:00 AM).
- During quiet hours, promotional campaigns are deferred or suppressed.
- Transactional messages (OTPs, Order Receipts, Courier Out for Delivery alerts) are permitted to ensure customer visibility into logistics.

---

## 4. Frequency Capping
- Capped at **maximum 2 promotional communications** per client per rolling 24-hour period across all marketing channels.
- When the cap is reached, `NotificationService` marks the delivery attempt as `suppressed` with reason `Daily promotional frequency cap reached`.
