# WMS Role Flows & RACI Matrix

> **System context:** WMS (Waste Management System) tracks medical/hazardous waste from generation at healthcare facilities through collection, transport, and final treatment/disposal by licensed third-party operators. Government agencies (Dinkes, Kemenkes) monitor the entire chain.

---

## 1. Roles Overview

| Role | Category | Primary Platform | Description |
|---|---|---|---|
| **Super Admin** | System | Web | Full system access — configures hierarchies, entities, users |
| **Admin Healthcare Facility** | Healthcare Facility | Web + Mobile | Manages own facility, approves scale requests, confirms BAST |
| **Operator Healthcare Facility** | Healthcare Facility | Mobile | Field worker — weighs waste, initiates treatment/transport |
| **Sanitarian Healthcare Facility** | Healthcare Facility | Mobile + Web | Compliance officer — monitors waste handling, generates reports |
| **Admin Transporter** | Third Party | Web | Manages transporter entity — vehicles, operators, partnerships |
| **Operator Transporter** | Third Party | Mobile | Driver — picks up waste bags, confirms transport |
| **Admin Treatment** | Third Party | Web | Manages treatment facility — partnerships, locations, operators |
| **Operator Treatment** | Third Party | Mobile | Receives waste, runs treatment (autoclave/pyrolysis), confirms disposal |
| **Admin Landfill** | Third Party | Web | Manages landfill facility |
| **Operator Landfill** | Third Party | Mobile | Receives waste at landfill, confirms final disposal |
| **Admin Recycler** | Third Party | Web | Manages recycler entity |
| **Operator Recycler** | Third Party | Mobile | Receives recyclable waste, confirms processing |
| **Admin Specialized Transport** | Third Party | Web | Manages specialized transport (government waste bank) |
| **Operator Specialized Transport** | Third Party | Mobile | Picks up and delivers specialized waste |
| **Dinkes Manager** | Government | Web | Local Health Dept. — oversight and reporting |
| **Dinkes Admin** | Government | Web | Local Health Dept. — data management |
| **Dinkes Operator** | Government | Web | Local Health Dept. — operational monitoring |
| **Kemenkes Manager** | Government | Web | Ministry of Health — national oversight |
| **Kemenkes Admin** | Government | Web | Ministry of Health — national data |
| **Kemenkes Operator** | Government | Web | Ministry of Health — national operations |

---

## 2. Waste Bag Lifecycle — State Machine

```
 ┌─────────────────────────────────────────────────────────────────────┐
 │ CREATION                                                            │
 │  HF Operator scans QR → enters weight                              │
 │  POST /api/v1/mobile/enter-weight                                   │
 │  Status: IN_TEMPORARY_STORAGE  │  ownedBy: HEALTHCARE_FACILITY      │
 └────────────────────────┬────────────────────────────────────────────┘
                          │
          ┌───────────────┼────────────────────┐
          ▼               ▼                    ▼
  ┌──────────────┐ ┌─────────────┐    ┌──────────────────────┐
  │ INTERNAL     │ │ COLD        │    │ EXTERNAL TRANSPORT   │
  │ TREATMENT    │ │ STORAGE     │    │ (Third Party)        │
  └──────┬───────┘ └──────┬──────┘    └──────────┬───────────┘
         │                │                      │
  ┌──────▼───────┐ ┌──────▼──────┐    ┌──────────▼───────────┐
  │ Sterilize    │ │IN_COLD_     │    │ READY_FOR_TRANSPORT   │
  │ → STERIL-    │ │STORAGE      │    │ (Operator scans bags) │
  │   IZATION_   │ └─────────────┘    └──────────┬───────────┘
  │   IN_PROCESS │                               │
  │ Incinerate   │                    ┌──────────▼───────────┐
  │ → INCINERA-  │                    │TRANSPORTATION_REQUEST_│
  │   TION_IN_   │                    │CREATED               │
  │   PROCESS    │                    │(Transporter picks up) │
  │ Landfill     │                    └──────────┬───────────┘
  │ → INTERNAL_  │                               │
  │   LANDFILL_  │                    ┌──────────▼───────────┐
  │   IN_PROCESS │                    │ IN_TRANSIT           │
  └──────┬───────┘                    │ ownedBy: TRANSPORTER │
         │                            └──────────┬───────────┘
  ┌──────▼───────────────────────┐               │
  │ FINAL (Internal)             │    ┌──────────▼───────────────┐
  │  STERILISED                  │    │ HANDOVER_TO_TREATMENT     │
  │  INCINERATED                 │    │ (arrives at 3rd party)    │
  │  INTERNAL_LANDFILLED         │    └──────────┬───────────────┘
  │  isTreated=true              │               │
  └──────────────────────────────┘    ┌──────────▼───────────────┐
                                      │ READY_FOR_TREATMENT       │
                                      │ ownedBy: THIRD_PARTY      │
                                      └──────────┬───────────────┘
                                                 │
                              ┌──────────────────┼──────────────────┐
                              ▼                  ▼                  ▼
                        ┌──────────┐      ┌──────────┐      ┌───────────┐
                        │INCINERA- │      │ STERILISE│      │IN_THIRD_  │
                        │TION →    │      │ →RECYCLED│      │PARTY_     │
                        │LANDFILLED│      │isTreated │      │STORAGE    │
                        │isTreated │      │=true     │      │(pending)  │
                        │=true     │      └──────────┘      └───────────┘
                        └──────────┘
                                      ┌──────────────────────────────┐
                               Also:  │ RECYCLED / COLLECTED /       │
                                      │ DISPOSED (context-dependent) │
                                      │ isTreated=true, isDisposed=true│
                                      └──────────────────────────────┘
```

