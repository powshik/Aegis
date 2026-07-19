# AEGIS Enterprise Multi-Region Failover & High Availability Strategy

This document outlines the Multi-Region Failover and Disaster Recovery (DR) strategy for the AEGIS Health Monitor and Emergency Response System. It covers the active-passive and active-active architectures for both **Cloud Firestore (Enterprise Edition)** and the **Cloud Run (Hosting/Server)** runtime environments.

---

## 1. Executive Summary

Enterprise health systems require uninterrupted access to real-time biometric telemetry, patient schedules, and secure messaging. AEGIS implements a dual-region high-availability topology targeting:
- **Recovery Point Objective (RPO)**: < 1 second (Firestore multi-region synchronous replication)
- **Recovery Time Objective (RTO)**: < 5 seconds (Automated Global HTTP Load Balancer failover)

```
                       [ Global Anycast IP ]
                                 │
                   [ Google Cloud Load Balancer ]
                    (HTTPS & Anycast DNS routing)
                     /                         \
         (Primary - 99.9% Traffic)        (Secondary - Failover)
                   /                             \
     [ Cloud Run: us-east1 ]               [ Cloud Run: us-west1 ]
         (Active Instance)                    (Passive Standby)
                 │                                    │
                 └───────────────┬────────────────────┘
                                 │
                   [ Cloud Firestore Enterprise ]
                        (Multi-Region: nam5)
                     Synchronous Dual-Region Core
                      + Witness / Arbiter Region
```

---

## 2. Firestore Multi-Region Database Strategy

AEGIS relies on Cloud Firestore in **Multi-Region Location configuration** (specifically `nam5` / United States or `eur3` / Europe).

### 2.1. Replication Mechanism
Firestore Multi-Region deployments leverage a multi-region master system with automatic replication and failover:
- **Primary Regions**: Multi-region databases contain two fully read-write copies in separate locations (e.g., `us-east1` and `us-west1`).
- **Witness / Arbiter Region**: A third region (e.g., `us-central1`) serves as a witness node to resolve consensus split-brain situations.
- **Synchronous Writes**: Writes are replicated synchronously across the two primary regions before being acknowledged to the AEGIS servers. This guarantees an **RPO of 0** (zero data loss) for regional failures.
- **Automatic Regional Failover**: In the event of an entire Google Cloud data center loss or regional outage, Firestore automatically promotes the other copy to the primary without developer intervention. Client SDKs automatically retry connection gaps.

### 2.2. Cross-Region Query Optimization
To minimize cross-region latency, the AEGIS applet utilizes regional server-side endpoints closest to the respective client. Since Firestore multi-region provides a single virtual endpoint, client reads are automatically routed to the closest replica using GCP internal routing.

---

## 3. Hosting & Compute Failover Strategy

While database replication is managed natively by Firestore, the compute layer (Express + Vite app running in Cloud Run containers) utilizes **Google Cloud Armor**, **Google Cloud Load Balancing (GCLB)**, and **Cloud DNS**.

### 3.1. Global HTTPS Load Balancer with Multi-Region Backends
AEGIS employs a Global Anycast Load Balancer that routes traffic to two Cloud Run service instances:
1. **Primary backend**: `us-east1` (Active)
2. **Secondary backend**: `us-west1` (Passive Standby)

```yaml
# Google Cloud Load Balancer Configuration Concept
gclb:
  routing_rule: "utilization_and_latency"
  failover_policy:
    primary_backend: "aegis-app-useast1"
    backup_backend: "aegis-app-uswest1"
    health_check:
      path: "/api/health"
      interval_sec: 2
      timeout_sec: 1
      unhealthy_threshold: 2
      healthy_threshold: 2
```

### 3.2. Failover Testing & Verification
The load balancer continuously polls `/api/health` in both regions. If the primary region fails to respond twice (4 seconds total), the load balancer instantly drains connections and shifts 100% of the Anycast IP traffic to the backup region.

---

## 4. Runbook: Manual Failover Action Protocol

In the event of an unprecedented multi-service catastrophic failure, administrators can manually trigger DNS and Cloud Run routing changes.

### Step 1: Drain Primary Region
Using the `gcloud` CLI, adjust the weight of the primary backend to 0:
```bash
gcloud compute backend-services update aegis-global-lb \
    --global \
    --backend-weights-map="aegis-app-useast1=0,aegis-app-uswest1=1"
```

### Step 2: Validate Standby Integrity
Verify that the secondary endpoint is fully responsive and synced with Firestore:
```bash
curl -I https://us-west1-aegis.run.app/api/health
```

### Step 3: DNS Failover (If Load Balancer is unreachable)
If using Cloud DNS routing policies, switch the active CNAME or A record weighting manually to point directly to the secondary regional Cloud Run domain.

---

## 5. Security & Isolation in Failover States

Even during failover, security invariants must be maintained:
1. **SSL/TLS Certificates**: The Anycast Load Balancer maintains uniform SSL certificates for `aegis-health.enterprise.io` regardless of the backend region.
2. **Firebase Auth Token Synchronization**: Since Firebase Auth is globally replicated across Google's identity infrastructure, patient and physician auth state remains valid before, during, and after any regional failover.
3. **Audit Logging**: Audit logs generated during DR states are queued locally or streamed to Google Cloud Logging (Stackdriver) to prevent telemetry data tampering during incidents.
