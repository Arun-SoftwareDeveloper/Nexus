# Project NEXUS: Demo Campaign & Test Environment Guide

## 1. Demo Credentials
The Phase 18 marketing engine works out of the box with the standard seeded accounts:

| Role | Email | Password | Access Scope |
|---|---|---|---|
| **Customer** | `customer@demo.com` | `Customer@1234` | Storefront, Notification Center, Preference Toggles, Bag |
| **Admin** | `admin@demo.com` | `Admin@1234` | Campaign Studio, Workflow Viewer, Customer Segments |
| **Super Admin** | `superadmin@demo.com` | `SuperAdmin@1234` | Full Command: Provider Config, Test Blasts, DAG Builder, All Analytics |

---

## 2. Testing Instructions

### Step 1: Client Notification Experience
1. Open `http://localhost:3000` in your browser.
2. Notice the **Notification Bell** icon in the header showing the unread count badge.
3. Click the bell or navigate to `http://localhost:3000/account/notifications`.
4. Filter between *Order Updates*, *Shopping Bag*, and *Privileges*.
5. Click **Mark all read** or navigate to **Preferences** (`/account/notifications/preferences`) to toggle channel permissions and Indian Quiet Hours.

### Step 2: Automated Cart Recovery Trigger
1. Add any blazer or knitwear piece to your bag on `http://localhost:3000`.
2. Navigate to `http://localhost:3001/marketing/abandoned-carts` in the Admin Console.
3. Observe the cart listed under **Tracked Inactive Bags**.
4. Click **Next Stage** to simulate a stage 1 (5m) or stage 2 (30m) recovery push dispatch.
5. Complete checkout with Razorpay on the storefront, and observe the cart immediately transitioning to **✓ Order Completed** status with pending reminders stopped.

### Step 3: Omnichannel Campaign Studio
1. Navigate to `http://localhost:3001/marketing/campaigns`.
2. Inspect the campaigns list showing delivery rates and recovered revenue.
3. Click **Create New Campaign**, choose an objective, select target segment (e.g. VIP Patrons), and observe the **Live Client Preview**.
4. Click **Send Test** or **Broadcast to Clients** to execute a simulated campaign blast.
5. Review real-time delivery telemetry logs at `http://localhost:3001/marketing/logs`.