**Transport Status** (separate from waste status):
`REQUESTED` → `IN_TRANSIT` → `HANDED_OVER`

**Ownership chain:**
`HEALTHCARE_FACILITY` → `TRANSPORTER` → `THIRD_PARTY`

---

## 3. Role-by-Role Flows

---

### 3.1 Healthcare Facility Operator
**Platform:** Mobile (primary) | **Navigator:** MainNavigator (5 tabs)

This is the field worker generating waste at the healthcare facility. Their job is to weigh waste, label bags, and initiate treatment or handover to a transporter.

#### Step 1 — Login & View Dashboard
- Opens mobile app → Home screen shows:
  - Waste recap (IoT + manual weighing totals)
  - Recent transactions by status
  - Pending follow-up actions

#### Step 2 — Create Waste Bag (Enter Weight)
Triggered by scanning a QR code label or pressing "Start Scaling".

```
POST /api/v1/mobile/enter-weight
  Body: { wasteBagQrCodeId, weight, weightingMethod, wasteClassificationId, ... }
  Creates: WasteBag with status = IN_TEMPORARY_STORAGE
  Logs: WASTE_BAG_TEMPORARY_STORED audit event
  Publishes: waste_status_update_queue (RabbitMQ)
```

**Weighing methods available:**
- IoT Scale (via Bluetooth/BLE dongle)
- Internet Scale (cloud-connected)
- Manual Entry (requires manager approval)

#### Step 3a — Internal Treatment (if facility has own treatment equipment)
Operator selects waste bags → chooses treatment method:

| Action | Endpoint | Status Set | Scheduled Event |
|---|---|---|---|
| Sterilize (Autoclave) | `POST /api/v1/mobile/waste/follow-up-action` | `STERILIZATION_IN_PROCESS` | → `STERILISED` |
| Incinerate (Pyrolysis) | `POST /api/v1/mobile/waste/follow-up-action` | `INCINERATION_IN_PROCESS` | → `INCINERATED` |
| Internal Landfill | `POST /api/v1/mobile/waste/follow-up-action` | `INTERNAL_LANDFILL_IN_PROCESS` | → `INTERNAL_LANDFILLED` |
| Cold Storage | `POST /api/v1/mobile/waste/follow-up-action` | `IN_COLD_STORAGE` | (stored up to 90 days) |

#### Step 3b — External Transport (hand off to third party)
Operator selects waste bags → selects transporter partner:

```
POST /api/v1/mobile/waste/follow-up-action
  actionType: TRANSPORTER / TRANSPORTER_TREATMENT / TRANSPORTER_LANDFILL /
              TRANSPORTER_RECYCLER / TRANSPORTER_GOVERNMENT / ...
  Status set: READY_FOR_TRANSPORT
  Creates: WasteTransportationExternalGroup
  Scheduled event: WASTE_BAG_FOLLOW_UP_TO_TRANSPORTER_EXTERNAL
```

#### Step 4 — Monitor & View History
```
GET /api/v1/mobile/waste/                  # Follow-up list (own facility)
GET /api/v1/mobile/waste/detail            # Waste bag detail
GET /api/v1/mobile/waste/report            # Summary report
GET /api/v1/mobile/waste/report-waste-status
GET /api/v1/waste/logbook/export           # Export logbook
GET /api/v1/mobile/homepage/               # Home dashboard
GET /api/v1/mobile/homepage/waste-bag-details/:wasteId
GET /api/v1/notification/                  # Notifications
GET /api/v1/notification/count
PATCH /api/v1/notification/:id/read
```

