# NEXUS Virtual Try-On Studio — Provider Setup & Infrastructure Guide

This guide describes how to configure commercial AI virtual try-on models and hosted APIs for production deployment.

---

## 1. Provider Comparison & Selection Matrix

| Provider | Model / Architecture | Average Latency | Approximate Cost / Generation | Commercial Rights | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Replicate IDM-VTON** *(Recommended)* | Diffusion Warping + DensePose | ~3.0 - 4.5 seconds | ~$0.035 / prediction | Full commercial use | Preserves facial identity and garments with high precision |
| **Fashn.ai** | Proprietary Hosted VTON | ~2.5 - 3.5 seconds | ~$0.040 / prediction | Full commercial use | Automatic hand restoration & background preservation |
| **CatVTON / OOTDiffusion** | Open-source Diffusion | ~4.0 - 6.0 seconds | Self-hosted compute | Open weights (Apache 2.0 / CC-BY-NC) | Requires dedicated GPU (NVIDIA A10G / A100) |
| **Neural Fallback Visualizer** | In-app Composition | ~1.2 seconds | $0.00 | Built-in | 100% SLA backup when cloud APIs rate-limit |

---

## 2. Replicate IDM-VTON Configuration

### Step 1: Obtain API Token
1. Register an account at [Replicate](https://replicate.com).
2. Generate an API token under Account Settings -> API Tokens.

### Step 2: Configure Environment Variables
Add the token to your `.env` or production secrets vault:
```bash
REPLICATE_API_TOKEN="r8_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

### Step 3: Verify Provider Health
In the Admin Console (`/try-on`), the system will automatically check provider reachability and report healthy latency.

---

## 3. Fashn.ai Secondary Provider Configuration

To enable automatic secondary failover:
```bash
FASHN_API_KEY="fa_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

When configured, any upstream error from the primary provider will automatically trigger a fallback request to Fashn.ai before cascading to the local preview mode.

---

## 4. Cascading Fallback Architecture

```
[Customer Request]
       │
       ▼
[Primary Provider: Replicate IDM-VTON]
       │ (Failed or unconfigured)
       ▼
[Secondary Provider: Fashn.ai API]
       │ (Failed or unconfigured)
       ▼
[Graceful Neural Fallback Visualizer]
  • Honest "Standard Preview Mode" metadata
  • Zero simulation of false AI generation
  • Customer can still compare drape & add to bag
```
