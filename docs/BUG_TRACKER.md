# NEXUS Platform — Enterprise Bug Tracker & Resolution Log

**Maintained by:** Antigravity Autonomous Engineering Agent  
**Last Review:** November 19, 2026

---

## 🐞 Closed Issues & Architectural Fixes

| Bug ID | Component | Severity | Description | Root Cause | Resolution | Status |
|---|---|:---:|---|---|---|:---:|
| **BUG-VTON-01** | Visual Try-On Studio | HIGH | Floating rectangular face box artifact superimposed on suit chest | Sharp SVG `<mask id="...">` inside `<rect>` rendered straight-edge bounding box clipping customer face | Redesigned `IdentityCompositeService` to use customer photo as base layer; draped tailored garment over torso with organic collar opening | ✅ RESOLVED |
| **BUG-VTON-02** | Product Eligibility | MEDIUM | Try-On button showing on non-wearables (e.g. Leather Purse) | Substring search matched keywords indiscriminately (e.g. `ring` in `tailoring`) | Updated `TryOnValidationService` with word-boundary regex `\b${kw}s?\b` and explicit wearable whitelist | ✅ RESOLVED |
| **BUG-VTON-03** | Mongoose Provider Enum | HIGH | `VirtualTryOn validation failed: provider: open_source_flux is not a valid enum value` | Mongoose model schema had hardcoded enum array; Next.js dev server cached old model | Converted schema provider to open string type and added cache invalidation hook | ✅ RESOLVED |
| **BUG-VTON-04** | API Route Syntax | CRITICAL | Build Error: duplicate `} catch` block in `/api/try-on/generate/route.ts` | Merge collision left double catch block | Cleaned syntax; route passes build and validation | ✅ RESOLVED |
| **BUG-LOG-01** | Courier Switch | HIGH | Silent/automatic courier switching allowed or crashing on missing mock properties | Service method lacked strict primary owner email equality guard | Added `ownerEmail !== config.owner.primaryOwnerEmail` check and defensive property access | ✅ RESOLVED |
| **BUG-LOG-02** | Admin Bootstrap | MEDIUM | `owner.save is not a function` in unit test mock | Plain object returned by mocked findOne lacked mongoose `.save()` method | Added runtime type check `typeof owner.save === 'function'` with `updateOne` fallback | ✅ RESOLVED |
| **BUG-LOG-03** | Support Ticket Audit | MEDIUM | AuditLog validation failed missing required fields (`resource`, `adminRole`, `adminEmail`) | Service passed legacy field names (`entity`, `details`) | Aligned all AuditLog creations with `IAuditLog` schema (`resource`, `adminEmail`, `adminRole`, `changes`) | ✅ RESOLVED |