#### Step 5 — Manual Scale (if needed)
If digital scales unavailable, operator submits a manual weighing request:
```
POST /api/v1/manual-scale/                 # Submit manual scale request
  → Manager receives notification to approve
```

---

### 3.2 Healthcare Facility Manager (Admin HF)
**Platform:** Mobile (approvals) + Web (admin)

The HF Manager oversees the facility, approves manual scale requests, confirms disposal paperwork (BAST), and manages partnerships with transporters.

#### Mobile Flow — Manual Scale Approvals

**Home screen is a notification hub**, not a waste recap.

```
GET /api/v1/notification/                  # Pending approvals list
GET /api/v1/notification/type
GET /api/v1/notification/count
PATCH /api/v1/notification/:id/read        # Mark as read
PATCH /api/v1/manual-scale/activate        # Approve / Reject manual scale request
```

#### Web Flow — Partnership Setup (prerequisite for any transport)

Before operators can hand over waste to a transporter, the Manager must set up a partnership:

```
1. GET  /api/v1/partnership/               # View existing partnerships
2. POST /api/v1/partnership/               # Create new partnership with a transporter/treatment entity
3. PUT  /api/v1/partnership/:id            # Update terms
4. POST /api/v1/partner-vehicle/bulk-healthcare  # Register transporter vehicles
5. GET  /api/v1/partnership-vehicle-map/   # View vehicle-partnership mappings
```

#### Web Flow — Print QR Labels (waste bag preparation)

```
GET  /api/v1/qr-code-config/              # Get label format config
POST /api/v1/waste-bag-qrcode/            # Generate QR label batch (print)
```

#### Web Flow — BAST (Disposal Confirmation)

BAST = *Berita Acara Serah Terima* — the formal handover document confirming waste disposal.

```
GET /api/v1/bast/                         # View all BAST records for own facility
PUT /api/v1/bast/confirm                  # Confirm/sign a disposal record
```

#### Web Flow — Monitoring & Reporting

```
GET /api/v1/waste/transactions            # Full transaction log
GET /api/v1/waste/transactions/export     # Export to Excel
GET /api/v1/waste/logbook                 # Logbook summary
GET /api/v1/waste/logbook/export
GET /api/v1/waste/tracking-by-characteristics
GET /api/v1/waste/tracking-by-waste-source
GET /api/v1/dashboard/waste-hierarchy-summary
GET /api/v1/dashboard/summary-activity-entities
GET /api/v1/dashboard/summary-users-activity
```

#### Web Flow — Waste Source Setup

```
GET  /api/v1/waste-source/               # View waste sources (rooms, departments)
POST /api/v1/waste-source/               # Create waste source
PUT  /api/v1/waste-source/:id            # Update
DELETE /api/v1/waste-source/:id          # Remove
```

---

### 3.3 Sanitarian Healthcare Facility
**Platform:** Mobile (field) + Web (audit/reporting)

The Sanitarian is a compliance-focused health officer responsible for ensuring waste handling meets regulations. Their mobile access mirrors the HF Operator; their web access mirrors the HF Manager, with a regional/multi-facility audit lens.

#### Mobile Flow
Identical to **HF Operator** (3.1) — same navigator, same screens:
- Create waste bags, initiate treatment/transport
- View logbook and reports

#### Web Flow (Audit Focus)
Same page access as HF Manager but used for inspection across multiple facilities:

```
GET /api/v1/waste/transactions            # Audit transaction records
GET /api/v1/waste/tracking-by-characteristics
GET /api/v1/waste/transaction-history
GET /api/v1/waste/waste-tracking-all/export
GET /api/v1/dashboard/summary-activity-entities
GET /api/v1/dashboard/summary-users-activity
GET /api/v1/bast/                        # Review disposal confirmations
```

---

### 3.4 Operator Transporter
**Platform:** Mobile (primary) | **Navigator:** OperatorNavigator (2 tabs)

The transporter picks up waste from healthcare facilities and delivers to treatment facilities. Their home screen shows bags with status `TRANSPORTATION_REQUEST_CREATED` or `IN_TRANSIT`.

#### Step 1 — View Pickup Queue
```
GET /api/v1/mobile/waste/                  # Waste bags ready for pickup
GET /api/v1/mobile/homepage/               # Dashboard summary
GET /api/v1/waste-transport-external-group/        # Active transport groups
GET /api/v1/waste-transport-external-group/detail  # Group details
```

