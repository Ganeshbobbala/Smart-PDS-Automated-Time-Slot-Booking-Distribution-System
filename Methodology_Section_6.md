# 6 Methodology

This section details the system architecture, mathematical formulations, and modular design of the **Smart PDS: Automated Time-Slot Booking & Distribution System**. The system integrates a client-side Progressive Web Application (PWA), a real-time Node.js backend server with Supabase database persistence, and an AI-driven Flask microservice for ration card prediction using ensemble machine learning.

---

## 6.1 Block Diagram

The block diagram below describes the multi-tier system architecture, depicting the flow of data and control signals between the client interface, backend server, database, and machine learning model service:

```mermaid
graph TD
    %% Tiers Definition
    subgraph Client_Tier [Client Tier - PWA]
        UI[HTML5/CSS3 Booking & Admin UI]
        JS[Client Controller main.js]
        SW[Service Worker sw.js]
        LS[(Local Cache LocalStorage)]
    end

    subgraph Backend_Server_Tier [Backend Server Tier - Node.js]
        Express[Express.js REST API]
        SIO[Socket.IO Real-Time Engine]
        Crypto[SHA-256 Crypto Hashing Engine]
    end

    subgraph Database_Tier [Cloud Database Tier]
        Supabase[(Supabase PostgreSQL Database)]
    end

    subgraph AI_Microservice_Tier [AI & Machine Learning Tier]
        Flask[Flask API Server ml_api.py]
        RF[Random Forest Classifier ration_model.pkl]
        Enc[Label Encoders .pkl]
    end

    %% Data Flows
    UI -->|1. Booking / Login Request| JS
    JS -->|Fallback Offline Cache| LS
    JS <-->|Service Worker Network Intercept| SW
    JS -->|2. HTTP POST / WebSocket Connection| Express
    Express <-->|3. Real-Time Socket Connection| SIO
    Express -->|4. Request Prediction| Flask
    Flask -->|Run Categorical Transform| Enc
    Enc -->|Transformed Feature Vector| RF
    RF -->|5. Predict Card Type AAY/PHH/NPHH| Flask
    Flask -->|6. Return Predicted Card Type| Express
    Express -->|7. Generate Booking Hash| Crypto
    Express -->|8. Insert Record| Supabase
    Supabase -->|9. Insert Status Confirmation| Express
    SIO -->|10. Broadcast New Slot Availability| JS
    JS -->|11. Dynamically Update UI / LocalStorage| UI
```

### Components Description:
1. **Client Tier (PWA)**: A Progressive Web Application providing responsive user interfaces for beneficiaries, administrators, and civil supplies departments. Offline availability is handled via service worker caching (`sw.js`) and local storage cache synchronizations.
2. **Server Tier**: A Node.js application running on Express which manages REST API requests, coordinates transaction states, calculates cryptographic security hashes, and establishes full-duplex WebSocket connections via Socket.IO.
3. **Database Tier**: A Supabase PostgreSQL cloud instance containing tables for `User`, `Booking`, and `Stock`. Real-time event propagation synchronizes live inventory and slot counters.
4. **AI & Machine Learning Tier**: A Python Flask microservice exposing a `/predict` API endpoint. It unpickles the trained Random Forest model and label encoders to predict ration card classification types based on socio-economic household inputs.

---

## 6.2 Modules as per Project

### 6.2.1 Data Collection & Preprocessing

#### A. Dataset and Data Collection Details
The system utilizes socio-economic demographic data from PDS (Public Distribution System) household registries to train the classification models. The dataset features represent key metrics used by government departments to assign subsidies and allocate commodities:

| Attribute | Data Type | Description / Categories |
| :--- | :--- | :--- |
| `district` | Categorical (String) | Geographic region (e.g., Chennai, Coimbatore, Madurai, Salem, Trichy) |
| `family_members` | Quantitative (Integer) | Total count of family members residing in the household |
| `monthly_income` | Quantitative (Float) | Net household monthly income (INR) |
| `rice_quota_kg` | Quantitative (Float) | Monthly rice quota allocation in kilograms |
| `wheat_quota_kg` | Quantitative (Float) | Monthly wheat quota allocation in kilograms |
| `sugar_quota_kg` | Quantitative (Float) | Monthly sugar quota allocation in kilograms |
| `gas_connection` | Categorical (String) | Active domestic LPG cylinder connection status (`Yes` or `No`) |
| `status` | Categorical (String) | Administrative status of the ration account (`Active` or `Inactive`) |
| **`card` (Target)** | Categorical (String) | Target class of PDS Card: `AAY` (Antyodaya Anna Yojana), `PHH` (Priority Household), `NPHH` (Non-Priority Household) |

#### B. Preprocessing Techniques
Data preprocessing ensures clean, standardized input data for training and live inference. The following preprocessing pipelines are applied:

