# Project NEXUS: Campaign Management Guide

## 1. Overview
The **Campaign Studio** (`/marketing/campaigns`) gives operators full control over omnichannel marketing campaigns with safety guardrails:
- Audience estimation before dispatch.
- Multi-channel orchestration (Push, Email, SMS, WhatsApp).
- Dynamic personalization variables.
- Real-time client preview.
- Large audience blast confirmation modal.
- Test message dispatching to administrator devices.

---

## 2. Campaign Lifecycle & State Machine

```mermaid
stateDiagram-v2
    [*] --> Draft: Create Campaign
    Draft --> Scheduled: Set Schedule Time
    Draft --> TestSent: Dispatch Test Notification
    TestSent --> Draft: Refine Content
    Draft --> Running: Immediate Broadcast (with confirmation)
    Scheduled --> Running: Auto-Trigger on Time
    Running --> Paused: Operator Pauses
    Paused --> Running: Operator Resumes
    Running --> Completed: All Targeted Recipients Processed
    Draft --> Cancelled: Operator Aborts
    Scheduled --> Cancelled: Operator Aborts
```

---

## 3. Creating a Campaign in Admin Console
1. Navigate to **Marketing > Campaign Studio > Create New Campaign**.
2. Enter the **Campaign Title** and choose the **Objective** (Cart Recovery, Seasonal Lookbook, VIP Invitation, Flash Sale).
3. Select your **Target Customer Segment**:
   - *All Consented Customers*
   - *VIP High-Spend Patrons*
   - *Active Cart Abandoners*
   - *Inactive Over 30 Days*
4. Toggle target channels (Push, Email, SMS, WhatsApp).
5. Customize content using variables:
   - `{{customer_name}}` -> Customer first/last name.
   - `{{coupon_code}}` -> Attached promotional discount code.
   - `{{product_name}}` -> Featured item.
6. Review the **Live Client Preview** on the right side of the screen.
7. Click **Broadcast to Clients** (confirmation modal appears) or **Save as Draft**.