#### Step 2 — Scan & Confirm Pickup (Handover from HF)
Transporter arrives at healthcare facility, scans QR codes on waste bags:

```
GET  /api/v1/mobile/scan-qr-code/:id      # Scan individual waste bag

POST /api/v1/waste/handover/transport-external-request
  Body: { wasteBagIds[], transportGroupId }
  Status: TRANSPORTATION_REQUEST_CREATED → IN_TRANSIT
  transportationStatus: HANDED_OVER
  ownedBy: TRANSPORTER
  Scheduled event: WASTE_BAG_HANDOVER_TO_TRANSPORTER_EXTERNAL
```

#### Step 3 — In Transit
Waste bag status is `IN_TRANSIT`. Transporter drives to treatment/disposal facility.

```
PATCH /api/v1/mobile/validate/distance-limit   # Validate within allowed distance
```

#### Step 4 — Deliver to Treatment Facility

```
POST /api/v1/waste/pick-up/transport-external-request
  Body: { wasteBagIds[], treatmentGroupId }
  Status: IN_TRANSIT → HANDOVER_TO_TREATMENT
  Scheduled event: WASTE_BAG_PICKUP_TO_TRANSPORTER_EXTERNAL
  Context-dependent final status:
    needRecycles=true   → RECYCLED (done)
    needGovTransport    → DISPOSED (done)
    needSpecialTransport→ COLLECTED (done)
    else                → HANDOVER_TO_TREATMENT (awaits treatment receipt)
```

#### Step 5 — Monitor
```
GET /api/v1/mobile/waste/detail
GET /api/v1/notification/
PATCH /api/v1/notification/:id/read
```

---

### 3.5 Admin Transporter
**Platform:** Web (management only)

Manages the transporter entity — registers vehicles, operators, and sets up partnerships with healthcare facilities.

```
# Entity setup
GET  /api/v1/entities/                    # View own entity info
PATCH /api/v1/entities/                   # Update entity details

# Partnership management
GET  /api/v1/partnership/                 # View partnerships with HFs
GET  /api/v1/partnership/multiple-transporter  # Transporter-specific view
POST /api/v1/partnership/                 # Propose new partnership
PUT  /api/v1/partnership/:id              # Update terms
DELETE /api/v1/partnership/:id            # End partnership

# Vehicle management
GET  /api/v1/partner-vehicle/             # List vehicles
POST /api/v1/partner-vehicle/bulk-healthcare  # Register vehicles
PUT  /api/v1/partner-vehicle/:id          # Update vehicle info
DELETE /api/v1/partner-vehicle/:id        # Remove vehicle
GET  /api/v1/partner-vehicle/export       # Export vehicle list

# Operator management
GET  /api/v1/users/                       # List operators
PUT  /api/v1/users/:id                    # Update operator

# Monitoring
GET  /api/v1/waste/transaction-history
GET  /api/v1/dashboard/waste-groups/transporter
```

---

### 3.6 Operator Treatment
**Platform:** Mobile (primary) | **Navigator:** OperatorNavigator

Receives waste from transporters and performs the actual treatment (sterilization / incineration). Home screen shows bags with status `READY_FOR_TREATMENT`, `INCINERATION_IN_PROCESS`, `STERILIZATION_IN_PROCESS`.

#### Step 1 — View Treatment Queue
```
GET /api/v1/mobile/homepage/
GET /api/v1/waste-bag-treatment-group/    # Active treatment groups (mobile)
GET /api/v1/mobile/waste/
```

#### Step 2 — Receive Waste from Transporter
Scan waste bags to confirm receipt at treatment facility:

```
POST /api/v1/waste/receiving/treatment-external-request
  Body: { wasteBagIds[], treatmentGroupId }
  Status: HANDOVER_TO_TREATMENT → READY_FOR_TREATMENT
  ownedBy: THIRD_PARTY
  Scheduled event: WASTE_BAG_RECEIVING_TO_TREATMENT_EXTERNAL
```

#### Step 3 — Perform Treatment
After physical treatment is completed, operator reports the result:

```
POST /api/v1/mobile/waste/post-treatment
  Body: { wasteBagIds[], actionType: 'DISINFECTION' | 'PYROLYSIS' }

  DISINFECTION (Autoclave/Sterilize):
    Scheduled event: WASTE_BAG_STERILISED_EXTERNAL_STARTED
    Final status: RECYCLED (isTreated=true, isDisposed=true)

  PYROLYSIS (Incinerate):
    Scheduled event: WASTE_BAG_INCENERATES_EXTERNAL_STARTED
    Final status: LANDFILLED (isTreated=true, isDisposed=true)
```