1. **Categorical Variable Encoding**: String labels cannot be directly processed by machine learning algorithms. We apply **Label Encoding** using $k$-class mappings where categorical strings are mapped to integers in range $[0, k-1]$.
   
   $$\text{Let } S = \{s_1, s_2, \dots, s_k\} \text{ be the set of unique categories, the mapping function } E(s) \text{ is defined as:}$$
   
   $$E(s_i) = i \quad \forall i \in \{0, 1, \dots, k-1\}$$
   
   *For example:*
   * `gas_connection`: $\text{No} \rightarrow 0, \text{Yes} \rightarrow 1$
   * `status`: $\text{Active} \rightarrow 0, \text{Inactive} \rightarrow 1$
   * `district`: $\text{Chennai} \rightarrow 0, \text{Coimbatore} \rightarrow 1, \text{Madurai} \rightarrow 2, \text{Salem} \rightarrow 3, \text{Trichy} \rightarrow 4$
   * `card` (target): $\text{AAY} \rightarrow 0, \text{NPHH} \rightarrow 1, \text{PHH} \rightarrow 2$

2. **Run-Time Input Normalization & Fallbacks**: During live API operations, missing values or unstructured text input are normalized. If string values do not match existing encoder indices exactly, a case-insensitive lookup is performed. If a completely missing or corrupt value is received, median defaults are imputed:
   
   $$\tilde{x}_{\text{income}} = 5000 \text{ INR}, \quad \tilde{x}_{\text{family}} = 3 \text{ members}, \quad \tilde{x}_{\text{gas}} = \text{Yes}$$

---

### 6.2.2 Feature Extraction

Feature extraction is the process of converting the validated user profile dictionary into an ordered numerical feature vector suitable for mathematical evaluation in the classifier. 

#### Feature Extraction Algorithmic Flow
The process extracts continuous variables and passes categorical tokens through the serialized `LabelEncoder` objects:

```python
def extract_and_transform_features(user_data, label_encoders):
    # Extract continuous variables
    family_members = int(user_data.get("family_members", 3))
    monthly_income = float(user_data.get("monthly_income", 5000))
    rice_quota = float(user_data.get("rice_quota_kg", 25))
    wheat_quota = float(user_data.get("wheat_quota_kg", 10))
    sugar_quota = float(user_data.get("sugar_quota_kg", 2))
    
    # Safely transform categorical variables
    def safe_encode(encoder, value, fallback):
        cleaned_val = str(value).strip().lower()
        # Direct exact match check
        if value in encoder.classes_:
            return encoder.transform([value])[0]
        # Case-insensitive checks
        for c in encoder.classes_:
            if str(c).lower() == cleaned_val:
                return encoder.transform([c])[0]
        # Return fallback value transform
        return encoder.transform([fallback])[0]

    district_encoded = safe_encode(label_encoders["district"], user_data.get("district"), "Chennai")
    gas_encoded = safe_encode(label_encoders["gas_connection"], user_data.get("gas_connection"), "Yes")
    status_encoded = safe_encode(label_encoders["status"], user_data.get("status"), "Active")

    # Combine into unified 8-dimensional feature vector X
    X = [
        district_encoded,
        family_members,
        monthly_income,
        rice_quota,
        wheat_quota,
        sugar_quota,
        gas_encoded,
        status_encoded
    ]
    return X
```

For any incoming inference payload $u$, the feature extraction function outputs:

$$X = [x_1, x_2, x_3, x_4, x_5, x_6, x_7, x_8]^T \in \mathbb{R}^8$$

---

### 6.2.3 Classification

The prediction of the ration card class (`AAY`, `PHH`, `NPHH`) is modeled as a multi-class supervised classification problem. The machine learning model deployed is the **Random Forest Classifier**.

#### A. Random Forest Classifier Algorithm
Random Forest is an ensemble learning method that constructs a multitude of decision trees during training and outputs the mode of the classes predicted by individual trees.

1. **Bootstrap Aggregating (Bagging)**: Given a training set $D$ of size $N$, the algorithm generates $B$ bootstrap samples $D_b$ (where $b = 1, \dots, B$) by sampling $D$ uniformly with replacement.
2. **Random Subspace (Feature Bagging)**: For each bootstrap sample, a decision tree $T_b$ is grown. At each node split during the construction of the tree, only a random subset of features $m$ is selected from the total $M$ features (where $M = 8$). Typically, $m = \sqrt{M} \approx 2$ or $3$ features. This reduces correlation between trees, lowering overall ensemble variance.
3. **Splitting Metric**: Split points are selected by minimizing the Gini Impurity $I_G$ at node $t$:

   $$I_G(t) = 1 - \sum_{i=1}^{C} p(i|t)^2$$

   Where $p(i|t)$ is the fraction of samples belonging to class $i$ at node $t$, and $C = 3$ is the number of target classes. The Information Gain $\Delta I$ for a split at threshold $\theta$ is maximized:

   $$\Delta I = I_G(parent) - \frac{N_{left}}{N} I_G(left) - \frac{N_{right}}{N} I_G(right)$$

