# 10 — Accessibility & Inclusive Design Report (WCAG 2.2 AA)

## Findings & Remediation Status
| ID | Severity | Area | Finding | Status |
| :--- | :--- | :--- | :--- | :--- |
| `A11Y-01` | **P2** | Dialogs & Modals | Added `role="dialog"`, `aria-modal="true"`, `aria-labelledby` (`useId()`), and focus-on-open (`tabIndex={-1}`) to `Modal.tsx` in both `apps/storefront` and `apps/admin`. | **RESOLVED** |
| `A11Y-02` | **P2** | Custom Controls | Several icon-only buttons across pages rely on `title`; audit for explicit `aria-label` ongoing. | **OPEN** |
| `A11Y-03` | **P2** | Live Screen-Reader Audit | Automated axe-core / keyboard tab-order audit in browser is **NOT TESTED** (blocked on browser permission). | **BLOCKED** |
| `A11Y-04` | **P3** | Skip Navigation | Skip-to-content link in `StoreHeader` and `AdminShell` remains a low-priority enhancement. | **OPEN** |
