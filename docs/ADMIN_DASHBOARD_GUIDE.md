# NEXUS E-Commerce — Admin Dashboard & Executive Business Intelligence Guide

## 1. Executive Architecture Overview

The NEXUS Administration & Business Intelligence Platform is an enterprise-grade control station engineered for operational governance and executive decision-making. Built on **Next.js 15 App Router** and powered by real-time MongoDB aggregations, all figures, charts, and metrics reflect live transactional records.

```
                      ┌─────────────────────────────────────┐
                      │    Executive Boardroom Dashboard    │
                      │         (/ceo-dashboard)            │
                      └──────────────────┬──────────────────┘
                                         │
        ┌────────────────────────────────┼────────────────────────────────┐
        ▼                                ▼                                ▼
┌─────────────────┐             ┌─────────────────┐             ┌─────────────────┐
│ Sales Analytics │             │   Fulfillment   │             │ Reconciliation  │
│ (/analytics/    │             │   & Reverse     │             │ & Gateways      │
│  sales)         │             │   (/orders/     │             │ (/finance/      │
│                 │             │    returns)     │             │  payments)      │
└─────────────────┘             └─────────────────┘             └─────────────────┘
        │                                │                                │
        └────────────────────────────────┼────────────────────────────────┘
                                         │
                                         ▼
                      ┌─────────────────────────────────────┐
                      │    MongoDB Aggregations Engine      │
                      │   (Orders, Transactions, Catalog)   │
                      └─────────────────────────────────────┘
```

---

## 2. Boardroom KPI Definitions & Mathematical Formulae

Every metric displayed on the CEO Command Dashboard is computed from the database:

### 1. Gross Merchandise Value (GMV)
* **Definition:** Total monetary value of all qualifying customer orders placed in the selected time window prior to tax, discounts, or returns.
* **Formula:**
  $$\text{GMV} = \sum_{\text{order} \in \text{ValidOrders}} \text{order.grandTotal}$$
* **Order Status Filter:** `status IN ['delivered', 'shipped', 'processing', 'confirmed', 'returned']`

### 2. Net Realized Sales
* **Definition:** Actual retained business revenue after deducting output Goods & Services Tax (GST) and processed customer refunds.
* **Formula:**
  $$\text{Net Sales} = \text{GMV} - \text{Total Taxes} - \text{Total Processed Refunds}$$

### 3. Total Order Volume
* **Definition:** Count of distinct customer purchase orders created within the specified time window.
* **Formula:**
  $$\text{Total Orders} = \text{Count}(\text{Orders Created in Window})$$

### 4. Average Order Value (AOV)
* **Definition:** The mean expenditure per successful order transaction.
* **Formula:**
  $$\text{AOV} = \frac{\text{GMV}}{\text{Total Valid Orders}}$$

### 5. Returning Customer Ratio
* **Definition:** Shoppers who completed a checkout within the active window and had at least one recorded order prior to the start of this window.
* **Formula:**
  $$\text{Returning Customers} = \left| \text{Customers}_{\text{current}} \cap \text{Customers}_{\text{historical}} \right|$$

### 6. Return & Refund Ratio
* **Definition:** Percentage of placed orders that resulted in a customer return request.
* **Formula:**
  $$\text{Return Rate (\%)} = \left( \frac{\text{Orders with status 'returned'}}{\text{Total Placed Orders}} \right) \times 100$$
* **Benchmark SLA:** Target is $\le 5.0\%$. Rates exceeding this benchmark trigger an amber operational alert.

### 7. Total Inventory Asset Valuation
* **Definition:** Total balance-sheet capital locked in warehouse inventory, calculated using actual factory Cost of Goods Sold (COGS).
* **Formula:**
  $$\text{Inventory Valuation} = \sum_{p \in \text{ActiveProducts}} \sum_{v \in p.\text{variants}} (v.\text{costPrice} \times v.\text{stock})$$

---

## 3. Date-Range Telemetry & Period-over-Period Delta

The platform provides multi-horizon comparative telemetry:

