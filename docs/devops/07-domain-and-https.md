# 07 – Public Domain, DNS & HTTPS Configuration

## 1. Ingress Hostname Strategy

The Kubernetes Ingress (`k8s/base/ingress.yaml`) is configured with `ingressClassName: nginx` and two host rules:

| Service | Dev Local (`nip.io`) | Public Domain Placeholder | Target Service & Port |
|---|---|---|---|
| Storefront | `nexus-storefront.127.0.0.1.nip.io` | `storefront.dev.nexus-ecommerce.example` | `nexus-storefront:80` → `3000` |
| Admin Console | `nexus-admin.127.0.0.1.nip.io` | `admin.dev.nexus-ecommerce.example` | `nexus-admin:80` → `3001` |

## 2. Free Development Subdomain & HTTPS Options

When deploying to a public dev environment, select one of the following free options:

1. **Cloudflare Tunnel (`cloudflared`) / Quick Tunnel**:
   - Exposes local or cluster HTTP services to `*.trycloudflare.com` with automatic HTTPS termination, without opening inbound firewall ports.
2. **Free Subdomain + Let's Encrypt (`cert-manager`)**:
   - Providers such as DuckDNS (`*.duckdns.org`), FreeDNS, or `nip.io` (wildcard DNS for a public VM IP).
   - Install `cert-manager` in Kubernetes and configure a `ClusterIssuer` for Let's Encrypt ACME HTTP-01 challenges, then reference `tls:` in `k8s/base/ingress.yaml`.
3. **Managed PaaS Preview Domains**:
   - Render (`*.onrender.com`), Railway (`*.up.railway.app`), or Fly.io (`*.fly.dev`) provide automatic TLS certificates on their free/dev tiers.

## 3. Current Status

- **Ingress manifest created:** Yes (`k8s/base/ingress.yaml`)
- **Public DNS / HTTPS live verification:** **BLOCKED** — requires an active public cloud cluster/tunnel or PaaS account and domain/subdomain selection.
