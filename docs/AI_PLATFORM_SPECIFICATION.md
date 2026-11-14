# Project NEXUS — Advanced AI-Powered Platform & Governance Specification

## 1. System Architecture Overview

Project NEXUS has been upgraded with an advanced intelligence tier and enterprise governance layer. The platform bridges natural language shopping and business intelligence directly into live MongoDB transactional and catalog records.

```
                              ┌────────────────────────────────────────┐
                              │      NEXUS Commerce Ecosystem          │
                              └───────────────────┬────────────────────┘
                                                  │
                ┌─────────────────────────────────┴─────────────────────────────────┐
                ▼                                                                   ▼
┌───────────────────────────────┐                                   ┌───────────────────────────────┐
│     Customer AI Experience    │                                   │     Admin & BI Intelligence   │
│  - Natural Language Copilot   │                                   │  - Conversational BI Copilot  │
│  - Semantic Product Search    │                                   │  - SKU Demand Forecasting     │
│  - Co-Purchase Recommendations│                                   │  - AI Catalog Copywriter      │
│  - Multi-Product Comparison   │                                   │  - Maker-Checker Approvals    │
│  - Review Sentiment Analyzer  │                                   │  - Centralized EventBus       │
└───────────────┬───────────────┘                                   └───────────────┬───────────────┘
                │                                                                   │
                └─────────────────────────────────┬─────────────────────────────────┘
                                                  │
                                                  ▼
                                ┌───────────────────────────────────┐
                                │    Live MongoDB Database Engine   │
                                │ (10k Products, 550 Orders, RBAC)  │
                                └───────────────────────────────────┘
```

---

## 2. Customer-Side AI Capabilities

### 2.1 Conversational AI Shopping Assistant (`/api/ai/chat`)
* **Natural-Language Entity Extraction:** Dynamically parses budget ceilings (e.g., *"under ₹1,500"*, *"max ₹5,000"*), colors, fabrics (wool, cashmere, linen, silk), silhouettes, and categories.
* **Grounded Inventory Enforcement:** Only recommends in-stock items (`variants.stock > 0`). Never invents prices, stock quantities, or fictitious promotions.
* **Order Tracking Integration:** Recognizes order numbers (`NX-XXXXXX`), authenticates ownership, and returns live fulfillment progress, BlueDart tracking links, and delivery estimates.

### 2.2 Semantic Product Search Engine (`/api/ai/search`)
* **Synonym Expansion:** Normalizes customer terminology (e.g., *blazer $\leftrightarrow$ suit $\leftrightarrow$ tailoring*, *sweater $\leftrightarrow$ knitwear $\leftrightarrow$ cashmere*).
* **Typo Tolerance:** Resolves misspellings and partial tokens to the nearest catalog tags and titles.
* **Voice Search:** Web Speech API integration in modern Chrome, Edge, and Safari with graceful text fallback.
* **Image / Visual Search:** Category and attribute extraction from image uploads matching active catalog tags.

### 2.3 Personalized Recommendations & Co-Purchase Mining (`/api/ai/recommendations`)
* **Frequently Bought Together:** Mined from actual co-occurrences in the 550 seeded order item lists.
* **Complementary Sizing & Outfits:** Algorithmic assembly of tops, trousers, and leather accessories with combo discounts.

### 2.4 Multi-Product AI Comparison Matrix (`/api/ai/compare`)
* Side-by-side comparison of 2–4 products evaluating brand, material composition, GST rates, HSN codes, and ratings.
* Synthesizes verified pros and cons strictly from database attributes without hallucinating specs.

### 2.5 Review Intelligence & Sentiment Analysis (`/api/ai/reviews`)
* Aggregates verified customer reviews on product detail pages.
* Calculates positive, neutral, and negative sentiment ratios.
* Extracts common praised features versus critical customer feedback.

---

## 3. Enterprise Maker-Checker Approval Governance

Implemented in `/approvals` and governed by `ApprovalWorkflowService`:

### 3.1 Supported High-Risk Operations
1. `product_deletion` (Soft delete / archive catalog product)
2. `product_price_change` (Price or compare-at markdown override)
3. `large_discount` (High-value promotional coupons)
4. `bulk_product_update` (Batch catalog mutations)
5. `refund_approval` (High-value refund authorization)
6. `order_cancellation_exception` (Post-dispatch cancellations)
7. `inventory_adjustment` (Manual warehouse stock revisions)
8. `user_role_change` (Privilege tier promotion or demotion)

### 3.2 Governance Rules
* **Maker-Checker Segregation:** An administrator cannot review or approve a request they submitted.
* **Privilege Enforcement:** Sensitive actions require SuperAdmin credentials.
* **Automated Action Execution:** Approving a request in the console immediately executes the underlying mutation on the primary database model (e.g. adjusts stock, updates price, or writes refund record).
* **Immutable Audit Trail:** All state transitions (`CREATED` $\to$ `APPROVED`/`REJECTED` $\to$ `EXECUTED`) are committed to `AuditLogModel`.

---

## 4. Admin AI Business Copilot & Demand Forecasting

Implemented in `/ai-copilot` via `/api/admin/ai/copilot`:

### 4.1 Natural Language Business Intelligence
Administrators can ask operational questions directly:
* *"What were our top 5 products this month?"* $\to$ Aggregates recognized gross revenue per SKU.
* *"Which products may go out of stock soon?"* $\to$ Inspects variants where $\text{stock} \le 4$.
* *"What is our estimated revenue next month?"* $\to$ Projects 30-day revenue with confidence intervals based on trailing sales velocity.
* *"Which customers have stopped purchasing?"* $\to$ Identifies churn-risk accounts inactive for $> 45$ days.

### 4.2 AI Catalog Content Generator
* Generates editorial descriptions, SEO titles, meta descriptions, and search tags.
* Mandatory admin review and approval modal before content is committed to the live product record.

---

## 5. Event-Driven Real-Time Architecture

The centralized `EventBus` (`packages/services/src/modules/event-bus.service.ts`) handles core events:
* `ORDER_PLACED`: Logs transactional audit trail, checks for cart recovery deactivation.
* `PRODUCT_LOW_STOCK`: Triggers warning alerts when variant stock falls below 5 units.
* `APPROVAL_REQUIRED`: Notifies assigned approvers.
* `PAYMENT_FAILED`: Records failure reasons for fraud analysis.

---

## 6. Checkout Security & Idempotency

* **Pre-Checkout Revalidation:** Rechecks variant stock availability and price consistency against primary records before order insertion.
* **Strict Idempotency:** The `/api/checkout` payment verification checks if an order is already `paid`, preventing duplicate stock decrements or charge events on repeated webhook/callback requests.
* **Fraud Scoring:** Multi-factor heuristic scoring evaluating guest status, transaction ticket size, and COD thresholds.
