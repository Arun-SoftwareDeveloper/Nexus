# 04 — Kubernetes Setup

- **Manifests (`k8s/`):**
  - `k8s/base/namespace.yaml` (`nexus-dev`)
  - `k8s/base/configmap.yaml` (`nexus-config`)
  - `k8s/base/secret.example.yaml` (template; never commit real secrets)
  - `k8s/base/storefront-deployment.yaml` & `storefront-service.yaml` (`ClusterIP`, non-root UID `1001`, `/api/health` readiness/liveness probes, CPU/memory limits)
  - `k8s/base/admin-deployment.yaml` & `admin-service.yaml` (`ClusterIP`, non-root UID `1001`, `/api/health` readiness/liveness probes)
  - `k8s/base/ingress.yaml` (`nginx`, `nexus-dev.127.0.0.1.nip.io` & `nexus-admin-dev.127.0.0.1.nip.io`)
  - `k8s/overlays/dev/` (`kustomization.yaml`, `replicas.yaml`)
- **Execution Status:** **BLOCKED** — `kubectl` context `docker-desktop` exists, but Docker Desktop / Kubernetes cluster is not running.
