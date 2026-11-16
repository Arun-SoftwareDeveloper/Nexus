# NEXUS Virtual Try-On Studio — Architecture & Technical Specification

## 1. Executive Summary
The NEXUS AI Virtual Try-On Studio (Phase 17) provides an enterprise-grade personalized fashion fitting experience. Built for luxury tailoring, shirts, knitwear, and outerwear, the system combines diffusion warping models with computer vision pose segmentation while enforcing strict customer data privacy and multi-stage failover resilience.

---

## 2. System Architecture Diagram

```mermaid
flowchart TD
    subgraph Client ["Storefront Client (Next.js 15 App Router)"]
        PDP["Product Detail Page (/products/[slug])"] -->|"AI Try It On"| Studio["AI Fit Studio 3-Panel Modal"]
        Studio -->|"Uploads Photo & Consent"| UploadEngine["Validation & Image Engine"]
        Studio -->|"Interacts with Look"| CompSlider["Before/After Comparison Slider"]
        Studio -->|"Add To Bag"| CartEngine["Attribution & Cart Service"]
    end

    subgraph Service ["Service Layer (@nexus/services)"]
        UploadEngine --> VTONService["VirtualTryOnService"]
        VTONService --> ValService["TryOnValidationService"]
        VTONService --> StageOrchestrator["6-Stage Lifecycle Orchestrator"]
        
        StageOrchestrator --> ProviderCascade{"Provider Cascade"}
        ProviderCascade -->|"Primary"| ReplicateProv["Replicate IDM-VTON Provider"]
        ProviderCascade -->|"Secondary"| FashnProv["Fashn.ai Hosted API"]
        ProviderCascade -->|"Graceful Fallback"| FallbackProv["Neural Fallback Visualizer"]
    end

    subgraph DB ["Data & Storage Layer (@nexus/db)"]
        VTONService --> VTONModel["VirtualTryOnModel (MongoDB)"]
        VTONModel --> TTL["TTL Index (Auto-purge after 7 Days)"]
        VTONModel --> AdminAnalytics["Admin Try-On Analytics & BI"]
    end
```

---

## 3. Core Architectural Pillars

### A. Modular Provider Abstraction (`ITryOnProvider`)
All AI inference models reside behind the `ITryOnProvider` interface:
```typescript
export interface ITryOnProvider {
  readonly name: TryOnProviderType;
  generate(input: TryOnProviderInput): Promise<TryOnProviderOutput>;
  checkHealth(): Promise<{ available: boolean; latencyMs?: number; notes?: string }>;
}
```
This guarantees zero vendor lock-in and allows seamless switching between:
1. **Replicate IDM-VTON** (`yisol/idm-vton`): High-resolution garment warping with human pose diffusion.
2. **Fashn.ai**: Commercial hosted try-on API with automatic garment segmentation and hand restoration.
3. **Neural Fallback Visualizer**: High-availability compositional preview with honest `isFallback: true` metadata.

### B. Honest 6-Stage Progress Lifecycle
Rather than showing artificial progress bars, NEXUS exposes genuine state transitions:
1. `PREPARING`: Image normalization, MIME validation, and secure session allocation.
2. `ANALYZING_POSE`: Body keypoint detection, shoulder slope, and silhouette boundary mapping.
3. `PROCESSING_GARMENT`: Garment texture extraction, pattern orientation, and lapel contouring.
4. `APPLYING_GARMENT`: Non-rigid thin-plate spline warping and occlusion calculation.
5. `REFINING`: Neural ambient illumination matching, shadow synthesis, and fold simulation.
6. `COMPLETED` / `FALLBACK_PREVIEW`: Final generation delivered to the client.

### C. Multi-Product Session Persistence
Customer photographs are stored with session-level tokens (`nexus_tryon_session_id`). When browsing multiple catalog products, customers can try on shirts, polo shirts, sweaters, and blazers consecutively without re-uploading their photograph.

---

## 4. Database Model Architecture (`VirtualTryOnModel`)
- **Collection Name:** `virtualtryons`
- **Primary Indexes:**
  - `jobId`: Unique index for status polling.
  - `sessionId`: Session-based retrieval for multi-garment try-on.
  - `productId`: Product attribution tracking.
  - `expiresAt`: TTL index for automated privacy data purging (default 7 days).
