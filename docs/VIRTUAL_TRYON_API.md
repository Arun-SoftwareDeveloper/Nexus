# NEXUS Virtual Try-On Studio — API Reference

This document outlines the REST API endpoints powering the NEXUS AI Virtual Try-On Studio across the customer storefront and administrator console.

---

## 1. Storefront Endpoints

### `POST /api/try-on/generate`
Initializes a new virtual try-on inference job.

#### Request Body
```json
{
  "personImage": "data:image/jpeg;base64,...",
  "productId": "6735e5d3298a0011b93f77a1",
  "selectedSize": "40",
  "selectedColor": "Navy Blue",
  "sessionId": "vton_sess_1731671992_abc123",
  "userId": "6735e5d3298a0011b93f7799",
  "consentGiven": true
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "jobId": "vton_1731671995_x9k2p1",
  "record": {
    "jobId": "vton_1731671995_x9k2p1",
    "generationStatus": "PREPARING",
    "stageIndex": 1,
    "stageMessage": "Preparing your photograph",
    "isFallback": false
  }
}
```

---

### `GET /api/try-on/status/[jobId]`
Retrieves the real-time status and generated image of a try-on job.

#### Response (`200 OK`)
```json
{
  "success": true,
  "record": {
    "jobId": "vton_1731671995_x9k2p1",
    "generationStatus": "COMPLETED",
    "stageIndex": 6,
    "stageMessage": "Your personalized fit look is ready",
    "uploadedImageReference": "data:image/jpeg;base64,...",
    "garmentImageReference": "https://cdn.nexus.com/products/blazer-front.jpg",
    "generatedImageReference": "https://cdn.nexus.com/tryon/generated-x9k2p1.jpg",
    "provider": "replicate_idm_vton",
    "isFallback": false,
    "processingTimeMs": 2840,
    "addedToCart": false
  }
}
```

---

### `GET /api/try-on/history?sessionId=...&userId=...`
Returns active try-on records for the current browsing session to enable multi-garment try-on.

#### Response (`200 OK`)
```json
{
  "success": true,
  "history": [
    {
      "jobId": "vton_1731671995_x9k2p1",
      "productTitle": "Italian Wool Charcoal Suit Blazer",
      "generatedImageReference": "https://cdn.nexus.com/tryon/generated-x9k2p1.jpg",
      "generationStatus": "COMPLETED"
    }
  ]
}
```

---

### `POST /api/try-on/delete`
Permanently purges a customer photograph and try-on session.

#### Request Body
```json
{
  "jobId": "vton_1731671995_x9k2p1",
  "sessionId": "vton_sess_1731671992_abc123"
}
```

#### Response (`200 OK`)
```json
{
  "success": true,
  "deleted": true,
  "message": "Photo and try-on record permanently removed."
}
```

---

### `POST /api/try-on/cart-attribution`
Records that a user added the product to their shopping bag directly following try-on.

#### Request Body
```json
{
  "jobId": "vton_1731671995_x9k2p1"
}
```

---

## 2. Admin Management Endpoints

### `GET /api/admin/try-on/analytics`
Calculates executive business intelligence on virtual try-on usage, conversion, latency, and popular categories.

#### Response (`200 OK`)
```json
{
  "success": true,
  "analytics": {
    "totalRequests": 482,
    "completedCount": 465,
    "failedCount": 6,
    "fallbackCount": 11,
    "successRate": 98.8,
    "averageProcessingTimeMs": 3120,
    "activeProvider": "replicate_idm_vton",
    "topTriedProducts": [
      {
        "productId": "6735e5d3298a0011b93f77a1",
        "title": "Milan Silk Oxford Formal Shirt",
        "count": 142,
        "image": "https://images.unsplash.com/..."
      }
    ],
    "topCategories": [
      { "category": "shirts", "count": 210 },
      { "category": "jackets", "count": 156 }
    ],
    "tryOnToCartConversionRate": 24.6
  }
}
```

---

### `GET` / `POST /api/admin/try-on/config`
Retrieves or updates virtual try-on system settings.

#### Request Body (POST)
```json
{
  "enabled": true,
  "primaryProvider": "replicate_idm_vton",
  "secondaryProvider": "fashn_ai",
  "allowFallbackToPreview": true,
  "maxImageSizeBytes": 10485760,
  "retentionDays": 7
}
```
