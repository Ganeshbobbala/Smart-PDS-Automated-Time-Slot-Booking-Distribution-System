const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const rootDir = path.join(__dirname, '..', '..');
const strict = process.argv.includes('--strict') || process.env.NODE_ENV === 'production';

let failures = 0;
let warnings = 0;

function pass(msg) {
    console.log(`  ✅ ${msg}`);
}

function warn(msg) {
    warnings += 1;
    console.warn(`  ⚠️ ${msg}`);
}

function fail(msg) {
    failures += 1;
    console.error(`  ❌ ${msg}`);
}

console.log('=====================================================');
console.log('  Smart PDS Production Deployment Preflight Check');
console.log('=====================================================');

// 1. Artifact & File Checks
const requiredFiles = [
    'Backend/server.js',
    'Backend/auth.js',
    'Backend/emailService.js',
    'Backend/smsService.js',
    'Backend/schema_setup.sql',
    'ml_api.py',
    'ration_model.pkl',
    'le_district.pkl',
    'le_gas.pkl',
    'le_status.pkl',
    'le_card.pkl',
    'Dockerfile',
    'Dockerfile.ml',
    'docker-compose.yml',
    'landing/dist/index.html'
];

for (const rel of requiredFiles) {
    if (fs.existsSync(path.join(rootDir, rel))) {
        pass(`Artifact present: ${rel}`);
    } else if (rel === 'landing/dist/index.html') {
        warn(`Missing ${rel} (run "npm run build:landing" to bundle /landing/ locally)`);
    } else {
        fail(`Missing required file: ${rel}`);
    }
}

// 2. Production Environment Checks
const nodeEnv = process.env.NODE_ENV || 'development';
if (nodeEnv === 'production') {
    pass('NODE_ENV=production');
} else {
    (strict ? fail : warn)(`NODE_ENV is "${nodeEnv}" (set NODE_ENV=production for deployment)`);
}

const authSecret = (process.env.AUTH_SECRET || '').trim();
if (authSecret.length >= 32) {
    pass('AUTH_SECRET is configured (>= 32 chars)');
} else if (authSecret.length >= 16) {
    warn('AUTH_SECRET is 16-31 chars (32+ random bytes recommended)');
} else {
    (strict ? fail : warn)('AUTH_SECRET is missing or < 16 chars (server refuses production boot without it)');
}

if (process.env.SUPABASE_URL && /^https:\/\/.+\.supabase\.co/i.test(process.env.SUPABASE_URL.trim())) {
    pass('SUPABASE_URL is configured');
} else {
    (strict ? fail : warn)('SUPABASE_URL is missing or invalid');
}

if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY.trim().length > 20) {
    pass('SUPABASE_SERVICE_ROLE_KEY is configured (RLS-safe backend access)');
} else {
    (strict ? fail : warn)('SUPABASE_SERVICE_ROLE_KEY is not set (required once RLS is enabled via Backend/schema_setup.sql)');
}

if (process.env.ENABLE_DEMO_AUTH === 'true') {
    fail('ENABLE_DEMO_AUTH=true must NOT be enabled in production');
} else {
    pass('ENABLE_DEMO_AUTH is disabled');
}

if (process.env.ADMIN_INVITE_CODE && process.env.GOV_INVITE_CODE) {
    pass('ADMIN_INVITE_CODE and GOV_INVITE_CODE are set');
} else {
    warn('ADMIN_INVITE_CODE / GOV_INVITE_CODE not set (new operator signup requires existing operator bearer token in production)');
}

const origins = (process.env.ALLOWED_ORIGINS || '').trim();
if (!origins || /localhost|127\.0\.0\.1/i.test(origins)) {
    warn(`ALLOWED_ORIGINS is "${origins || 'unset'}" (update to your production HTTPS origin(s))`);
} else {
    pass(`ALLOWED_ORIGINS configured: ${origins}`);
}

const twilioPhone = (process.env.TWILIO_PHONE_NUMBER || '').trim();
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && twilioPhone) {
    if (!twilioPhone.startsWith('+')) {
        warn('TWILIO_PHONE_NUMBER does not start with "+" (E.164 format like +1... or +91... is required by Twilio)');
    } else {
        pass('Twilio SMS credentials formatted');
    }
}

console.log('-----------------------------------------------------');
console.log(`Preflight summary: ${failures} failure(s), ${warnings} warning(s)`);
process.exit(failures > 0 ? 1 : 0);