#### Step 4 — Post-Treatment Follow-Up
```
POST /api/v1/mobile/waste/follow-up-treatment   # Additional treatment actions
GET  /api/v1/mobile/waste/report
GET  /api/v1/notification/
```

---

### 3.7 Operator Landfill
**Platform:** Mobile | **Navigator:** OperatorNavigator

Receives waste at a landfill site. Flow is similar to Operator Treatment but the final state is `LANDFILLED`.

#### Step 1 — View Incoming Queue
```
GET /api/v1/mobile/homepage/              # Shows READY_FOR_TREATMENT items
GET /api/v1/waste-bag-treatment-group/
```

#### Step 2 — Receive & Confirm
```
POST /api/v1/waste/receiving/treatment-external-request
  Status: HANDOVER_TO_TREATMENT → READY_FOR_TREATMENT
  ownedBy: THIRD_PARTY
```

#### Step 3 — Confirm Landfill Disposal
```
POST /api/v1/mobile/waste/post-treatment
  actionType: 'PYROLYSIS'
  Final status: LANDFILLED (isTreated=true, isDisposed=true)
```

---

### 3.8 Operator Recycler
**Platform:** Mobile | **Navigator:** OperatorNavigator

Receives recyclable waste. Flow is identical to Operator Treatment with final state `RECYCLED`.

```
# Same as Operator Treatment flow (3.6)
# Final status: RECYCLED (via DISINFECTION action)
```

---

### 3.9 Operator Specialized Transport / Government Waste Bank
**Platform:** Mobile | **Navigator:** OperatorNavigator

Handles government-managed waste (e.g., radioactive or specialized hazardous material). Pickup flow is the same as Operator Transporter; final status resolves to `COLLECTED` or `DISPOSED`.

```
POST /api/v1/waste/pick-up/transport-external-request
  needGovTransport=true   → DISPOSED
  needSpecialTransport=true → COLLECTED
```

---

### 3.10 Admin Treatment / Admin Landfill / Admin Recycler
**Platform:** Web (management only)

Same pattern as Admin Transporter but for treatment facilities. Manages the treatment entity, registers locations, and sets up partnerships.

```
# Treatment location management
GET  /api/v1/entities/
PATCH /api/v1/entities/
GET  /api/v1/partnership/third-parties
GET  /api/v1/partnership/waste-classification-consumer-thirdparty

# User management
GET  /api/v1/users/
PUT  /api/v1/users/:id

# Monitoring
GET  /api/v1/dashboard/waste-groups/treatment
GET  /api/v1/waste/transaction-history
GET  /api/v1/waste/waste-external/export
```

---

### 3.11 Dinkes Manager / Admin (Local Government)
**Platform:** Web only

Oversight and regulatory monitoring at the city/province level. Read-only access across all facilities in their jurisdiction.

```
# Overview dashboards
GET /api/v1/dashboard/waste-hierarchy-summary
GET /api/v1/dashboard/provinces/:provinceId/waste-hierarchy-summary
GET /api/v1/dashboard/cities/:cityId/waste-hierarchy-summary
GET /api/v1/dashboard/waste-groups/admin-healthcare-facilities
GET /api/v1/dashboard/waste-characteristics-summary
GET /api/v1/dashboard/summary-activity-entities
GET /api/v1/dashboard/summary-activity-entities/export
GET /api/v1/dashboard/summary-users-activity

# Monitoring dashboard
GET /api/v1/dashboard-monitoring/waste-group-summary-chart
GET /api/v1/dashboard-monitoring/waste-characteristics-summary-chart
GET /api/v1/dashboard-monitoring/monthly-waste-bag-summary-chart
GET /api/v1/dashboard-monitoring/province-waste-bag-summary-chart
GET /api/v1/dashboard-monitoring/regency-waste-bag-summary-chart
GET /api/v1/dashboard-monitoring/entity-waste-bag-summary-chart
GET /api/v1/dashboard-monitoring/entity-waste-bag-summary-by-group
GET /api/v1/dashboard-monitoring/entity-waste-bag-summary-by-characteristics
GET /api/v1/dashboard-monitoring/entity-waste-bag-summary-by-characteristics/export

# Transaction audit
GET /api/v1/waste/transactions
GET /api/v1/waste/transactions/export
GET /api/v1/waste/tracking-by-characteristics
GET /api/v1/waste/waste-tracking-all/export
GET /api/v1/bast/
```

