// ch4_sys_design.js - Chapter IV: System Design & Architectural Modeling (Calibrated for Exact 80-Page Budget)
module.exports = {
  getChapter4Markdown() {
    return `### CHAPTER IV: SYSTEM DESIGN & ARCHITECTURAL MODELING

#### 4.1 Overall Architectural Framework

**Smart PDS (FlowSlot)** was architected as a high-performance, decoupled, multi-tiered distributed software ecosystem combining Model-View-Controller (MVC) principles with an Event-Driven Architecture (EDA) and a Service-Oriented Microservices Architecture (SOA).

The system decomposes into five distinct logical and operational tiers:
1. **Presentation Tier (Multi-Portal PWA Interfaces)**: Client-facing Progressive Web Applications tailored for each stakeholder group: the *Citizen Booking & Wallet Portal*, *FPS Dealer Management Console*, *Civil Supplies Department Governance Console*, and *Public TV Display HUD Terminal*.
2. **Networking, Gateway & Security Tier**: Manages static HTTP asset routing, Cross-Origin Resource Sharing (CORS) security headers, TLS 1.3 encryption, Express middleware rate-limiting, and outbound REST integrations with telephony gateways (Twilio SMS).
3. **Application Engine Tier (Node.js & Express Real-Time Core)**: The central coordination hub executing REST API endpoints, orchestrating atomic slot reservations, enforcing concurrency throttling, computing HMAC-SHA256 signatures, and driving persistent WebSocket event broadcasts via Socket.IO.
4. **Machine Learning Microservice Tier (Flask Predictive Engine)**: Autonomous REST microservice executing Scikit-Learn Random Forest ensemble pipelines to classify demographic vectors into statutory NFSA entitlement tiers and calculate legal commodity quotas across multiple states.
5. **Database & Persistence Tier (Cloud Supabase PostgreSQL)**: Enterprise-grade relational data persistence enforcing ACID transaction isolation, Row-Level Security (RLS) policies, foreign key integrity, and sub-millisecond query execution on B-tree indexed fields.

*(Insert Figure 4.1: System Block Diagram (Multi-Tier Interaction Architecture))*

As illustrated in Figure 4.1, client interfaces communicate with the Node.js application server via asynchronous HTTP/HTTPS REST requests for transactional operations (such as login and slot booking) and full-duplex WebSocket TCP connections (RFC 6455) for instantaneous token updates. The application engine communicates with the Flask ML microservice over an internal high-speed HTTP loopback channel, interacts with Supabase PostgreSQL via connection-pooled SQL queries, and triggers automated SMS notifications through the Twilio gateway.

*(Insert Figure 4.2: Overall Multi-Layered Software Architecture Diagram))*

Figure 4.2 delineates the separation of concerns: incoming requests pass through security and parser middleware, enter specialized route controllers (\`/api/bookings\`, \`/api/login\`, \`/api/admin/stock\`), trigger business logic services (concurrency throttling, cryptographic hashing, SMS dispatch), and synchronize state across the database and real-time WebSocket rooms.

---

#### 4.2 Detailed Modular Design & Component Interactions

##### 4.2.1 Beneficiary Authentication & 12-Digit Ration Card Validation Module
Governs citizen access to welfare entitlements. Operating within \`Frontend/main.js\` and \`Frontend/customer-login.html\`, a client-side DOM interceptor binds to \`keydown\`, \`paste\`, and \`input\` events, stripping non-numeric characters, restricting string length strictly to 12 digits, and maintaining a real-time counter badge. On the backend (\`Backend/server.js\` under \`/api/login\`), incoming identifiers are verified against the regex \`^[0-9]{12}$\`. An automated demo credential switcher populates authenticated profiles across AP, TG, and TN for instant testing.

##### 4.2.2 Real-Time Slot Reservation & Concurrency Throttling Engine
Operating under \`app.post('/api/bookings')\`, the engine manages eight 1-hour booking windows daily (9:00 AM – 5:00 PM). It executes an atomic validation pipeline:
1. *Eligibility Verification*: Ensures the card has no active reservation in the current calendar month.
2. *Capacity Throttling*: Evaluates existing reservations, strictly capping each window at $C_{\\text{max}} = 30$ beneficiaries.
3. *Sequential Token Allocation*: Computes integer token $T = N_{\\text{existing}} + 1$, ensuring non-overlapping tokens.

##### 4.2.3 AI-Driven Ration Card Classification & NFSA Quota Engine
Operating as an autonomous microservice in \`ml_api.py\` on port 5001, the engine processes an 8-dimensional feature vector:
$$\\mathbf{x} = [\\text{district}, \\text{family\\_members}, \\text{monthly\\_income}, \\text{rice\\_quota}, \\text{wheat\\_quota}, \\text{sugar\\_quota}, \\text{gas\\_connection}, \\text{status}]$$
The microservice executes a pre-trained Scikit-Learn Random Forest ensemble (\`ration_model.pkl\`). It maps categorical text fields using persistent LabelEncoders equipped with a safe transformation fallback (\`safe_transform()\`). The predicted classification (AAY, PHH, NPHH, FSC, Rice Card) dynamically triggers state-specific statutory commodity calculations:
- *Antyodaya Anna Yojana (AAY)*: Fixed 35 kg Rice, 5 kg Wheat, 1 kg Fortified Sugar.
- *Priority Household (PHH)*: $5 \\text{ kg} \\times N_{\\text{members}}$ Rice, 2 kg Wheat, 1 kg Sugar.
- *State Rice Cards (AP, TG, TN)*: State welfare quotas with subsidized fuel allocations.

*(Insert Figure 4.11: Machine Learning Classification Pipeline & Decision Tree Architecture))*

##### 4.2.4 Cryptographic Verification & Anti-Tamper Digital QR Slip Generator
Implemented in \`calculateHash(data)\`, the module computes a Keyed-Hash Message Authentication Code using SHA-256 (HMAC-SHA256) under NIST FIPS PUB 180-4:
$$\\text{Signature} = \\text{HMAC-SHA256}\\Big(K_{\\text{secret}}, \\; \\text{CardNo} \\parallel \\text{Date} \\parallel \\text{Slot} \\parallel \\text{Token} \\parallel \\text{Timestamp}\\Big)$$
The resulting 64-character hexadecimal digest is combined with the booking payload into a serialized JSON string rendered into a high-density, error-correcting QR code slip via \`qrcode.min.js\`. When the citizen presents the slip, the dealer scans the QR code via webcam; the server recomputes the HMAC hash and returns instant mathematical verification in under 2 seconds.

*(Insert Figure 4.12: Cryptographic Token Signature Generation and QR Verification Workflow))*

##### 4.2.5 FPS Real-Time Stock Inventory & Dispensation Ledger
Governed by \`app.get('/api/admin/stock')\` and \`app.post('/api/admin/stock')\`, the module manages the \`inventory_items\` and \`stock_transactions\` tables in PostgreSQL. When a beneficiary's token is redeemed, the commodity balance is decremented within an atomic transaction:
$$\\text{Stock}_{\\text{new}}(c) = \\text{Stock}_{\\text{current}}(c) - Q_{\\text{entitled}}(c)$$
If any balance falls below the critical threshold ($200 \\text{ kg}$), the system triggers visual amber warning badges on the dealer dashboard and initiates a restock requisition.

##### 4.2.6 Civil Supplies Department & Multi-State Governance Console
Implemented in \`Frontend/gov.html\` and \`Frontend/gov.js\`, this portal allows government officials to inspect district-level stock aggregates across Andhra Pradesh (16 districts), Telangana (10 districts), and Tamil Nadu (14 districts). Officials can create and dispatch truck consignments, track transit statuses, detect anomalous inventory drops indicative of diversion, and review real-time throughput metrics.

##### 4.2.7 Progressive Web App (PWA) Offline Resilient Outbox Module
The service worker (\`Frontend/sw.js\`) implements a Cache-First strategy for static assets. API requests generated while offline are intercepted and written to an IndexedDB outbox store. When the browser detects an \`online\` event, the service worker replays queued outbox transactions to the Node.js server automatically, guaranteeing zero data loss.

##### 4.2.8 CCTV Crowd Density & Queue Video Monitoring Engine
Embedded within \`Frontend/admin.html\`, this component renders a widescreen CCTV HUD monitor equipped with an active digital clock, FPS channel selector, and crowd density indicators (Normal, Moderate, Congested). If crowd density spikes, the dealer can trigger broadcast warnings or adjust token calling speed.

*(Insert Figure 4.10: End-to-End User Flow Across Citizen, Admin, and TV Display Portals))*

---

#### 4.3 Database Schema Design & Relational Modeling

Data persistence and referential integrity are managed by a Supabase PostgreSQL relational database instance normalized to Third Normal Form (3NF).

*(Insert Figure 4.9: Entity Relationship (ER) Diagram of Database Relational Schemas))*

As illustrated in Figure 4.9, the primary entities comprise \`fps_stores\`, \`users\`, \`bookings\`, \`inventory_items\`, \`stock_transactions\`, and \`sms_notifications\`. A one-to-many relationship links an FPS store to its assigned beneficiaries and inventory ledgers.

##### Table 4.1: Data Dictionary: \`bookings\` Table Schema

| Column Name | Data Type | Constraints & Keys | Description & Invariants |
| :--- | :--- | :--- | :--- |
| **id** | BIGSERIAL | PRIMARY KEY, NOT NULL | Unique auto-incrementing integer booking identifier. |
| **card_number** | VARCHAR(12) | NOT NULL, INDEXED (B-tree) | 12-digit numeric ration card number of beneficiary. |
| **customer_name** | VARCHAR(100) | NOT NULL | Full name of beneficiary / head of household. |
| **phone** | VARCHAR(15) | NOT NULL | Mobile phone number for SMS notification dispatch. |
| **slot_date** | DATE | NOT NULL, INDEXED (B-tree) | Scheduled calendar date of commodity collection. |
| **slot_time** | VARCHAR(20) | NOT NULL | 1-hour collection window (e.g., "09:00 - 10:00"). |
| **token_number** | INTEGER | NOT NULL | Sequential integer queue token assigned for the slot. |
| **status** | VARCHAR(20) | DEFAULT 'Booked', CHECK | Transaction status ('Booked', 'Completed', 'Cancelled'). |
| **crypto_hash** | VARCHAR(64) | NOT NULL | 64-character HMAC-SHA256 digital signature digest. |
| **created_at** | TIMESTAMPTZ | DEFAULT NOW() | Timestamp of booking creation. |

##### Table 4.2: Data Dictionary: \`inventory_items\` Table Schema

| Column Name | Data Type | Constraints & Keys | Description & Invariants |
| :--- | :--- | :--- | :--- |
| **id** | BIGSERIAL | PRIMARY KEY, NOT NULL | Unique inventory item identifier. |
| **commodity_name** | VARCHAR(50) | NOT NULL, UNIQUE | Name of commodity ('Rice', 'Wheat', 'Sugar', 'Kerosene'). |
| **quantity_kg** | NUMERIC(10, 2) | NOT NULL, CHECK ($\ge 0$) | Current real-time available stock balance in shop. |
| **unit** | VARCHAR(10) | NOT NULL | Unit of measurement ('kg', 'litres'). |
| **threshold_kg** | NUMERIC(10, 2) | DEFAULT 200.00 | Minimum stock balance triggering low-stock alerts. |
| **last_updated** | TIMESTAMPTZ | DEFAULT NOW() | Timestamp of most recent stock adjustment or receipt. |

##### Table 4.3: Data Dictionary: \`stock_transactions\` Table Schema

| Column Name | Data Type | Constraints & Keys | Description & Invariants |
| :--- | :--- | :--- | :--- |
| **id** | BIGSERIAL | PRIMARY KEY, NOT NULL | Unique transaction record identifier. |
| **booking_id** | BIGINT | FOREIGN KEY $\\rightarrow$ \`bookings(id)\` | Reference to redeemed booking slip (NULL if shipment). |
| **commodity_name** | VARCHAR(50) | NOT NULL | Commodity dispensed or received. |
| **quantity_delta** | NUMERIC(10, 2) | NOT NULL | Quantity change (negative for sale, positive for restock). |
| **transaction_type**| VARCHAR(20) | CHECK IN ('Dispensation', 'Restock', 'Adjustment') | Type of stock movement. |
| **created_at** | TIMESTAMPTZ | DEFAULT NOW() | Timestamp of transaction logging. |

##### Table 4.4: Data Dictionary: \`sms_notifications\` Table Schema

| Column Name | Data Type | Constraints & Keys | Description & Invariants |
| :--- | :--- | :--- | :--- |
| **id** | BIGSERIAL | PRIMARY KEY, NOT NULL | Unique notification record identifier. |
| **booking_id** | BIGINT | FOREIGN KEY $\\rightarrow$ \`bookings(id)\` | Reference to corresponding booking record. |
| **recipient_phone** | VARCHAR(15) | NOT NULL | Mobile number SMS was dispatched to. |
| **message_body** | TEXT | NOT NULL | Complete plain text message content. |
| **dispatch_channel**| VARCHAR(20) | NOT NULL | Delivery channel ('Twilio_Live', 'Mock_Fallback'). |
| **status** | VARCHAR(20) | DEFAULT 'Dispatched' | Delivery status ('Dispatched', 'Failed', 'Delivered'). |
| **created_at** | TIMESTAMPTZ | DEFAULT NOW() | Timestamp of message dispatch. |

##### Table 4.5: Data Dictionary: \`fps_stores\` Table Schema

| Column Name | Data Type | Constraints & Keys | Description & Invariants |
| :--- | :--- | :--- | :--- |
| **id** | BIGSERIAL | PRIMARY KEY, NOT NULL | Unique Fair Price Shop identifier. |
| **fps_code** | VARCHAR(20) | NOT NULL, UNIQUE, INDEXED | Statutory government FPS license registration code. |
| **dealer_name** | VARCHAR(100) | NOT NULL | Licensed dealer legal operator name. |
| **state** | VARCHAR(50) | NOT NULL | State jurisdiction ('Andhra Pradesh', 'Telangana', 'Tamil Nadu'). |
| **district** | VARCHAR(50) | NOT NULL, INDEXED | Administrative district location. |
| **assigned_cards** | INTEGER | DEFAULT 0 | Total registered ration card households assigned to shop. |
| **created_at** | TIMESTAMPTZ | DEFAULT NOW() | Record creation timestamp. |

---

#### 4.4 User Interface Architecture & Wireframe Walkthrough

The user interface adheres to the **W3C Web Content Accessibility Guidelines (WCAG 2.1 AA)**. It prioritizes clear visual affordances, high-contrast typography, large touch targets ($\ge 48 \times 48$ px), and zero navigational ambiguity:
- **Public Landing Portal (\`index.html\`)**: Features real-time impact counters, system highlights, persistent multi-lingual switcher, and direct portal navigation cards.
- **Citizen Booking Flow (\`customer-login.html\` & \`booking.html\`)**: 12-digit authentication with dynamic numeric counters, summary entitlement cards, and interactive calendar slot grids color-coded by remaining capacity (green: high, amber: low, red: full).
- **Digital Ration Wallet (\`dashboard.html\`)**: Displays large bold token numbers, collection window guidelines, and dynamic anti-tamper QR code slips.
- **FPS Dealer Console (\`admin.html\` & \`admin-stock.html\`)**: Single-click token incrementing, webcam QR scanner, real-time stock gauges, and an integrated CCTV crowd monitor HUD.
- **Public TV Display (\`tokens.html\`)**: Full-screen 72pt numeric display showing the currently serving token in emerald green, upcoming token carousels, and audio voice announcements.

---

#### 4.5 UML Unified Modeling & Formal Architectural Diagrams

##### 4.5.1 UML Use Case Diagram
*(Insert Figure 4.3: UML Use Case Diagram for Multi-Role PDS Stakeholders))*

Figure 4.3 models actor interactions: Beneficiaries trigger authentication, slot booking, and QR wallet downloads; Dealers trigger token calling, QR verification, and stock decrements; Civil Supplies Officers monitor regional stocks and consignment dispatches; the System Engine executes cryptographic hashing, WebSocket broadcasts, and SMS dispatches.

##### 4.5.2 UML Class Diagram
*(Insert Figure 4.4: UML Class Diagram with Data Models and Controller Classes))*

Figure 4.4 specifies domain entities (\`Booking\`, \`User\`, \`InventoryItem\`, \`Store\`), controllers (\`BookingController\`, \`StockController\`), service singletons (\`CryptoService\`, \`SmsService\`), and the real-time \`SocketServer\`.

##### 4.5.3 UML Sequence Diagrams
*(Insert Figure 4.5: UML Sequence Diagram (Slot Booking, Verification & Dispensation))*

Figure 4.5 details the sequential message trace: Citizen booking triggers capacity verification, HMAC-SHA256 signing, database commit, SMS dispatch, and WebSocket broadcast. Counter redemption validates the QR hash, decrements inventory atomically, marks status \`Completed\`, and pushes live state updates.

##### 4.5.4 UML Activity Diagrams
*(Insert Figure 4.6: UML Activity Diagram (Beneficiary Reservation & Verification Workflows))*

Figure 4.6 traces the citizen booking and dealer redemption workflows, modeling decision forks for capacity caps, offline network states, and verification fallbacks.

##### 4.5.5 Data Flow Diagrams (DFD Level 0 & Level 1)
*(Insert Figure 4.7: Data Flow Diagram (DFD) – Level 0 Context Diagram))*

Figure 4.7 illustrates the high-level Context Diagram (Level 0), showing external entities exchanging inputs (credentials, bookings, restock orders) and outputs (token slips, stock alerts, reports) with FlowSlot.

*(Insert Figure 4.8: Data Flow Diagram (DFD) – Level 1 Detailed Process Decomposition))*

Figure 4.8 decomposes the system into six Level 1 processes: *1.0 Authenticate*, *2.0 Schedule Slot*, *3.0 Execute ML Quota*, *4.0 Compute Crypto Signatures*, *5.0 Manage Stock*, and *6.0 Stream WebSockets & SMS*, mapping data flows into persistent data stores.
`;
  }
};