| Filter | Current Horizon | Comparative Baseline Period | Primary Chart Resolution |
|---|---|---|---|
| **Today** | 00:00:00 to Current Time | Same time range yesterday | Hourly (00:00 to 23:00) |
| **Last 7 Days** | Today $- 7\text{d}$ to Now | Prior $7\text{d}$ window | Daily buckets |
| **Last 30 Days** (Default) | Today $- 30\text{d}$ to Now | Prior $30\text{d}$ window | Daily buckets |
| **Last 90 Days** | Today $- 90\text{d}$ to Now | Prior $90\text{d}$ window | Weekly buckets ($W1 \dots W13$) |

### Delta Percentage Formula
$$\Delta\% = \left| \frac{\text{Metric}_{\text{current}} - \text{Metric}_{\text{previous}}}{\text{Metric}_{\text{previous}}} \right| \times 100$$
* If $\text{Metric}_{\text{current}} > \text{Metric}_{\text{previous}}$, trend is flagged as `up` (Emerald).
* If $\text{Metric}_{\text{current}} < \text{Metric}_{\text{previous}}$, trend is flagged as `down` (Rose).

---

## 4. Anomaly Detection & Business Alerts Engine

The platform continuously evaluates database state against operational thresholds:

1. **Stock Depletion Alert:**
   - **Critical (Red):** Any variant where $\text{stock} = 0$.
   - **Warning (Amber):** Any variant where $1 \le \text{stock} \le 4$.
   - **Action:** One-click navigation to `/inventory` for warehouse PO creation.
2. **Fulfillment Dispatch SLA Warning:**
   - Evaluates orders lingering in `processing` status beyond $72$ hours.
   - **Action:** Highlights orders needing picking expedited in `/orders`.
3. **Return Rate Anomaly:**
   - Flags if 30-day return rate rises above $5.0\%$, highlighting potential fabric or sizing defects.
   - **Action:** Links directly to `/orders/returns` reverse logistics desk.

---

## 5. Operational Administrative Desks

### 1. CEO Strategic Analytics (`/ceo-dashboard`)
High-level boardroom console featuring GMV, Net Sales, AOV, interactive revenue area charts, fulfillment pipeline breakdown, top 10 SKUs, regional heatmaps, and payment channel reconciliation.

### 2. Sales Velocity & Margin Analysis (`/analytics/sales`)
Granular interval sales tracking, chronological breakdown table, and gross revenue rankings across the catalog.

### 3. Reverse Logistics & Returns Desk (`/orders/returns`)
Full workflow management for customer returns:
- Status lifecycle: `requested` $\to$ `approved` $\to$ `picked_up` $\to$ `refunded`.
- Reverse AWB tracking integration.
- Instant Razorpay refund authorization reflecting automatically on order status and revenue reports.

### 4. Payments Reconciliation & Settlement (`/finance/payments`)
Unified transaction ledger tracking UPI, Credit/Debit Cards, Net Banking, and COD. Includes gateway reference IDs, authorization success rates, and adjustment logs.

### 5. Data Exports & CSV Intelligence Center (`/reports`)
Direct streaming CSV exports for external business intelligence tools:
- `nexus_orders_export.csv`: Complete line-item order records with customer delivery addresses.
- `nexus_inventory_export.csv`: Catalog-wide SKU inventory levels, COGS, selling prices, and asset valuations.
- `nexus_customers_export.csv`: Registered customer demographics across 8 Indian regions.

### 6. Administrative Users & RBAC Governance (`/admin/users`)
Manage administrative operators, inspect active sessions, review granted privilege scopes, and provision new team members with password hashing.

---

## 6. Preconfigured Demo Accounts

All demo accounts are preloaded into MongoDB and verified via automated tests:

| Account Persona | Email | Password | Role | Port | Capabilities |
|---|---|---|---|---|---|
| **Demo Customer** | `customer@demo.com` | `Customer@123` | `customer` | `3000` | 15 preloaded orders, Indiranagar address, active wishlist, checkout & tracking |
| **Demo Admin** | `admin@demo.com` | `Admin@123` | `admin` | `3001` | Products, Orders, Inventory, Reverse Logistics, Finance, Sales Analytics |
| **Demo Super Admin** | `superadmin@demo.com` | `SuperAdmin@123` | `superadmin` | `3001` | Full executive rights, CEO Dashboard, Admin provisioning, Audit logs, Settings |

### Reset & Reseed Commands
```bash
# Seed 10,000 products, 120 customers, 550 orders, and all demo accounts
npm run seed:demo

# Alias for complete reset
npm run reset:demo
```