> Note: notification trigger endpoints (`trigger-inactive-user`, `trigger-maximum-temporary-storage`, etc.) are **not** wired into the web UI — they run exclusively via scheduled CLI cron jobs. Dinkes receives the resulting notifications but cannot manually trigger them.

---

### 3.12 Super Admin
**Platform:** Web only | **Access:** Everything

Configures the entire system. Key flows that only Super Admin can perform:

```
# Global system setup
GET  /api/v1/global-settings/
POST /api/v1/global-settings/             # Create settings (Super Admin only)
PUT  /api/v1/global-settings/:id          # Update settings

# Waste hierarchy configuration
GET  /api/v1/waste-hierarchy/
POST /api/v1/waste-hierarchy/
PUT  /api/v1/waste-hierarchy/:id
DELETE /api/v1/waste-hierarchy/:id

# Waste classification
GET  /api/v1/waste-classification/
POST /api/v1/waste-classification/
PUT  /api/v1/waste-classification/:id

# Entity management (HFs, third parties, government bodies)
GET  /api/v1/entities/all
PATCH /api/v1/entities/
PUT  /api/v1/entities/:id

# Asset manufacturer/model
GET  /api/v1/asset/
POST /api/v1/asset/
GET  /api/v1/asset-model/
POST /api/v1/asset-model/
PUT  /api/v1/asset-model/:id
DELETE /api/v1/asset-model/:id

# IoT dongle management
GET  /api/v1/asset-dongle/
POST /api/v1/asset-dongle/
DELETE /api/v1/asset-dongle/:assetId

# QR label config
GET  /api/v1/qr-code-config/
POST /api/v1/qr-code-config/
PUT  /api/v1/qr-code-config/:id
DELETE /api/v1/qr-code-config/:id

# User management
GET  /api/v1/users/
PUT  /api/v1/users/:id

# All monitoring & export endpoints (same as Dinkes)
```

---

## 4. Cross-Role Flow: Complete Waste Bag Journey

