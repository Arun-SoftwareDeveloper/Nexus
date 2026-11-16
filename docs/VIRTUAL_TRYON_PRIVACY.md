# NEXUS Virtual Try-On Studio — Data Privacy & Security Governance

Customer photographs are treated as sensitive personal data. NEXUS implements a "Privacy-by-Design" architecture aligned with the Digital Personal Data Protection Act (DPDP) and GDPR.

---

## 1. Core Privacy Commitments

1. **Explicit Prior Consent:**
   - Shoppers must affirmatively check the consent box before any image upload or processing begins.
   - If consent is missing, the backend rejects the job initialization immediately.

2. **Zero Biometric Surveillance or Facial Recognition:**
   - The AI models perform spatial warping and body segmentation strictly within the ephemeral inference pipeline.
   - No biometric templates, facial vector embeddings, or cross-session identity graphs are generated or stored.

3. **Strict Ephemeral Retention (7-Day TTL Auto-Purge):**
   - Every `VirtualTryOn` document contains an `expiresAt` date indexed via MongoDB's native Time-To-Live (TTL) feature:
     ```typescript
     expiresAt: {
       type: Date,
       default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
       index: { expires: 0 },
     }
     ```
   - Records and photo references are permanently purged automatically upon expiration.

4. **Right to Immediate Erasure (Customer Self-Service):**
   - Customers can click **Delete Photo** inside the Fit Studio at any time.
   - Calling `POST /api/try-on/delete` immediately deletes the customer photo from server state and clears local browser session tokens.

5. **No AI Model Training on Customer Photos:**
   - Contracts with hosted AI providers (Replicate, Fashn.ai) strictly mandate that inference inputs are zero-retention and excluded from model training datasets.

6. **Restricted Admin Access:**
   - The administrative analytics console (`/try-on`) provides aggregated operational metrics (success rate, average latency, popular products) but **never displays customer photographs or biometric data**.
