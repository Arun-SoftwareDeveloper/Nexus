# Project NEXUS: Phase 18 Testing & Troubleshooting Guide

## 1. Automated Test Execution
Run the automated test suites using:
```bash
npm test
```

### Verified Test Cases (`tests/unit/marketing-automation.test.ts`):
1. `Template Renderer`: Correctly interpolates customer name and coupon codes.
2. `XSS Sanitization`: Escapes untrusted HTML tags (`<script>`, `&`, `"`) in template variables.
3. `Token Extraction`: Accurately extracts required template placeholders for admin form validation.
4. `Abandoned Cart Stages`: Validates timing, channels, and coupon allocations for stages 1 through 5.
5. `Purchase Halting`: Proves that pending reminders are terminated immediately when an order is completed.
6. `Consent Suppression`: Suppresses promotional messages when client consent is withdrawn.
7. `Quiet Hours Policy`: Enforces Indian Quiet Hours between 22:00 and 08:00 IST for non-transactional messages.
8. `Frequency Capping`: Enforces maximum 2 promotional messages per customer per day.
9. `Audience Segmentation`: Validates ALL (intersection) criteria for high-value patron filtering.
10. `Audience Rejection`: Verifies non-qualifying users are excluded from targeted cohorts.

---

## 2. Troubleshooting Common Issues

### Issue 1: Web Push Notifications Not Appearing in Browser
- **Cause:** User has not interacted with the permission prompt or browser notifications are blocked at the OS level.
- **Resolution:** Verify that `Notification.permission === 'granted'` in DevTools Console. The storefront provides a luxury non-intrusive banner (`PushPermissionPrompt.tsx`) that triggers `Notification.requestPermission()`.

### Issue 2: Campaign Marked as Suppressed in Delivery Logs
- **Cause:** The recipient is either within Indian Quiet Hours (22:00 - 08:00 IST), has opted out of promotional communications, or has already received 2 promotional messages today.
- **Resolution:** Check `/marketing/logs` for the exact suppression reason (e.g. `Quiet Hours` or `Daily promotional frequency cap reached`). To bypass during testing, send as `transactional` category.

### Issue 3: Simulated vs Live Outbound Messages
- **Cause:** Communication providers default to `isSandboxed: true` for safe local testing.
- **Resolution:** Toggle to Live Mode in `/marketing/providers` after adding verified vendor credentials (`RESEND_API_KEY`, Twilio SID/Auth, or Meta WhatsApp Phone ID) to `.env`.