This is the end-to-end flow combining all roles for the most common scenario: **HF → External Transporter → Treatment Facility**.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 1: SETUP (one-time, before any waste can flow)                        │
│                                                                             │
│ Super Admin                                                                 │
│   • Configure waste hierarchy & classifications                             │
│   • Create entity records (HF, Transporter, Treatment)                      │
│   • Set global settings (distance limits, storage durations)               │
│                                                                             │
│ Admin HF                                                                    │
│   • Configure waste sources (rooms/departments)                             │
│   • Set up QR code label config                                             │
│   • Create partnership with licensed transporter                            │
│   • Register transporter vehicles                                           │
│                                                                             │
│ Admin Transporter                                                           │
│   • Accept partnership                                                      │
│   • Register operators and vehicles                                         │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 2: WASTE GENERATION (daily, at healthcare facility)                   │
│                                                                             │
│ Admin HF / Sanitarian (Web)                                                 │
│   POST /api/v1/waste-bag-qrcode/        # Print QR labels for waste bags   │
│                                                                             │
│ HF Operator (Mobile)                                                        │
│   GET  /api/v1/mobile/scan-qr-code/:id  # Scan QR label                    │
│   POST /api/v1/mobile/enter-weight/     # Weigh & log waste bag            │
│   → Status: IN_TEMPORARY_STORAGE                                            │
│   → Audit trail entry created via RabbitMQ                                  │
│                                                                             │
│   [if manual scale needed]                                                  │
│   POST /api/v1/manual-scale/            # Submit manual scale request       │
│                                                                             │
│ Admin HF (Mobile — approves manual scale)                                   │
│   PATCH /api/v1/manual-scale/activate   # Approve request                  │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 3: STORAGE & PRE-TRANSPORT (at healthcare facility)                   │
│                                                                             │
│ HF Operator (Mobile)                                                        │
│   POST /api/v1/mobile/waste/follow-up-action                               │
│     actionType: TRANSPORTER_TREATMENT (or other partner type)               │
│   → Status: READY_FOR_TRANSPORT                                             │
│   → WasteTransportationExternalGroup created                                │
│   → Scheduled event queued via RabbitMQ                                     │
│                                                                             │
│ Admin HF (Web) — monitors status                                            │
│   GET /api/v1/waste/transactions                                            │
│   GET /api/v1/dashboard/waste-groups/admin-healthcare-facilities            │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 4: TRANSPORT                                                          │
│                                                                             │
│ Operator Transporter (Mobile)                                               │
│   GET  /api/v1/waste-transport-external-group/       # View pickup queue    │
│   GET  /api/v1/mobile/scan-qr-code/:id               # Scan each bag        │
│   POST /api/v1/waste/handover/transport-external-request                   │
│   → Status: TRANSPORTATION_REQUEST_CREATED                                  │
│   → transportationStatus: HANDED_OVER                                       │
│   → ownedBy: TRANSPORTER                                                    │
│                                                                             │
│   [drives to treatment facility]                                            │
│   PATCH /api/v1/mobile/validate/distance-limit       # Check GPS distance   │
│                                                                             │
│   POST /api/v1/waste/pick-up/transport-external-request                    │
│   → Status: IN_TRANSIT → HANDOVER_TO_TREATMENT                             │
│   → ownedBy: TRANSPORTER                                                    │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 5: TREATMENT (at third-party facility)                                │
│                                                                             │
│ Operator Treatment (Mobile)                                                 │
│   GET  /api/v1/waste-bag-treatment-group/            # View incoming queue  │
│   POST /api/v1/waste/receiving/treatment-external-request                  │
│   → Status: READY_FOR_TREATMENT                                             │
│   → ownedBy: THIRD_PARTY                                                    │
│                                                                             │
│   [performs physical treatment]                                             │
│                                                                             │
│   POST /api/v1/mobile/waste/post-treatment                                 │
│     actionType: DISINFECTION → Status: RECYCLED                             │
│     actionType: PYROLYSIS    → Status: LANDFILLED                           │
│   → isTreated=true, isDisposed=true                                         │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ PHASE 6: CONFIRMATION & REPORTING                                           │
│                                                                             │
│ Admin HF (Web)                                                              │
│   GET /api/v1/bast/                     # View disposal record              │
│   PUT /api/v1/bast/confirm              # Sign BAST document                │
│                                                                             │
│ Admin HF / Sanitarian (Web) — export reports                                │
│   GET /api/v1/waste/logbook/export                                          │
│   GET /api/v1/waste/transactions/export                                     │
│   GET /api/v1/waste/waste-tracking-all/export                              │
│                                                                             │
│ Dinkes Manager (Web) — oversight                                            │
│   GET /api/v1/dashboard/summary-activity-entities                          │
│   GET /api/v1/dashboard-monitoring/entity-waste-bag-summary-by-group       │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. RACI Matrix

**Key:**
- **R** = Responsible (performs the action)
- **A** = Accountable (approves / owns the outcome)
- **C** = Consulted (provides input or information)
- **I** = Informed (notified of outcome)

| Activity | Super Admin | Admin HF | Operator HF | Sanitarian | Admin Transporter | Operator Transporter | Operator Treatment | Admin Treatment | Dinkes |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **SETUP** |
| Configure waste hierarchy & classifications | R/A | I | — | — | — | — | — | — | I |
| Create entity records (HF, 3rd party, gov) | R/A | — | — | — | — | — | — | — | — |
| Set global settings (distance, storage duration) | R/A | C | — | — | — | — | — | — | — |
| Create waste sources (rooms/departments) | I | R/A | C | C | — | — | — | — | — |
| Configure QR label format | R/A | R | — | — | — | — | — | — | — |
| Set up partnership (HF ↔ Transporter) | I | R/A | — | C | C | — | — | — | — |
| Register transport vehicles | I | C | — | — | R/A | — | — | — | — |
| Register treatment locations | I | — | — | — | — | — | — | R/A | — |
| **WASTE GENERATION** |
| Print QR bag labels | I | R/A | C | C | — | — | — | — | — |
| Weigh & create waste bag | I | A | R | R | — | — | — | — | — |
| Submit manual scale request | I | A | R | R | — | — | — | — | — |
| Approve manual scale request | I | R/A | I | I | — | — | — | — | — |
| **INTERNAL TREATMENT** |
| Initiate sterilization / incineration | I | A | R | R | — | — | — | — | I |
| Confirm internal treatment complete | I | A | R | R | — | — | — | — | I |
| Initiate cold storage | I | A | R | R | — | — | — | — | — |
| Internal landfill | I | A | R | R | — | — | — | — | I |
| **EXTERNAL TRANSPORT** |
| Request external pickup (follow-up action) | I | A | R | R | I | — | — | — | — |
| Scan & confirm pickup at HF | — | I | I | I | A | R | — | — | — |
| Transport waste (in transit) | — | I | — | — | A | R | — | — | — |
| Deliver to treatment facility | — | I | — | — | A | R | I | I | — |
| **TREATMENT (3RD PARTY)** |
| Receive waste at treatment facility | — | I | — | — | I | I | R | A | — |
| Perform treatment (autoclave/incinerate) | — | I | — | — | — | — | R | A | I |
| Confirm final disposal status | — | I | — | — | — | — | R | A | I |
| **DISPOSAL CONFIRMATION** |
| View BAST records | I | R | C | C | — | — | — | — | I |
| Confirm / sign BAST document | I | R/A | — | C | — | — | I | — | I |
| **MONITORING & REPORTING** |
| View own facility dashboard | I | R | R | R | — | — | — | — | — |
| View regional/province dashboard | I | I | — | C | — | — | — | — | R |
| Export transaction reports | I | R | C | R | — | — | — | — | R |
| View audit trail (read-only endpoint) | I | R | C | R | — | — | — | — | R |
| Monitor waste in transit (tracking) | I | R | I | R | R | R | R | R | I |
| View national-level dashboard | I | — | — | — | — | — | — | — | R |
| **NOTIFICATIONS** |
| Receive waste status notifications | I | R | R | R | R | R | R | R | R |
| Trigger inactivity notifications | A | I | — | — | — | — | — | — | R |
| Trigger over-storage alerts | A | I | I | I | — | — | — | — | R |

