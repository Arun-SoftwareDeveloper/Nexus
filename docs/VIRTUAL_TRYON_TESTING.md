# NEXUS Virtual Try-On Studio — Quality Assurance & Testing Suite

This document outlines the testing protocols, unit test assertions, and end-to-end verification executed for the Phase 17 Virtual Try-On Studio.

---

## 1. Automated Unit Test Matrix (`tests/unit/virtual-try-on.test.ts`)

| Test Case | Target Module | Assertion Criteria | Status |
| :--- | :--- | :--- | :--- |
| **Valid Image Upload** | `TryOnValidationService` | JPEG, PNG, WebP data URIs pass validation | **PASS** |
| **Invalid Format Rejection** | `TryOnValidationService` | GIF, PDF, SVG, TXT are rejected with informative errors | **PASS** |
| **Size Limit Enforcement** | `TryOnValidationService` | Images exceeding 10MB limit are rejected | **PASS** |
| **Corrupt Image Detection** | `TryOnValidationService` | Empty / 1x1 pixel files below minimum bytes are rejected | **PASS** |
| **Garment Category Support** | `TryOnValidationService` | Upper-body garments (Shirts, Polo, Jackets, Sweaters) validated | **PASS** |
| **Roadmap Disclosure** | `TryOnValidationService` | Dresses, trousers, jeans return honest development roadmap notices | **PASS** |
| **Unconfigured Provider Health**| `ReplicateIdmVtonProvider` | Detects missing API token and triggers failover gracefully | **PASS** |
| **Neural Fallback Execution** | `NeuralFallbackVisualizerProvider` | Synthesizes preview with honest `isFallback: true` metadata | **PASS** |
| **Consent Enforcement** | `VirtualTryOnService` | Missing consent immediately halts pipeline | **PASS** |
| **Multi-Stage Lifecycle** | `VirtualTryOnService` | Traverses all 6 honest stages from PREPARING to COMPLETED | **PASS** |
| **Attribution Tracking** | `VirtualTryOnService` | `markAddedToCart(jobId)` records conversion | **PASS** |
| **Secure Photo Deletion** | `VirtualTryOnService` | `deleteTryOn(jobId, sessionId)` permanently clears record | **PASS** |
| **Admin Analytics & Config** | `VirtualTryOnService` | Aggregates volume, success rate, and allows config updates | **PASS** |

---

## 2. Running Automated Tests

To execute the Virtual Try-On test suite:
```bash
npm test -- tests/unit/virtual-try-on.test.ts
```

To run all 9 monorepo test suites (78 tests total):
```bash
npm test
```

---

## 3. Manual Functional Verification Protocol

1. **Launch Fit Studio:**
   - Navigate to `/products/italian-wool-charcoal-suit-blazer`.
   - Verify that the gold **AI Try It On** button is prominently rendered above the bag button.
   - Click the button and ensure the 3-panel Fit Studio opens smoothly.

2. **Upload Photograph:**
   - Drag and drop or upload a front-facing photograph.
   - Verify photography guidance and image validation indicators.

3. **Inference & Honest Progress:**
   - Select size (e.g., 40) and click **Generate My Look**.
   - Observe the 6 honest progress stages without artificial jumps.

4. **Interactive Comparison Slider:**
   - Drag the slider left and right across the canvas.
   - Verify that the left reveals the try-on drape while the right displays the original photograph.
   - Click **Zoom 1.5x** to inspect fabric detail.

5. **Multi-Garment Try-On:**
   - Click an alternate garment from the recommendation row.
   - Confirm that the uploaded photograph remains loaded for the new piece without requiring another upload.

6. **Add to Shopping Bag:**
   - Click **Add Selected Size to Bag**.
   - Verify toast confirmation and cart attribution counter.