4. **Ensemble Inference (Voting)**:
   For an incoming feature vector $X$, predictions from all $B$ decision trees are computed. The final classified ration card type $\hat{y}$ is obtained by majority vote:

   $$\hat{y} = \text{argmax}_{c \in \{0, 1, \dots, C-1\}} \sum_{b=1}^{B} I\left(T_b(X) = c\right)$$

   Where $I(\cdot)$ is the indicator function. The resulting integer is mapped back to its categorical label (e.g. `PHH`, `AAY`, `NPHH`) via the inverse transformation of `le_card.pkl`.

---

### 6.2.4 Real-Time Slot Booking Engine & Concurrency Control

This module governs booking operations, preventing double-bookings and maintaining immediate updates of available slots across all active users.

1. **Socket.IO Real-Time Channels**: Instead of client polling, the system uses full-duplex TCP connections over WebSockets. Active frontends listen to channels:
   * `new-booking`: Emits newly created slots to disable them instantly on other screens.
   * `status-changed`: Relays token lifecycle shifts (e.g., booked $\rightarrow$ claimed, rescheduled, or cancelled).
2. **Double-Booking Prevention**: When a user selects a date $d$ and time slot $t$, the application server executes a transaction check. The server checks the existing records in the database:
   
   $$\text{If } \exists \, B_i \in \text{Bookings} \text{ where } B_i.\text{date} = d \land B_i.\text{time} = t \land B_i.\text{status} = \text{"booked"}$$
   
   The server aborts the transaction and returns an error (`409 Conflict`), updating the client UI to render the slot as disabled.
3. **Priority Queue Assignment**: The booking route checks user metadata for age eligibility (`age >= 60`) or high-priority socio-economic markers (`isPriority` flag). Priority bookings bypass standard queue wait periods during stock collection, displaying at the top of admin dashboards.

---

### 6.2.5 Cryptographic Verification Module (SHA-256 Hashing)

To guarantee PDS booking token integrity, prevent digital forgery, and verify transaction receipts, a backend security hash is generated for each booking slot.

1. **Hash Generation**:
   Upon successful validation, the system constructs a token string concatenation of the key parameters:
   
   $$M = \text{bookingID} \mathbin{\Vert} \text{customerName} \mathbin{\Vert} \text{phoneNumber} \mathbin{\Vert} \text{rationCardNumber} \mathbin{\Vert} \text{bookingDate} \mathbin{\Vert} \text{bookingTime}$$
   
   The SHA-256 (Secure Hash Algorithm, 256-bit output) computes a signature:
   
   $$\text{Hash} = H(M) \in \{0,1\}^{256}$$
   
   The resulting hexadecimal string is stored alongside the database booking row.
2. **Verification & QR Code Scanning**:
   The client app renders this hash within a dynamic QR code. During verification at the physical PDS center, the inspector scans the QR code. The scanning device transmits the raw ticket elements to the validation server. The server re-calculates $H(M')$ and compares it against the stored value. Any modification of ticket elements yields a completely mismatched hash due to SHA-256 collision resistance, identifying forged booking slips immediately.

---

### 6.2.6 Real-Time Synchronization & Cloud Storage (Supabase & WebSockets)

This module handles persistent data integrity and database synchronization:

1. **Supabase Integration**: The app uses Supabase (PostgreSQL engine) to store user registrations, stock inventory, and booked slots. PostgreSQL triggers keep data accurate during concurrent booking requests.
2. **State Sync Flow**:
   * On application startup, the client establishes a Socket.IO connection.
   * The server queries Supabase and emits the `init-data` event, populating the local browser memory with active bookings and real-time inventory counts.
   * When a customer makes or cancels a booking, it updates Supabase first. If successful, the server broadcasts changes to all active clients.

---

### 6.2.7 Progressive Web App (PWA) & Offline Recovery Module

This module ensures that users in low-bandwidth or offline rural settings can access the booking system.

1. **Offline Service Worker Caching**: The Service Worker (`sw.js`) registers on client startup, implementing a cache-first strategy for static assets. This allows the booking layout and login interface to load without active internet access.
2. **Outbox Synchronization**: If a customer confirms a slot while offline:
   * The application captures the booking data and queues it locally within browser memory (`localStorage`).
   * The client registers a listener for network state changes:
     
     ```javascript
     window.addEventListener('online', () => {
         // Identify pending local offline bookings
         // Submit POST requests to the backend URL
         // Flush outbox on success
     });
     ```
   * Once connectivity is re-established, the queue is automatically flushed to the server, registering the slots and emitting socket updates.
