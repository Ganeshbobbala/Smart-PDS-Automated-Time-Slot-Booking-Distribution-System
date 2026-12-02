const path = require('path');
const fs = require('fs');
const os = require('os');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');
const smsService = require('./smsService');
const { sendPasswordResetEmail } = require('./emailService');
const {
    getAuthSecret,
    isValidEmail,
    verifyPassword,
    timingSafeStringEqual,
    signToken,
    verifyToken,
    authenticate,
    requireRole,
    authenticateSocket,
    createAccountStore
} = require('./auth');

const ALLOWED_STOCK_ITEMS = ['rice', 'wheat', 'sugar', 'oil', 'dal', 'salt', 'soap'];
const DEFAULT_STOCK = { rice: 5000, wheat: 2000, sugar: 500, oil: 1000, dal: 500, salt: 500, soap: 1000 };
const ACTIVE_BOOKING_STATUSES = ['booked', 'confirmed', 'active', 'rebooked', 'rescheduled'];
const ALLOWED_BOOKING_STATUSES = ['booked', 'confirmed', 'active', 'rebooked', 'rescheduled', 'collected', 'cancelled', 'expired'];
const DAILY_BOOKING_LIMIT = Math.max(1, Number(process.env.DAILY_BOOKING_LIMIT) || 200);
const SLOT_CAPACITY = Math.max(1, Number(process.env.SLOT_CAPACITY) || 30);

const DEV_MOCK_USERS = {
    '231234567890': { rationCard: '231234567890', name: 'Ganesh', family_members: 4, district: 'Vijayawada', monthly_income: 4500, category: 'BPL (White)', age: 42 },
    '214785236985': { rationCard: '214785236985', name: 'Srinu', family_members: 5, district: 'Guntur', monthly_income: 3800, category: 'BPL (White)', age: 38 },
    '258741369258': { rationCard: '258741369258', name: 'Kiran', family_members: 3, district: 'Ongole', monthly_income: 52000, category: 'APL (RED)', age: 55 },
    '241478529632': { rationCard: '241478529632', name: 'Vamsi', family_members: 4, district: 'Addanki', monthly_income: 4000, category: 'BPL (White)', age: 30 },
    '269631478965': { rationCard: '269631478965', name: 'Bhanu', family_members: 4, district: 'Komminenivaripalem', monthly_income: 45000, category: 'APL (RED)', age: 47 },
    '314159265358': { rationCard: '314159265358', name: 'Ramesh', family_members: 2, district: 'Tirupati', monthly_income: 60000, category: 'APL (RED)', age: 60 },
    '271828182845': { rationCard: '271828182845', name: 'Lakshmi', family_members: 6, district: 'Kurnool', monthly_income: 3000, category: 'AAY (Blue)', age: 35 }
};

let idCounter = 0;
function generateNumericId() {
    idCounter = (idCounter + 1) % 1000;
    return Date.now() * 1000 + idCounter;
}

function getLocalISODate(d = new Date()) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getShopLocalDate() {
    try {
        return new Intl.DateTimeFormat('en-CA', {
            timeZone: process.env.SHOP_TIMEZONE || 'Asia/Kolkata'
        }).format(new Date());
    } catch (_) {
        return getLocalISODate();
    }
}

function isBookingExpiredRecord(booking) {
    if (!booking) return false;
    const status = String(booking.status || '').toLowerCase();
    if (status === 'expired') return true;
    if (!ACTIVE_BOOKING_STATUSES.includes(status)) return false;
    if (booking.date && /^\d{4}-\d{2}-\d{2}$/.test(String(booking.date).trim())) {
        return String(booking.date).trim() < getShopLocalDate();
    }
    return false;
}

function isValidISODate(dateStr) {
    if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
    const [y, m, d] = dateStr.split('-').map(Number);
    const parsed = new Date(Date.UTC(y, m - 1, d));
    return parsed.getUTCFullYear() === y && (parsed.getUTCMonth() + 1) === m && parsed.getUTCDate() === d;
}

function normalizeSlotKey(str) {
    if (!str) return '';
    const match = String(str).match(/(\d+)(?::\d+)?\s*(AM|PM)?\s*[-–—]\s*(\d+)(?::\d+)?\s*(AM|PM)/i);
    if (!match) return String(str).replace(/\s+/g, '').toUpperCase();
    const startH = parseInt(match[1], 10);
    const endH = parseInt(match[3], 10);
    const endAmpm = match[4].toUpperCase();
    const startAmpm = match[2]
        ? match[2].toUpperCase()
        : (startH === 12 ? 'PM' : (startH >= 8 && startH < 12 ? 'AM' : endAmpm));
    return `${startH}${startAmpm}-${endH}${endAmpm}`;
}

function computeEntitlementQuota(user) {
    const members = Math.max(1, Number(user && user.family_members) || 4);
    const category = String((user && (user.category || user.predictedCardType)) || '').toUpperCase();
    if (category.includes('AAY')) {
        return { rice: 35, wheat: 5, sugar: 1, oil: 1, dal: 1, salt: 1, soap: 2 };
    }
    return {
        rice: members * 5,
        wheat: members * 1,
        sugar: Math.max(1, members * 0.5),
        oil: 1,
        dal: 1,
        salt: 1,
        soap: 2
    };
}

function parseItemsList(items, itemsTaken) {
    if (Array.isArray(items) && items.length > 0) {
        return items.map(i => String(i).trim().toLowerCase()).filter(i => ALLOWED_STOCK_ITEMS.includes(i));
    }
    if (typeof itemsTaken === 'string' && itemsTaken.trim() && itemsTaken.trim().toLowerCase() !== 'none') {
        return itemsTaken.split(',').map(i => i.trim().toLowerCase()).filter(i => ALLOWED_STOCK_ITEMS.includes(i));
    }
    return [];
}

function parseAllowedOrigins() {
    const raw = process.env.ALLOWED_ORIGINS || '';
    const list = raw
        .split(',')
        .map(s => s.trim().replace(/\/+$/, ''))
        .filter(Boolean);
    return list;
}

function matchesOriginPattern(origin, pattern) {
    if (origin === pattern) return true;
    if (!pattern.includes('*')) return false;
    const escaped = pattern
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '[^/]+');
    return new RegExp(`^${escaped}$`, 'i').test(origin);
}

function isOriginAllowed(origin, allowedList, requestOrigin = null) {
    if (!origin) return true; // Same-origin / server-to-server / curl
    const cleanOrigin = String(origin).trim().replace(/\/+$/, '');
    const cleanRequestOrigin = requestOrigin ? String(requestOrigin).trim().replace(/\/+$/, '') : null;

    if (cleanRequestOrigin && cleanOrigin === cleanRequestOrigin) return true;
    if (allowedList.length > 0 && allowedList.some(pattern => matchesOriginPattern(cleanOrigin, pattern))) {
        return true;
    }
    if (process.env.ALLOW_VERCEL_ORIGINS !== 'false' && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(cleanOrigin)) {
        return true;
    }
    if (process.env.NODE_ENV !== 'production') {
        return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleanOrigin);
    }
    return false;
}

