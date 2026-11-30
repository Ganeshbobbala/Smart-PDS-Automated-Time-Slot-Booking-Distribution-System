# Smart PDS: Automated Time-Slot Booking & Distribution System

Smart PDS (FlowSlot) is an automated Public Distribution System (PDS) time-slot booking, live queue management, inventory tracking, and ML-assisted card classification platform.

## Architecture

- **Backend (`Backend/`)**: Node.js + Express + Socket.IO server (`Backend/server.js`), HMAC-signed bearer tokens & scrypt operator auth (`Backend/auth.js`), SMS notifications via Twilio with bounded fallback logging (`Backend/smsService.js`), backed by Supabase PostgreSQL (`Backend/schema_setup.sql`).
- **Portals (`Frontend/`)**: Multi-role web portals served by Express (`/customer-login.html`, `/dashboard.html`, `/booking.html`, `/rebook.html`, `/wallet.html`, `/admin-login.html`, `/admin.html`, `/admin-stock.html`, `/gov-login.html`, `/gov.html`, `/tokens.html`) with PWA offline caching (`Frontend/sw.js`).
- **ML Microservice (`ml_api.py`)**: Flask + scikit-learn `RandomForestClassifier` service predicting beneficiary card categories and quota entitlements across AP, TG, and TN districts.
- **Landing Site (`landing/`)**: React + TypeScript + Vite showcase served at `/landing/` when built (`landing/dist`).

## Production Prerequisites

1. **Supabase Schema & RLS**:
   - Either paste and run `Backend/schema_setup.sql` in the **Supabase SQL Editor**, **or** set `DATABASE_URL` in `Backend/.env` and run:
     ```bash
     npm run db:setup
     ```
   - It creates `Stock`, `User`, `Booking`, `SmsNotification`, `AdminAccount`, `Shipment`, and `Feedback` tables, uniqueness/lookup indexes, and enables Row-Level Security (RLS).
   - Set `SUPABASE_SERVICE_ROLE_KEY` in `Backend/.env` (or your host's environment) so backend requests bypass RLS safely while blocking unauthenticated direct table access.

2. **Environment Configuration (`Backend/.env`)**:
   Copy `Backend/.env.example` to `Backend/.env` and configure all production values:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (and `SUPABASE_KEY`)
   - `AUTH_SECRET` — **required in production** (`>= 16` chars; generate 32+ random bytes hex, e.g. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
   - `ALLOWED_ORIGINS` — comma-separated list of production origins (e.g. `https://smartpds.example.com`)
   - `ADMIN_INVITE_CODE` / `GOV_INVITE_CODE` — invite codes required to register new admin/gov operators in production (leave unset to require existing operator authorization; never set `ENABLE_DEMO_AUTH=true` in production)
   - `ML_API_URL` — e.g. `http://ml-api:5001/predict` in Docker Compose or `http://127.0.0.1:5001/predict` locally
   - Optional Twilio SMS: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` (E.164 format with `+`, e.g. `+1...` or `+91...`)

3. **Run Preflight Check**:
   ```bash
   npm run prod:preflight
   npm run db:check
   ```

## Deployment Options

### Option A: Docker Compose (VPS / Cloud VM with Automatic HTTPS)

```bash
# HTTP only (ports 5000 & 5001)
docker compose up --build -d

# Production HTTPS with Caddy reverse proxy (set APP_DOMAIN=your-domain.com)
APP_DOMAIN=your-domain.com docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
```

### Option B: Render Blueprint (`render.yaml`)

Connect your repository in Render and deploy via the included `render.yaml` Blueprint (provisions both `smart-pds-web` and private `smart-pds-ml`). Fill in `SUPABASE_URL`, `SUPABASE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `ALLOWED_ORIGINS` in Render.

### Option C: Running Locally

```bash
# 1. Install dependencies
npm ci --prefix Backend
npm ci --prefix landing
pip install -r requirements.txt

# 2. Build the landing page (mounted at /landing/)
npm run build:landing

# 3. Start ML service (port 5001)
python ml_api.py

# 4. Start Backend & Web Portals (port 5000)
npm start
```

## Verification & Tests

```bash
# Backend syntax check + API/security unit tests + landing lint/build + preflight
npm run prod:verify

# Live integration suite (connects to Supabase configured in Backend/.env)
node test_suite.js

# Python ML API unit tests
python -m unittest discover -s tests -p "test_*.py" -v

# Retrain ML model artifacts if upgrading scikit-learn
python train_model.py
```