---

## 6. Mobile App Screen Map by Role

| Screen | HF Operator | HF Manager | Sanitarian | Operator Transporter | Operator Treatment | Operator Landfill |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Home — Waste Recap | ✅ | — | ✅ | — | — | — |
| Home — Notification Hub | — | ✅ | — | — | — | — |
| Home — Pickup Queue | — | — | — | ✅ | — | — |
| Home — Treatment Queue | — | — | — | — | ✅ | ✅ |
| Scanner / QR Scan | ✅ | — | ✅ | ✅ | ✅ | ✅ |
| Enter Weight | ✅ | — | ✅ | — | — | — |
| Follow-Up Action (internal tx) | ✅ | — | ✅ | — | — | — |
| Handover / Pickup Confirm | — | — | — | ✅ | — | — |
| Receive at Treatment | — | — | — | — | ✅ | ✅ |
| Post-Treatment Report | — | — | — | — | ✅ | ✅ |
| Logbook / Waste Recap tab | ✅ | — | ✅ | — | — | — |
| Notifications tab | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Manual Scale Approve | — | ✅ | — | — | — | — |
| Settings / Profile | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

---

## 7. Web App Page Access by Role

| Page / Feature | Super Admin | Admin HF | Sanitarian | Admin Transporter | Admin Treatment | Dinkes |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Waste Hierarchy Config | ✅ | — | — | — | — | — |
| Waste Classification Config | ✅ | — | — | — | — | — |
| Waste Sources | ✅ | ✅ | ✅ | — | — | — |
| Print QR Labels | ✅ | ✅ | ✅ | — | — | — |
| Transaction Log | ✅ | ✅ | ✅ | — | — | ✅ |
| Tracking (real-time) | ✅ | ✅ | ✅ | — | — | ✅ |
| Logbook | ✅ | ✅ | ✅ | — | — | ✅ |
| Transaction Monitoring | ✅ | ✅ | ✅ | — | — | ✅ |
| BAST (Disposal Confirm) | ✅ | ✅ | ✅ | — | — | ✅ |
| Manual Scale Requests | ✅ | ✅ | — | — | — | — |
| User Activity Audit | ✅ | ✅ | ✅ | — | — | ✅ |
| Entity Management | ✅ | — | — | — | — | — |
| Partnership Management | ✅ | ✅ | ✅ | ✅ | ✅ | — |
| Vehicle Management | ✅ | — | — | ✅ | — | — |
| Treatment Location | ✅ | — | — | — | ✅ | — |
| Healthcare Asset | ✅ | ✅ | ✅ | — | — | — |
| Asset Manufacturer/Model | ✅ | — | — | — | — | — |
| IoT Dongle (Scale) | ✅ | — | — | — | — | — |
| User Management | ✅ | — | — | ✅ | ✅ | — |
| Global Settings | ✅ | — | — | — | — | — |
| QR Code Config | ✅ | ✅ | — | — | — | — |
| Dashboard (own scope) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Dashboard (regional) | ✅ | — | — | — | — | ✅ |
| Monitoring Charts | ✅ | ✅ | ✅ | — | — | ✅ |