function getRequestOrigin(req) {
    const host = (req && req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || '';
    if (!host) return null;
    const protoHeader = req && req.headers && req.headers['x-forwarded-proto'];
    const proto = protoHeader
        ? String(protoHeader).split(',')[0].trim()
        : ((req && req.protocol) || ((req && req.socket && req.socket.encrypted) ? 'https' : 'http'));
    return `${proto}://${String(host).split(',')[0].trim()}`;
}

function createRateLimiter({ windowMs, maxRequests }) {
    const hits = new Map();
    return (req, res, next) => {
        const key = req.ip || (req.socket && req.socket.remoteAddress) || 'unknown';
        const now = Date.now();
        let entry = hits.get(key);
        if (!entry || now > entry.resetAt) {
            entry = { count: 0, resetAt: now + windowMs };
        }
        entry.count += 1;
        hits.set(key, entry);

        if (hits.size > 5000) {
            for (const [k, v] of hits.entries()) {
                if (now > v.resetAt) hits.delete(k);
            }
        }

        if (entry.count > maxRequests) {
            return res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
        }
        return next();
    };
}

function createApp(options = {}) {
    const supabaseUrl = options.supabaseUrl || process.env.SUPABASE_URL;
    const supabaseKey = options.supabaseKey || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;

    if (!options.supabase && (!supabaseUrl || !supabaseKey)) {
        throw new Error('Missing SUPABASE_URL or SUPABASE_KEY/SUPABASE_SERVICE_ROLE_KEY in environment.');
    }

    // Validate auth secret eagerly on boot (throws in production if unset)
    getAuthSecret();

    const supabase = options.supabase || createClient(supabaseUrl, supabaseKey);
    const accountStore = createAccountStore(supabase);
    const resetMailer = options.sendPasswordResetEmail || sendPasswordResetEmail;
    const allowedOrigins = parseAllowedOrigins();

    const app = express();
    app.disable('x-powered-by');
    app.set('trust proxy', 1);

    const server = http.createServer(app);
    const io = new Server(server, {
        allowRequest: (req, cb) => {
            const origin = req && req.headers && req.headers.origin;
            const requestOrigin = getRequestOrigin(req);
            if (isOriginAllowed(origin, allowedOrigins, requestOrigin)) {
                return cb(null, true);
            }
            return cb('Origin not allowed by CORS', false);
        },
        cors: {
            origin: true,
            methods: ['GET', 'POST']
        }
    });

    global.io = io;

    // Security headers
    app.use((req, res, next) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'SAMEORIGIN');
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        res.setHeader('Permissions-Policy', 'camera=(self), microphone=()');
        res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
        if (process.env.NODE_ENV === 'production' && (req.secure || req.headers['x-forwarded-proto'] === 'https')) {
            res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }
        next();
    });

    app.use(cors((req, cb) => {
        const origin = req && req.headers && req.headers.origin;
        const requestOrigin = getRequestOrigin(req);
        if (isOriginAllowed(origin, allowedOrigins, requestOrigin)) {
            return cb(null, { origin: true });
        }
        return cb(new Error('Origin not allowed by CORS'));
    }));

    app.use(express.json({ limit: '256kb' }));
    const frontendDir = path.join(__dirname, '../Frontend');
    app.use(express.static(frontendDir));
    app.use('/Frontend', express.static(frontendDir));
    const landingDistDir = path.join(__dirname, '../landing/dist');
    if (fs.existsSync(landingDistDir)) {
        app.use('/landing', express.static(landingDistDir));
    }

    const generalLimiter = createRateLimiter({ windowMs: 60 * 1000, maxRequests: 180 });
    const strictLimiter = createRateLimiter({ windowMs: 60 * 1000, maxRequests: 30 });
    app.use('/api', generalLimiter);

    // Serialize stock mutations within this process to prevent lost updates
    let stockMutex = Promise.resolve();
    function withStockLock(fn) {
        const next = stockMutex.then(fn, fn);
        stockMutex = next.catch(() => {});
        return next;
    }

    // Serialize per-booking status transitions to prevent concurrent double collection
    const bookingLocks = new Map();
    function withBookingLock(bookingId, fn) {
        const key = String(bookingId);
        const prev = bookingLocks.get(key) || Promise.resolve();
        const next = prev.then(fn, fn);
        bookingLocks.set(key, next.catch(() => {}));
        next.finally(() => {
            if (bookingLocks.get(key) === next) {
                bookingLocks.delete(key);
            }
        });
        return next;
    }

    // In-memory shipment fallback when Supabase Shipment table has not been provisioned
    const memoryShipments = [];

    // Deduplicate queue SMS updates across token advances
    const lastNotifiedQueuePos = new Map();

    // Track single-use and failed password reset tokens
    const usedResetTokens = new Set();
    const resetAttemptCounts = new Map();

    let currentServingToken = 10;
    let bookingsPaused = Boolean(options.initialBookingsPaused);

    function calculateHash(data) {
        return crypto.createHmac('sha256', getAuthSecret()).update(JSON.stringify({
            id: data.id,
            customerName: data.customerName,
            phone: data.phone,
            rationCard: data.rationCard,
            date: data.date,
            time: data.time
        })).digest('hex');
    }

    function toPublicTokenSummary(b) {
        return {
            id: b.id,
            tokenNumber: (Number(b.id) % 50) + 10,
            shortId: String(b.id).slice(-3),
            date: b.date,
            time: b.time,
            status: b.status,
            isPriority: Boolean(b.isPriority)
        };
    }

    function normalizeStockRow(row) {
        return {
            rice: Math.max(0, Number(row.rice || 0)),
            wheat: Math.max(0, Number(row.wheat || 0)),
            sugar: Math.max(0, Number(row.sugar || 0)),
            oil: Math.max(0, Number(row.oil || 0)),
            dal: Math.max(0, Number(row.dal || 0)),
            salt: Math.max(0, Number(row.salt || 0)),
            soap: Math.max(0, Number(row.soap || 0))
        };
    }

    async function fetchOrSeedStockRow() {
        const { data: dbStockList, error } = await supabase.from('Stock').select('*').limit(1);
        if (error) throw error;
        if (dbStockList && dbStockList.length > 0) {
            return dbStockList[0];
        }
        const { data: seeded, error: seedErr } = await supabase.from('Stock').insert([DEFAULT_STOCK]).select().single();
        if (seedErr) throw seedErr;
        return seeded;
    }

    async function getPredictedCard(bookingData) {
        let mlUrl = (process.env.ML_API_URL || process.env.ML_API_HOSTPORT || 'http://127.0.0.1:5001/predict').trim();
        if (!/^https?:\/\//i.test(mlUrl)) {
            mlUrl = `http://${mlUrl}`;
        }
        if (!mlUrl.endsWith('/predict')) {
            mlUrl = `${mlUrl.replace(/\/+$/, '')}/predict`;
        }
        try {
            const response = await axios.post(mlUrl, {
                district: bookingData.district || 'Hyderabad',
                family_members: bookingData.family_members || 3,
                monthly_income: bookingData.monthly_income || 5000,
                rice_quota_kg: bookingData.rice_quota_kg || 25,
                wheat_quota_kg: bookingData.wheat_quota_kg || 10,
                sugar_quota_kg: bookingData.sugar_quota_kg || 2,
                gas_connection: bookingData.gas_connection || 'Yes',
                status: bookingData.accountStatus || 'Active'
            }, { timeout: 2000 });

            if (response.data && response.data.predicted_card_type) {
                return response.data.predicted_card_type;
            }
        } catch (error) {
            console.warn('⚠️ ML API prediction unavailable, using rule-based fallback:', error.message);
        }
        return (bookingData.family_members || 3) >= 4 ? 'BPL (White)' : 'APL (Pink)';
    }

    async function sendQueuePositionUpdates(date) {
        if (!date) return;
        try {
            const { data: bookings, error } = await supabase
                .from('Booking')
                .select('*')
                .eq('date', date)
                .in('status', ['booked', 'confirmed', 'active']);

            if (error || !bookings || bookings.length === 0) return;

            bookings.sort((a, b) => {
                if (Boolean(a.isPriority) !== Boolean(b.isPriority)) {
                    return Number(Boolean(b.isPriority)) - Number(Boolean(a.isPriority));
                }
                return Number(a.id) - Number(b.id);
            });

            // Only notify the next 3 beneficiaries and skip if their position is unchanged
            if (lastNotifiedQueuePos.size > 1000) {
                for (const key of lastNotifiedQueuePos.keys()) {
                    if (!key.startsWith(`${date}:`)) lastNotifiedQueuePos.delete(key);
                }
            }
            const topUpcoming = bookings.slice(0, 3);
            for (let i = 0; i < topUpcoming.length; i++) {
                const booking = topUpcoming[i];
                const position = i + 1;
                const cacheKey = `${date}:${booking.id}`;
                if (lastNotifiedQueuePos.get(cacheKey) === position) continue;
                lastNotifiedQueuePos.set(cacheKey, position);

                const phone = booking.phone || '0000000000';
                await smsService.sendMockSMS(phone, { ...booking, position }, 'queue_update');
            }
        } catch (err) {
            console.error('⚠️ sendQueuePositionUpdates failed:', err.message);
        }
    }

    function emitBookingEvent(eventName, booking) {
        io.to('role:admin').to('role:gov').emit(eventName, booking);
        if (booking && booking.rationCard) {
            io.to(`card:${booking.rationCard}`).emit(eventName, booking);
        }
        if (booking) {
            io.to('public-tokens').emit('token-queue-update', toPublicTokenSummary(booking));
        }
    }

    app.get('/', (req, res) => {
        res.sendFile(path.join(__dirname, '../Frontend/index.html'));
    });

    app.get('/health', async (req, res) => {
        const requiredTables = ['Stock', 'User', 'Booking', 'SmsNotification', 'AdminAccount', 'Shipment', 'Feedback'];
        let dbHealthy = false;
        let dbError = null;
        const missingTables = [];
        try {
            const { error } = await supabase.from('Stock').select('id').limit(1);
            if (error) throw error;
            dbHealthy = true;

            const tableChecks = await Promise.all(
                requiredTables.slice(1).map(async (tbl) => {
                    try {
                        const { error: tblErr } = await supabase.from(tbl).select('*').limit(1);
                        if (tblErr) return { tbl, msg: tblErr.message };
                        return null;
                    } catch (e) {
                        return { tbl, msg: e.message };
                    }
                })
            );
            for (const chk of tableChecks) {
                if (chk) missingTables.push(chk.tbl);
            }
        } catch (err) {
            dbError = err.message;
        }

        const statusCode = dbHealthy ? 200 : 503;
        return res.status(statusCode).json({
            status: dbHealthy ? 'ok' : 'degraded',
            environment: process.env.NODE_ENV || 'development',
            uptimeSeconds: Math.round(process.uptime()),
            database: dbHealthy ? 'connected' : `error: ${dbError}`,
            schemaReady: dbHealthy && missingTables.length === 0,
            missingTables,
            serviceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
            bookingsPaused,
            timestamp: new Date().toISOString()
        });
    });

    app.get('/api/system/status', (req, res) => {
        return res.status(200).json({
            bookingsPaused,
            dailyLimit: DAILY_BOOKING_LIMIT,
            slotCapacity: SLOT_CAPACITY,
            currentToken: currentServingToken
        });
    });

    app.post('/api/admin/pause-bookings', requireRole('admin'), (req, res) => {
        const body = req.body || {};
        bookingsPaused = typeof body.paused === 'boolean' ? body.paused : !bookingsPaused;
        io.emit('booking-pause-changed', { paused: bookingsPaused });
        return res.status(200).json({ success: true, paused: bookingsPaused });
    });

    async function isOperatorSignupAuthorized(role, req) {
        const authHeader = req.headers && req.headers.authorization;
        if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
            const caller = verifyToken(authHeader.slice(7).trim());
            if (caller && caller.role === role) {
                return true;
            }
        }

        // Allow one-time initial setup when no operator account exists yet for this role
        const hasExisting = await accountStore.hasPersistedAccount(role);
        if (!hasExisting) {
            return true;
        }

        const expectedInvite = role === 'admin'
            ? (process.env.ADMIN_INVITE_CODE || '').trim()
            : (process.env.GOV_INVITE_CODE || '').trim();
        const providedInvite = String((req.body && req.body.inviteCode) || req.headers['x-invite-code'] || '').trim();

        if (expectedInvite) {
            return Boolean(providedInvite && timingSafeStringEqual(providedInvite, expectedInvite));
        }

        if (process.env.NODE_ENV === 'production') {
            return process.env.ALLOW_PUBLIC_OPERATOR_SIGNUP === 'true';
        }
        return true;
    }

    // ---------- AUTHENTICATION ROUTES ----------
    app.get('/api/auth/status', async (req, res) => {
        try {
            const [adminRegistered, govRegistered] = await Promise.all([
                accountStore.hasPersistedAccount('admin'),
                accountStore.hasPersistedAccount('gov')
            ]);
            const buildRoleStatus = (role, registered) => {
                const expectedInvite = role === 'admin'
                    ? (process.env.ADMIN_INVITE_CODE || '').trim()
                    : (process.env.GOV_INVITE_CODE || '').trim();
                const isProd = process.env.NODE_ENV === 'production';
                const publicAfterBootstrap = expectedInvite
                    ? false
                    : (!isProd || process.env.ALLOW_PUBLIC_OPERATOR_SIGNUP === 'true');
                return {
                    registered,
                    openSignup: !registered || publicAfterBootstrap,
                    requiresInvite: registered && Boolean(expectedInvite)
                };
            };
            return res.status(200).json({
                admin: buildRoleStatus('admin', adminRegistered),
                gov: buildRoleStatus('gov', govRegistered)
            });
        } catch (err) {
            return res.status(500).json({ error: 'Unable to check registration status.' });
        }
    });

    function handleOperatorAuth(role) {
        const signup = async (req, res) => {
            try {
                if (!(await isOperatorSignupAuthorized(role, req))) {
                    return res.status(403).json({
                        error: 'One-time operator signup is already completed. Please log in with your registered account.'
                    });
                }

                const email = String((req.body && req.body.email) || '').trim().toLowerCase();
                const password = String((req.body && req.body.password) || '');
                const name = String((req.body && req.body.name) || email.split('@')[0] || 'Operator').trim();

                if (!isValidEmail(email) || password.length < 6) {
                    return res.status(400).json({ error: 'A valid real email address and password (minimum 6 characters) are required.' });
                }

                const created = await accountStore.createAccount({ email, name, role, password });
                const ttlSeconds = (req.body && req.body.rememberMe === false) ? 60 * 60 * 12 : 60 * 60 * 24 * 30;
                const token = signToken({ sub: created.email, email: created.email, name: created.name, role }, ttlSeconds);
                return res.status(201).json({ success: true, token, user: created });
            } catch (err) {
                return res.status(err.status || 500).json({ error: err.message || 'Signup failed' });
            }
        };

        const login = async (req, res) => {
            try {
                const email = String((req.body && req.body.email) || '').trim().toLowerCase();
                const password = String((req.body && req.body.password) || '');

                if (!email || !password) {
                    return res.status(400).json({ error: 'Email and password are required.' });
                }

                const account = await accountStore.findAccount(email, role);
                if (!account || !verifyPassword(password, account.password_hash)) {
                    return res.status(401).json({ error: 'Invalid email or password.' });
                }

                const ttlSeconds = (req.body && req.body.rememberMe === false) ? 60 * 60 * 12 : 60 * 60 * 24 * 30;
                const token = signToken({ sub: account.email, email: account.email, name: account.name, role }, ttlSeconds);
                return res.status(200).json({
                    success: true,
                    token,
                    user: { email: account.email, name: account.name, role }
                });
            } catch (err) {
                return res.status(500).json({ error: 'Authentication failed' });
            }
        };

        const forgotPassword = async (req, res) => {
            try {
                const email = String((req.body && req.body.email) || '').trim().toLowerCase();
                if (!isValidEmail(email)) {
                    return res.status(400).json({ error: 'Please enter a valid registered email address.' });
                }

                const account = await accountStore.findAccount(email, role);
                if (!account) {
                    return res.status(404).json({
                        error: `No ${role === 'gov' ? 'Government' : 'Admin'} account found with this email.`
                    });
                }

                const otp = String(crypto.randomInt(100000, 1000000));
                const jti = crypto.randomBytes(12).toString('hex');
                const fp = crypto.createHash('sha256').update(String(account.password_hash)).digest('hex').slice(0, 16);
                const otpHash = crypto.createHmac('sha256', getAuthSecret()).update(`${role}:${account.email}:${otp}`).digest('hex');
                const resetToken = signToken({ purpose: 'password-reset', jti, email: account.email, role, fp, otpHash }, 600);

                const delivery = await resetMailer({ to: account.email, name: account.name, role, otp });
                if (!delivery || !delivery.sent) {
                    return res.status(503).json({
                        error: 'Password reset email service is not configured on the server. Set SMTP_USER/SMTP_PASS or RESEND_API_KEY in server environment settings.'
                    });
                }

                const responseBody = {
                    success: true,
                    delivery: delivery.mode,
                    resetToken,
                    message: delivery.mode === 'dev'
                        ? 'Verification code generated (local dev mode).'
                        : 'A 6-digit verification code has been sent to your registered email.'
                };
                if (delivery.mode === 'dev') {
                    responseBody.devOtp = otp;
                }
                return res.status(200).json(responseBody);
            } catch (err) {
                console.error('🔥 Forgot password error:', err && err.message);
                return res.status(500).json({ error: 'Unable to send password reset code right now.' });
            }
        };

        const resetPassword = async (req, res) => {
            try {
                const email = String((req.body && req.body.email) || '').trim().toLowerCase();
                const otp = String((req.body && req.body.otp) || '').trim();
                const resetToken = String((req.body && req.body.resetToken) || '').trim();
                const newPassword = String((req.body && req.body.newPassword) || '');

                if (!isValidEmail(email)) {
                    return res.status(400).json({ error: 'Please enter a valid email address.' });
                }
                if (!/^\d{6}$/.test(otp) || !resetToken) {
                    return res.status(400).json({ error: 'A valid 6-digit verification code is required.' });
                }
                if (newPassword.length < 6) {
                    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
                }

                const decoded = verifyToken(resetToken);
                if (!decoded || decoded.purpose !== 'password-reset' || decoded.role !== role || decoded.email !== email || !decoded.jti) {
                    return res.status(400).json({ error: 'Reset session is invalid or expired. Please request a new code.' });
                }

                if (usedResetTokens.has(decoded.jti)) {
                    return res.status(400).json({ error: 'This verification code has already been used or invalidated. Please request a new one.' });
                }

                const account = await accountStore.findAccount(email, role);
                if (!account) {
                    return res.status(404).json({ error: 'Account not found.' });
                }

                const currentFp = crypto.createHash('sha256').update(String(account.password_hash)).digest('hex').slice(0, 16);
                if (!timingSafeStringEqual(currentFp, String(decoded.fp || ''))) {
                    return res.status(400).json({ error: 'This reset code is no longer valid. Please request a new one.' });
                }

                const expectedOtpHash = crypto.createHmac('sha256', getAuthSecret()).update(`${role}:${account.email}:${otp}`).digest('hex');
                if (!timingSafeStringEqual(expectedOtpHash, String(decoded.otpHash || ''))) {
                    const attempts = (resetAttemptCounts.get(decoded.jti) || 0) + 1;
                    resetAttemptCounts.set(decoded.jti, attempts);
                    if (attempts >= 5) {
                        usedResetTokens.add(decoded.jti);
                        resetAttemptCounts.delete(decoded.jti);
                        return res.status(400).json({ error: 'Too many invalid attempts. Please request a new verification code.' });
                    }
                    return res.status(400).json({ error: 'Invalid verification code. Please check the 6-digit code and try again.' });
                }

                if (usedResetTokens.size > 5000) usedResetTokens.clear();
                usedResetTokens.add(decoded.jti);
                resetAttemptCounts.delete(decoded.jti);

                const updated = await accountStore.updateAccountPassword({ email: account.email, role, newPassword });
                if (!updated) {
                    return res.status(404).json({ error: 'Account not found.' });
                }

                const ttlSeconds = (req.body && req.body.rememberMe === false) ? 60 * 60 * 12 : 60 * 60 * 24 * 30;
                const token = signToken({ sub: updated.email, email: updated.email, name: updated.name, role }, ttlSeconds);
                return res.status(200).json({
                    success: true,
                    token,
                    user: updated,
                    message: 'Password reset successfully.'
                });
            } catch (err) {
                return res.status(err.status || 500).json({ error: err.message || 'Unable to reset password.' });
            }
        };

        return { signup, login, forgotPassword, resetPassword };
    }

    const adminAuth = handleOperatorAuth('admin');
    const govAuth = handleOperatorAuth('gov');
    app.post('/api/auth/admin/signup', strictLimiter, adminAuth.signup);
    app.post('/api/auth/admin/login', strictLimiter, adminAuth.login);
    app.post('/api/auth/admin/forgot-password', strictLimiter, adminAuth.forgotPassword);
    app.post('/api/auth/admin/reset-password', strictLimiter, adminAuth.resetPassword);
    app.post('/api/auth/gov/signup', strictLimiter, govAuth.signup);
    app.post('/api/auth/gov/login', strictLimiter, govAuth.login);
    app.post('/api/auth/gov/forgot-password', strictLimiter, govAuth.forgotPassword);
    app.post('/api/auth/gov/reset-password', strictLimiter, govAuth.resetPassword);

    app.get('/api/auth/me', authenticate, (req, res) => {
        return res.status(200).json({ user: req.user });
    });

    app.post('/api/login', strictLimiter, async (req, res) => {
        try {
            const rationCard = String(req.body.rationCard || '').trim();
            if (!/^\d{12}$/.test(rationCard)) {
                return res.status(400).json({ error: 'Ration card number must be exactly 12 digits (numbers only)' });
            }

            let user = null;
            try {
                const { data, error } = await supabase
                    .from('User')
                    .select('*')
                    .eq('rationCard', rationCard)
                    .maybeSingle();

                if (!error && data) user = data;
            } catch (supabaseErr) {
                console.warn('⚠️ Supabase query failed during login:', supabaseErr.message);
            }

            if (!user && process.env.NODE_ENV !== 'production') {
                user = DEV_MOCK_USERS[rationCard] || null;
            }

            if (!user) {
                if (process.env.ALLOW_AUTO_USER_REGISTRATION === 'false') {
                    return res.status(404).json({ error: 'Ration card not found in registry.' });
                }

                user = {
                    rationCard,
                    name: 'Citizen ' + rationCard.slice(-4),
                    family_members: 4,
                    district: 'Hyderabad',
                    monthly_income: 15000,
                    category: 'BPL (White)',
                    age: 35,
                    gas_connection: 'Yes',
                    status: 'Active'
                };

                try {
                    const { error: insertUserErr } = await supabase.from('User').insert([{
                        name: user.name,
                        rationCard: user.rationCard,
                        family_members: user.family_members,
                        district: user.district,
                        monthly_income: user.monthly_income,
                        category: user.category,
                        age: user.age,
                        gas_connection: 'Yes',
                        status: 'Active'
                    }]);
                    if (insertUserErr && insertUserErr.code !== '23505') {
                        console.warn('⚠️ Could not persist new beneficiary to User table:', insertUserErr.message);
                    }
                } catch (insertErr) {
                    console.warn('⚠️ Beneficiary DB registration skipped:', insertErr.message);
                }
            }

            const token = signToken({
                sub: user.rationCard,
                rationCard: user.rationCard,
                name: user.name,
                role: 'user'
            });

            return res.status(200).json({
                name: user.name,
                rationCard: user.rationCard,
                family_members: user.family_members || 4,
                quota: computeEntitlementQuota(user),
                token,
                userData: {
                    phone: user.phone || '',
                    age: user.age || 35,
                    district: user.district || 'Hyderabad',
                    category: user.category || 'BPL (White)',
                    family_members: user.family_members || 4,
                    monthly_income: user.monthly_income || 15000,
                    gas_connection: user.gas_connection || 'Yes',
                    status: user.status || 'Active'
                }
            });
        } catch (err) {
            console.error('🔥 Login Server Error:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    // ---------- BOOKINGS ROUTES ----------
    app.get('/api/bookings', authenticate, async (req, res) => {
        try {
            let query = supabase.from('Booking').select('*').order('created_at', { ascending: false });
            if (req.user.role === 'user') {
                query = query.eq('rationCard', req.user.rationCard);
            } else if (!['admin', 'gov'].includes(req.user.role)) {
                return res.status(403).json({ error: 'Forbidden' });
            }

            const { data, error } = await query;
            if (error) {
                return res.status(500).json({ error: 'Failed to load bookings' });
            }
            return res.status(200).json(data || []);
        } catch (err) {
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    app.post('/api/admin/verify-qr', requireRole('admin', 'gov'), async (req, res) => {
        try {
            const rawBody = req.body || {};
            let parsedPayload = {};
            const rawCode = String(rawBody.code || '').trim();
            if (rawCode.startsWith('{')) {
                try {
                    parsedPayload = JSON.parse(rawCode);
                } catch (_) {}
            }

            const candidateId = String(
                rawBody.bookingId || rawBody.id || parsedPayload.bookingId || parsedPayload.id || (!rawCode.startsWith('{') ? rawCode : '')
            ).replace(/^#/, '').trim();

            const candidateCard = String(
                rawBody.rationCard || rawBody.card || parsedPayload.rationCard || parsedPayload.card || ''
            ).trim();
            const providedHash = String(rawBody.hash || parsedPayload.hash || '').trim();

            if (!candidateId && !candidateCard) {
                return res.status(400).json({ error: 'Booking ID or Ration Card number is required to verify QR.' });
            }

            let booking = null;

            // 1. Direct lookup by numeric booking ID (skip if 12-digit value might be a rationCard unless matched)
            if (/^\d+$/.test(candidateId)) {
                const { data: byId, error: byIdErr } = await supabase
                    .from('Booking')
                    .select('*')
                    .eq('id', candidateId)
                    .maybeSingle();
                if (!byIdErr && byId) {
                    booking = byId;
                }
            }

            // 2. Fallback lookup by ration card (prefer active bookings before historical ones)
            const lookupCard = /^\d{12}$/.test(candidateCard)
                ? candidateCard
                : (/^\d{12}$/.test(candidateId) ? candidateId : (booking && booking.rationCard) || '');

            if (!booking && lookupCard) {
                const { data: cardBookings, error: cardErr } = await supabase
                    .from('Booking')
                    .select('*')
                    .eq('rationCard', lookupCard)
                    .order('created_at', { ascending: false });

                if (!cardErr && Array.isArray(cardBookings) && cardBookings.length > 0) {
                    booking = cardBookings.find(b => ACTIVE_BOOKING_STATUSES.includes(String(b.status || '').toLowerCase())) || cardBookings[0];
                }
            }

            const resolvedCard = (booking && booking.rationCard) || lookupCard;
            let customerRow = null;
            if (resolvedCard) {
                const { data: dbUser, error: userErr } = await supabase
                    .from('User')
                    .select('*')
                    .eq('rationCard', resolvedCard)
                    .maybeSingle();
                if (!userErr && dbUser) {
                    customerRow = dbUser;
                } else if (process.env.NODE_ENV !== 'production' && DEV_MOCK_USERS[resolvedCard]) {
                    customerRow = DEV_MOCK_USERS[resolvedCard];
                }
            }

            if (!booking && !customerRow) {
                return res.status(404).json({ error: 'No booking or beneficiary found matching this QR code.' });
            }

            const mergedProfile = {
                name: (customerRow && customerRow.name) || (booking && booking.customerName) || parsedPayload.name || 'Beneficiary',
                rationCard: resolvedCard || 'N/A',
                phone: (customerRow && customerRow.phone) || (booking && booking.phone) || '0000000000',
                district: (customerRow && customerRow.district) || 'Hyderabad',
                category: (customerRow && customerRow.category) || (booking && booking.predictedCardType) || parsedPayload.cat || parsedPayload.category || 'BPL (White)',
                age: (customerRow && customerRow.age) || 35,
                family_members: (customerRow && customerRow.family_members) || (booking && booking.family_members) || 4,
                monthly_income: (customerRow && customerRow.monthly_income) || 15000,
                gas_connection: (customerRow && customerRow.gas_connection) || 'Yes',
                status: (customerRow && customerRow.status) || 'Active'
            };
            mergedProfile.quota = computeEntitlementQuota(mergedProfile);

            const expectedHash = booking ? calculateHash(booking) : null;
            const hashAuthentic = Boolean(
                booking && booking.hash && expectedHash === booking.hash && (!providedHash || providedHash === booking.hash)
            );

            // Auto-expire past-date active bookings in real time across portals
            if (booking && isBookingExpiredRecord(booking) && String(booking.status || '').toLowerCase() !== 'expired') {
                try {
                    const { data: expiredRow, error: expErr } = await supabase
                        .from('Booking')
                        .update({ status: 'expired' })
                        .eq('id', booking.id)
                        .select()
                        .single();
                    if (!expErr && expiredRow) {
                        booking = expiredRow;
                        emitBookingEvent('status-changed', expiredRow);
                    } else {
                        booking = { ...booking, status: 'expired' };
                    }
                } catch (_) {
                    booking = { ...booking, status: 'expired' };
                }
            }

            if (!booking) {
                return res.status(409).json({
                    verified: false,
                    rejected: true,
                    rejectedReason: 'no_active_booking',
                    error: 'No active slot booking found for this QR code. Only active bookings can be scanned.',
                    booking: null,
                    customer: mergedProfile
                });
            }

            const bookingStatus = String(booking.status || 'booked').toLowerCase();

            if (bookingStatus === 'expired' || isBookingExpiredRecord(booking)) {
                return res.status(409).json({
                    verified: false,
                    rejected: true,
                    rejectedReason: 'expired',
                    error: `Expired QR Code rejected: Slot date ${booking.date || 'N/A'} has expired. Active QR codes only.`,
                    booking,
                    customer: mergedProfile
                });
            }

            if (bookingStatus === 'collected') {
                return res.status(409).json({
                    verified: false,
                    rejected: true,
                    rejectedReason: 'duplicate',
                    error: `Duplicate QR Code rejected: Booking #${booking.id} was already collected.`,
                    booking,
                    customer: mergedProfile
                });
            }

            if (bookingStatus === 'cancelled' || !ACTIVE_BOOKING_STATUSES.includes(bookingStatus)) {
                return res.status(409).json({
                    verified: false,
                    rejected: true,
                    rejectedReason: bookingStatus || 'inactive',
                    error: `Inactive QR Code rejected: Booking #${booking.id} status is ${String(booking.status || 'inactive').toUpperCase()}.`,
                    booking,
                    customer: mergedProfile
                });
            }

            if (booking.hash && !hashAuthentic) {
                return res.status(403).json({
                    verified: false,
                    rejected: true,
                    rejectedReason: 'tampered',
                    error: 'Security check failed: QR code signature mismatch.',
                    booking: null,
                    customer: null
                });
            }

            return res.status(200).json({
                verified: false,
                awaitingAdminVerification: true,
                hashAuthentic,
                canDistribute: true,
                statusReason: null,
                booking,
                customer: mergedProfile
            });
        } catch (err) {
            console.error('🔥 Verify QR error:', err && err.message);
            return res.status(500).json({ error: 'Failed to verify QR code.' });
        }
    });

    app.post('/api/bookings', strictLimiter, requireRole('user', 'admin'), async (req, res) => {
        try {
            const data = req.body || {};
            if (bookingsPaused && req.user.role !== 'admin') {
                return res.status(503).json({
                    error: 'Bookings are temporarily paused by administration. Please try again shortly.'
                });
            }

            const rationCard = String(data.rationCard || '').trim();
            const date = String(data.date || '').trim();
            const time = String(data.time || '').trim().slice(0, 40);

            if (!/^\d{12}$/.test(rationCard)) {
                return res.status(400).json({ error: 'Valid 12-digit rationCard is required.' });
            }
            if (!isValidISODate(date) || !time) {
                return res.status(400).json({ error: 'Valid booking date (YYYY-MM-DD) and time slot are required.' });
            }
            if (process.env.NODE_ENV === 'production' && date < getLocalISODate()) {
                return res.status(400).json({ error: 'Cannot create bookings for past dates.' });
            }
            if (req.user.role === 'user' && req.user.rationCard !== rationCard) {
                return res.status(403).json({ error: 'Cannot create booking for another ration card.' });
            }

            // Check daily capacity and per-slot capacity on the target date
            const { data: activeDayBookings, error: dayErr } = await supabase
                .from('Booking')
                .select('id, rationCard, time, status')
                .eq('date', date)
                .in('status', ACTIVE_BOOKING_STATUSES);

            if (dayErr) {
                return res.status(500).json({ error: 'Failed to validate slot availability' });
            }

            const dayList = Array.isArray(activeDayBookings) ? activeDayBookings : [];
            const requestedSlotKey = normalizeSlotKey(time);

            // Handle rescheduling an existing booking (same or new date)
            if (data.reschedule && data.id) {
                const { data: target, error: targetErr } = await supabase
                    .from('Booking')
                    .select('*')
                    .eq('id', data.id)
                    .maybeSingle();

                if (targetErr) {
                    return res.status(500).json({ error: 'Failed to look up booking for reschedule' });
                }
                if (!target) {
                    return res.status(404).json({ error: 'Booking to reschedule was not found.' });
                }
                if (req.user.role === 'user' && target.rationCard !== req.user.rationCard) {
                    return res.status(403).json({ error: 'Cannot reschedule another beneficiary booking.' });
                }

                const conflictingOnDate = dayList.find(
                    b => b.rationCard === rationCard && String(b.id) !== String(target.id)
                );
                if (conflictingOnDate) {
                    return res.status(409).json({
                        error: 'Active booking already exists for this ration card on the selected date.',
                        existingBooking: conflictingOnDate
                    });
                }

                const othersInSlot = dayList.filter(
                    b => String(b.id) !== String(target.id) && normalizeSlotKey(b.time) === requestedSlotKey
                ).length;
                if (othersInSlot >= SLOT_CAPACITY) {
                    return res.status(409).json({ error: 'Selected time slot is full. Please choose another slot.' });
                }

                const updatedHash = calculateHash({ ...target, date, time });
                const { data: rescheduled, error: reschedErr } = await supabase
                    .from('Booking')
                    .update({ date, time, status: 'rebooked', hash: updatedHash })
                    .eq('id', target.id)
                    .select()
                    .single();
                if (reschedErr || !rescheduled) {
                    return res.status(500).json({ error: 'Failed to reschedule booking' });
                }
                emitBookingEvent('status-changed', rescheduled);
                return res.status(200).json(rescheduled);
            }

            // Enforce single active booking per rationCard + date on server
            const existingOnDate = dayList.find(b => b.rationCard === rationCard);
            if (existingOnDate) {
                return res.status(409).json({
                    error: 'Active booking already exists for this ration card on the selected date.',
                    existingBooking: existingOnDate
                });
            }

            if (dayList.length >= DAILY_BOOKING_LIMIT) {
                return res.status(409).json({ error: 'Daily booking capacity reached for this date.' });
            }

            const slotCount = dayList.filter(b => normalizeSlotKey(b.time) === requestedSlotKey).length;
            if (slotCount >= SLOT_CAPACITY) {
                return res.status(409).json({ error: 'Selected time slot is full. Please choose another slot.' });
            }

            const predictedCard = await getPredictedCard(data);
            const isSenior = Number(data.age || 0) >= 60;
            const selectedParsed = parseItemsList(data.selectedItems, data.items_taken);
            const items_taken = selectedParsed.length > 0
                ? selectedParsed.join(', ')
                : (data.items_taken || 'none');

            const booking = {
                id: generateNumericId(),
                customerName: String(data.customerName || data.name || 'Unknown').trim().slice(0, 120),
                phone: String(data.phone || '0000000000').trim().slice(0, 20),
                rationCard,
                date,
                time,
                predictedCardType: predictedCard,
                isPriority: Boolean(isSenior || data.isPriority || data.emergency),
                family_members: Math.max(1, Math.min(20, Number(data.family_members) || 3)),
                status: 'booked',
                items_taken,
                hash: ''
            };
            booking.hash = calculateHash(booking);

            let { data: newBooking, error: insertError } = await supabase
                .from('Booking')
                .insert([booking])
                .select()
                .single();

            if (insertError && (insertError.message.includes('items_taken') || insertError.code === '42703')) {
                const { items_taken: _, ...bookingMinimal } = booking;
                const retry = await supabase.from('Booking').insert([bookingMinimal]).select().single();
                insertError = retry.error;
                if (retry.data) {
                    newBooking = { ...retry.data, items_taken };
                }
            }

            if (insertError || !newBooking) {
                if (insertError && insertError.code === '23505') {
                    return res.status(409).json({ error: 'Duplicate active booking rejected.' });
                }
                console.error('❌ Booking insertion failed:', insertError && insertError.message);
                return res.status(500).json({ error: 'Failed to persist booking' });
            }

            emitBookingEvent('new-booking', newBooking);

            const customerPhone = newBooking.phone || data.phone || '0000000000';
            smsService.sendMockSMS(customerPhone, newBooking, 'booking_confirmation')
                .catch(err => console.error('⚠️ Failed to send booking confirmation SMS:', err.message));

            return res.status(201).json(newBooking);
        } catch (err) {
            console.error('🔥 Server Error:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    app.post('/api/update-status', strictLimiter, requireRole('user', 'admin'), async (req, res) => {
        try {
            const { id, status, date, time, items_taken, family_members, items, hash, collectorName } = req.body || {};
            if (!id) {
                return res.status(400).json({ error: 'Booking id is required.' });
            }
            if (status !== undefined && !ALLOWED_BOOKING_STATUSES.includes(status)) {
                return res.status(400).json({ error: `Invalid booking status: ${status}` });
            }
            if (date !== undefined && !isValidISODate(String(date).trim())) {
                return res.status(400).json({ error: 'Valid booking date (YYYY-MM-DD) is required.' });
            }

            const result = await withBookingLock(id, async () => {
                const { data: existing, error: fetchErr } = await supabase
                    .from('Booking')
                    .select('*')
                    .eq('id', id)
                    .maybeSingle();

                if (fetchErr) {
                    return { httpStatus: 500, body: { error: 'Failed to look up booking' } };
                }
                if (!existing) {
                    return { httpStatus: 404, body: { error: 'Booking not found' } };
                }

                if (req.user.role === 'user') {
                    if (existing.rationCard !== req.user.rationCard) {
                        return { httpStatus: 403, body: { error: 'Cannot modify another beneficiary booking' } };
                    }
                    if (status !== undefined && status !== 'cancelled' && status !== 'rebooked') {
                        return { httpStatus: 403, body: { error: 'Beneficiaries may only cancel or reschedule their own booking' } };
                    }
                }

                if (status === 'collected' && (existing.status === 'collected' || existing.status === 'expired')) {
                    return { httpStatus: 409, body: { error: `Booking is already marked as ${existing.status}` } };
                }

                if (hash && existing.hash && hash !== existing.hash) {
                    return { httpStatus: 403, body: { error: 'QR signature verification failed' } };
                }

                const cleanDate = date !== undefined ? String(date).trim() : undefined;
                const cleanTime = time !== undefined ? String(time).trim().slice(0, 40) : undefined;

                const updateData = {};
                if (status !== undefined) updateData.status = status;
                if (cleanDate !== undefined) updateData.date = cleanDate;
                if (cleanTime !== undefined) updateData.time = cleanTime;
                if (items_taken !== undefined) updateData.items_taken = String(items_taken).slice(0, 200);

                if (cleanDate !== undefined || cleanTime !== undefined) {
                    updateData.hash = calculateHash({
                        ...existing,
                        date: cleanDate !== undefined ? cleanDate : existing.date,
                        time: cleanTime !== undefined ? cleanTime : existing.time
                    });
                }

                const { data: updatedBooking, error: updateErr } = await supabase
                    .from('Booking')
                    .update(updateData)
                    .eq('id', id)
                    .select()
                    .single();

                if (updateErr || !updatedBooking) {
                    return { httpStatus: 500, body: { error: 'Failed to update booking status' } };
                }

                const cleanCollectorName = collectorName ? String(collectorName).trim().slice(0, 120) : '';
                const broadcastBooking = cleanCollectorName
                    ? { ...updatedBooking, collectorName: cleanCollectorName }
                    : updatedBooking;

                emitBookingEvent('status-changed', broadcastBooking);

                let latestStock = null;
                const itemsToDeduct = parseItemsList(items, items_taken !== undefined ? items_taken : existing.items_taken);
                if (status === 'collected' && itemsToDeduct.length > 0) {
                    const members = Math.max(1, Number(family_members || existing.family_members || 4));
                    try {
                        latestStock = await withStockLock(async () => {
                            const currentStock = await fetchOrSeedStockRow();
                            const nextValues = {
                                rice: Number(currentStock.rice || 0) - (itemsToDeduct.includes('rice') ? members * 5 : 0),
                                wheat: Number(currentStock.wheat || 0) - (itemsToDeduct.includes('wheat') ? members * 1 : 0),
                                sugar: Number(currentStock.sugar || 0) - (itemsToDeduct.includes('sugar') ? members * 0.5 : 0),
                                oil: Number(currentStock.oil || 0) - (itemsToDeduct.includes('oil') ? 1 : 0),
                                dal: Number(currentStock.dal || 0) - (itemsToDeduct.includes('dal') ? 1 : 0),
                                salt: Number(currentStock.salt || 0) - (itemsToDeduct.includes('salt') ? 1 : 0),
                                soap: Number(currentStock.soap || 0) - (itemsToDeduct.includes('soap') ? 2 : 0)
                            };
                            const clamped = normalizeStockRow(nextValues);
                            const { data: savedStock, error: stockErr } = await supabase
                                .from('Stock')
                                .update(clamped)
                                .eq('id', currentStock.id)
                                .select()
                                .single();
                            if (stockErr) throw stockErr;
                            return normalizeStockRow(savedStock);
                        });
                        io.to('role:admin').to('role:gov').emit('stock-update', latestStock);
                    } catch (err) {
                        console.error('⚠️ Failed to update database stock dynamically:', err.message);
                    }
                }

                if (status === 'collected') {
                    const customerPhone = updatedBooking.phone || '0000000000';
                    smsService.sendMockSMS(customerPhone, updatedBooking, 'collection_confirmation')
                        .catch(err => console.error('⚠️ Failed to send collection confirmation SMS:', err.message));
                }

                if (status === 'collected' || status === 'cancelled' || status === 'expired') {
                    sendQueuePositionUpdates(updatedBooking.date)
                        .catch(err => console.error('⚠️ Failed to send queue updates:', err.message));
                }

                return {
                    httpStatus: 200,
                    body: latestStock
                        ? { success: true, booking: broadcastBooking, stock: latestStock }
                        : { success: true, booking: broadcastBooking }
                };
            });

            return res.status(result.httpStatus).json(result.body);
        } catch (err) {
            console.error(err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    // ---------- STOCK MANAGEMENT ROUTES ----------
    app.get('/api/admin/stock', requireRole('admin', 'gov'), async (req, res) => {
        try {
            const row = await fetchOrSeedStockRow();
            return res.status(200).json(normalizeStockRow(row));
        } catch (err) {
            return res.status(500).json({ error: 'Failed to fetch stock' });
        }
    });

    app.post('/api/admin/stock', requireRole('admin'), async (req, res) => {
        try {
            const { item, delta, action } = req.body || {};

            if (!item || action === 'get') {
                const row = await fetchOrSeedStockRow();
                return res.status(200).json(normalizeStockRow(row));
            }

            if (!ALLOWED_STOCK_ITEMS.includes(item)) {
                return res.status(400).json({ error: `Invalid stock item: ${item}` });
            }

            const numericDelta = Number(delta);
            if (!Number.isFinite(numericDelta)) {
                return res.status(400).json({ error: 'delta must be a finite number' });
            }

            const cleanStock = await withStockLock(async () => {
                const currentStock = await fetchOrSeedStockRow();
                const oldQty = Number(currentStock[item] || 0);
                const newQty = Math.max(0, oldQty + numericDelta);

                const { data: updated, error: updateErr } = await supabase
                    .from('Stock')
                    .update({ [item]: newQty })
                    .eq('id', currentStock.id)
                    .select()
                    .single();
                if (updateErr || !updated) throw new Error(updateErr ? updateErr.message : 'Stock update failed');
                return normalizeStockRow(updated);
            });

            io.to('role:admin').to('role:gov').emit('stock-update', cleanStock);
            return res.status(200).json(cleanStock);
        } catch (err) {
            console.error('🔥 Stock Update Server Error:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    // ---------- GOVERNMENT TO SHOP SHIPMENTS ROUTES ----------
    app.get('/api/gov/shipments', requireRole('admin', 'gov'), async (req, res) => {
        try {
            const { data, error } = await supabase.from('Shipment').select('*').order('id', { ascending: false });
            if (!error && Array.isArray(data)) {
                return res.status(200).json(data);
            }
        } catch (_) {}
        return res.status(200).json([...memoryShipments].sort((a, b) => b.id - a.id));
    });

    app.post('/api/gov/shipments', requireRole('gov'), async (req, res) => {
        try {
            const body = req.body || {};
            const shop = String(body.shop || '').trim();
            if (!shop) {
                return res.status(400).json({ error: 'Destination shop is required.' });
            }

            const shipment = {
                id: generateNumericId(),
                date: new Date().toLocaleString(),
                shop,
                rice: Math.max(0, Number(body.rice) || 0),
                wheat: Math.max(0, Number(body.wheat) || 0),
                sugar: Math.max(0, Number(body.sugar) || 0),
                oil: Math.max(0, Number(body.oil) || 0),
                dal: Math.max(0, Number(body.dal) || 0),
                salt: Math.max(0, Number(body.salt) || 0),
                soap: Math.max(0, Number(body.soap) || 0),
                status: 'Processing'
            };

            const total = ALLOWED_STOCK_ITEMS.reduce((sum, key) => sum + shipment[key], 0);
            if (total <= 0) {
                return res.status(400).json({ error: 'At least one commodity quantity must be greater than 0.' });
            }

            let saved = shipment;
            try {
                const { data, error } = await supabase.from('Shipment').insert([shipment]).select().single();
                if (!error && data) saved = data;
                else memoryShipments.push(shipment);
            } catch (_) {
                memoryShipments.push(shipment);
            }

            io.to('role:admin').to('role:gov').emit('shipment-updated', saved);
            return res.status(201).json(saved);
        } catch (err) {
            return res.status(500).json({ error: 'Failed to dispatch shipment' });
        }
    });

    app.post('/api/admin/shipments/:id/accept', requireRole('admin'), async (req, res) => {
        try {
            const shipmentId = req.params.id;
            let shipment = null;
            let fromDb = false;

            try {
                const { data, error } = await supabase.from('Shipment').select('*').eq('id', shipmentId).maybeSingle();
                if (!error && data) {
                    shipment = data;
                    fromDb = true;
                }
            } catch (_) {}

            if (!shipment) {
                shipment = memoryShipments.find(s => String(s.id) === String(shipmentId)) || null;
            }

            if (!shipment) {
                return res.status(404).json({ error: 'Shipment not found' });
            }
            if (shipment.status === 'Delivered') {
                return res.status(409).json({ error: 'Shipment has already been accepted' });
            }

            const cleanStock = await withStockLock(async () => {
                const currentStock = await fetchOrSeedStockRow();
                const updatedValues = {};
                for (const item of ALLOWED_STOCK_ITEMS) {
                    updatedValues[item] = Math.max(0, Number(currentStock[item] || 0) + Number(shipment[item] || 0));
                }
                const { data: savedStock, error: stockErr } = await supabase
                    .from('Stock')
                    .update(updatedValues)
                    .eq('id', currentStock.id)
                    .select()
                    .single();
                if (stockErr) throw stockErr;
                return normalizeStockRow(savedStock);
            });

            shipment.status = 'Delivered';
            if (fromDb) {
                await supabase.from('Shipment').update({ status: 'Delivered' }).eq('id', shipmentId);
            }

            io.to('role:admin').to('role:gov').emit('stock-update', cleanStock);
            io.to('role:admin').to('role:gov').emit('shipment-updated', shipment);
            return res.status(200).json({ success: true, shipment, stock: cleanStock });
        } catch (err) {
            return res.status(500).json({ error: 'Failed to accept shipment' });
        }
    });

    // ---------- REMINDER & FEEDBACK ROUTES ----------
    app.post('/api/send-reminder', strictLimiter, requireRole('admin'), async (req, res) => {
        try {
            const { id, booking: clientBooking } = req.body || {};
            let booking = null;
            if (id) {
                try {
                    const { data, error } = await supabase.from('Booking').select('*').eq('id', id).maybeSingle();
                    if (!error && data) booking = data;
                } catch (_) {}
            }
            if (!booking) booking = clientBooking || req.body || {};

            const phone = booking.phone || (clientBooking && clientBooking.phone) || req.body.phone || '0000000000';
            const result = await smsService.sendMockSMS(phone, booking, 'reminder');

            io.to('role:admin').emit('reminder-sent', {
                bookingId: id || booking.id,
                customerName: booking.customerName || booking.name || 'Valued Beneficiary',
                phone,
                time: booking.time || 'Upcoming Slot',
                date: booking.date || getLocalISODate(),
                timestamp: new Date().toISOString()
            });

            if (result.success) {
                return res.status(200).json({ success: true, message: 'Reminder sent successfully', details: result });
            }
            return res.status(500).json({ error: 'Failed to send reminder SMS', details: result.error });
        } catch (err) {
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    app.post('/api/send-all-reminders', strictLimiter, requireRole('admin'), async (req, res) => {
        try {
            const { bookings } = req.body || {};
            const results = [];
            if (Array.isArray(bookings) && bookings.length > 0) {
                for (const b of bookings.slice(0, 200)) {
                    const phone = b.phone || '0000000000';
                    const resSMS = await smsService.sendMockSMS(phone, b, 'reminder');
                    results.push({ id: b.id, phone, customerName: b.customerName, success: resSMS.success });
                }
            }
            io.to('role:admin').emit('bulk-reminders-sent', {
                count: results.length,
                timestamp: new Date().toISOString()
            });
            return res.status(200).json({ success: true, count: results.length, results });
        } catch (err) {
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    app.post('/api/feedback', strictLimiter, async (req, res) => {
        try {
            const rating = Number(req.body && req.body.rating);
            const comment = String((req.body && req.body.comment) || '').trim().slice(0, 1000);
            const customerName = String((req.body && req.body.customerName) || 'Anonymous').trim().slice(0, 120);

            if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
                return res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
            }

            let sentiment = 'Neutral 😐';
            if (rating >= 4) sentiment = 'Positive 😊';
            else if (rating <= 2) sentiment = 'Needs Attention 😟';

            try {
                await supabase.from('Feedback').insert([{ customerName, rating, comment, sentiment }]);
            } catch (_) {}

            return res.status(201).json({ success: true, sentiment });
        } catch (err) {
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    });

    // ---------- SOCKET.IO WITH ROLE-SCOPED ROOMS ----------
    io.on('connection', async (socket) => {
        const user = authenticateSocket(socket);
        socket.data.user = user;
        socket.join('public-tokens');

        if (user && (user.role === 'admin' || user.role === 'gov')) {
            socket.join(`role:${user.role}`);
        } else if (user && user.role === 'user' && user.rationCard) {
            socket.join(`card:${user.rationCard}`);
        }

        socket.on('update-token', async (change) => {
            if (!socket.data.user || socket.data.user.role !== 'admin') return;
            const delta = Number(change);
            if (!Number.isFinite(delta)) return;
            currentServingToken = Math.max(1, currentServingToken + delta);
            io.emit('token-update', { currentToken: currentServingToken });
            io.emit('token-updated', currentServingToken);

            const today = getLocalISODate();
            sendQueuePositionUpdates(today).catch(() => {});
        });

        socket.on('set-token', async (token) => {
            if (!socket.data.user || socket.data.user.role !== 'admin') return;
            const numericToken = Number(token);
            if (!Number.isFinite(numericToken)) return;
            currentServingToken = Math.max(1, numericToken);
            io.emit('token-update', { currentToken: currentServingToken });
            io.emit('token-updated', currentServingToken);

            const today = getLocalISODate();
            sendQueuePositionUpdates(today).catch(() => {});
        });

        socket.on('news-update', (news) => {
            if (!socket.data.user || socket.data.user.role !== 'admin') return;
            io.emit('news-update', news);
        });

        try {
            const { data: bookings, error: bookingsErr } = await supabase
                .from('Booking')
                .select('*')
                .order('created_at', { ascending: false });

            let stockData = { ...DEFAULT_STOCK };
            try {
                const stockRow = await fetchOrSeedStockRow();
                stockData = normalizeStockRow(stockRow);
            } catch (_) {}

            const allBookings = (!bookingsErr && Array.isArray(bookings)) ? bookings : [];
            const publicTokens = allBookings.map(toPublicTokenSummary);

            if (user && (user.role === 'admin' || user.role === 'gov')) {
                socket.emit('init-data', {
                    bookings: allBookings,
                    stock: stockData,
                    dailyLimit: DAILY_BOOKING_LIMIT,
                    slotCapacity: SLOT_CAPACITY,
                    bookingsPaused,
                    tokens: publicTokens,
                    currentToken: currentServingToken
                });
            } else if (user && user.role === 'user') {
                socket.emit('init-data', {
                    bookings: allBookings.filter(b => b.rationCard === user.rationCard),
                    stock: stockData,
                    dailyLimit: DAILY_BOOKING_LIMIT,
                    slotCapacity: SLOT_CAPACITY,
                    bookingsPaused,
                    tokens: publicTokens,
                    currentToken: currentServingToken
                });
            } else {
                // Public token displays receive only anonymized queue numbers (zero PII)
                socket.emit('init-data', {
                    dailyLimit: DAILY_BOOKING_LIMIT,
                    slotCapacity: SLOT_CAPACITY,
                    bookingsPaused,
                    tokens: publicTokens,
                    currentToken: currentServingToken
                });
            }
        } catch (e) {
            console.error('Error fetching init-data:', e.message);
        }
    });

    // API 404 handler (always JSON)
    app.use('/api', (req, res) => {
        return res.status(404).json({ error: 'API endpoint not found' });
    });

    // Global error middleware (prevents stack trace leaks and handles malformed JSON/CORS cleanly)
    app.use((err, req, res, next) => {
        if (err && err.type === 'entity.parse.failed') {
            return res.status(400).json({ error: 'Malformed JSON request body' });
        }
        if (err && err.message === 'Origin not allowed by CORS') {
            return res.status(403).json({ error: 'Origin not allowed by CORS' });
        }
        console.error('Unhandled server error:', err && err.message ? err.message : err);
        if (res.headersSent) return next(err);
        return res.status(500).json({ error: 'Internal Server Error' });
    });

    return { app, server, io, supabase, calculateHash, getPredictedCard };
}

function getLocalIp() {
    try {
        const interfaces = os.networkInterfaces();
        for (const name of Object.keys(interfaces)) {
            for (const iface of interfaces[name]) {
                if (iface.family === 'IPv4' && !iface.internal) {
                    return iface.address;
                }
            }
        }
    } catch (_) {}
    return '127.0.0.1';
}

if (require.main === module || (!process.env.DISABLE_AUTO_LISTEN && process.argv[1] && process.argv[1].endsWith('test_suite.js'))) {
    const { server, io, supabase } = createApp();
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, async () => {
        const localIp = getLocalIp();
        console.log(`\n========================================================`);
        console.log(`🚀 Smart PDS (FlowSlot) System is Running!`);
        console.log(`========================================================`);
        console.log(`➜  Local:     http://localhost:${PORT}/`);
        console.log(`➜  Network:   http://${localIp}:${PORT}/`);
        console.log(`➜  Health:    http://localhost:${PORT}/health`);
        console.log(`➜  Customer:  http://localhost:${PORT}/customer-login.html`);
        console.log(`➜  Admin:     http://localhost:${PORT}/admin.html`);
        console.log(`➜  Gov:       http://localhost:${PORT}/gov.html`);
        console.log(`➜  Tokens:    http://localhost:${PORT}/tokens.html`);
        console.log(`========================================================\n`);
        console.log(`✅ Supabase Client Initialized`);

        if (process.env.NODE_ENV === 'production' && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
            console.warn('⚠️ SUPABASE_SERVICE_ROLE_KEY is not set; enable RLS and configure SUPABASE_SERVICE_ROLE_KEY for production.');
        }

        try {
            const missing = [];
            for (const tbl of ['Stock', 'User', 'Booking', 'SmsNotification', 'AdminAccount', 'Shipment', 'Feedback']) {
                const { error } = await supabase.from(tbl).select('*').limit(1);
                if (error) missing.push(tbl);
            }
            if (missing.length > 0) {
                console.warn(`⚠️ Missing or inaccessible Supabase tables: ${missing.join(', ')}. Run Backend/schema_setup.sql in Supabase SQL Editor.`);
            }
        } catch (_) {}
    });

    const shutdown = (signal) => {
        console.log(`\nReceived ${signal}. Closing server gracefully...`);
        io.close(() => {
            server.close(() => {
                process.exit(0);
            });
        });
        setTimeout(() => process.exit(1), 5000).unref();
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
}

module.exports = { createApp };
