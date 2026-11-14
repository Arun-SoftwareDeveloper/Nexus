# Project NEXUS: Communication Provider Configuration Guide

## 1. Multi-Provider Architecture
Project NEXUS decouples business notification logic from delivery vendors via pluggable adapters. Operators can configure credentials and toggle between **Simulation / Sandbox Mode** and **Live Production Mode** at `/marketing/providers`.

---

## 2. Channel Configurations

### 1. Web Push (VAPID)
- **Protocol:** Web Push API with RFC 8291 payload encryption.
- **Keys:** VAPID Public Key and Private Key.
- **Storefront Registration:** Handled automatically by `/sw.js`.

### 2. Email Gateway
- **Primary Provider:** Resend or Amazon SES.
- **Required Env Variables:**
  ```env
  RESEND_API_KEY=re_your_api_key_here
  EMAIL_FROM=orders@nexus-store.com
  ```
- **Fallback:** Standard SMTP transport with TLS.

### 3. Indian DLT Enterprise SMS
- **Regulation:** Telecom Regulatory Authority of India (TRAI) Distributed Ledger Technology.
- **Sender ID:** `NEXUSI` (6-character registered alphanumeric header).
- **Principal Entity ID (PEID):** 110148291000.
- **Content Template Registration:** Pre-registered SMS body templates mapped to approved Template IDs.

### 4. Meta WhatsApp Business API
- **Protocol:** Meta Cloud API (Graph API v19.0).
- **Approved Templates:** `nexus_curated_reminder_v1`, `nexus_order_tracking_v1`.
- **Sender Phone Number ID:** Configured in WhatsApp Business Manager.

---

## 3. Demo Safety Sandbox Protocol
- In development and demo environments, all providers default to `isSandboxed: true`.
- Outbound notifications are routed through the simulated adapter, recording authentic `CampaignDelivery` records in MongoDB with latency logs, while preventing accidental external SMS/WhatsApp billing.
