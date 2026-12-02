const crypto = require('crypto');

let warnedMissingSecret = false;

/**
 * Returns the HMAC signing secret. Throws in production if AUTH_SECRET is unset.
 */
function getAuthSecret() {
    if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.trim().length >= 16) {
        return process.env.AUTH_SECRET.trim();
    }

    if (process.env.NODE_ENV === 'production') {
        throw new Error('AUTH_SECRET (minimum 16 chars) is required when NODE_ENV=production');
    }

    if (!warnedMissingSecret) {
        warnedMissingSecret = true;
        console.warn('⚠️ AUTH_SECRET is not set. Using a development-only signing secret; set AUTH_SECRET in Backend/.env before deploying.');
    }

    const seed = process.env.SUPABASE_KEY || process.env.SUPABASE_URL || 'smart-pds-local-dev';
    return crypto.createHash('sha256').update(`dev-secret:${seed}`).digest('hex');
}

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
    return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
    if (!storedHash || typeof storedHash !== 'string' || !storedHash.includes(':')) {
        return false;
    }
    try {
        const [salt, keyHex] = storedHash.split(':');
        if (!salt || !keyHex) return false;
        const keyBuf = Buffer.from(keyHex, 'hex');
        const derivedBuf = crypto.scryptSync(String(password), salt, 64);
        if (keyBuf.length !== derivedBuf.length) return false;
        return crypto.timingSafeEqual(keyBuf, derivedBuf);
    } catch (_) {
        return false;
    }
}

function isValidEmail(email) {
    if (typeof email !== 'string') return false;
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || trimmed.length > 254) return false;
    if (trimmed.includes('..')) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

function timingSafeStringEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    const hashA = crypto.createHash('sha256').update(a).digest();
    const hashB = crypto.createHash('sha256').update(b).digest();
    return crypto.timingSafeEqual(hashA, hashB);
}

function base64UrlEncode(input) {
    return Buffer.from(input).toString('base64url');
}

function base64UrlDecode(input) {
    return Buffer.from(input, 'base64url').toString('utf8');
}

function signToken(payload, ttlSeconds = 60 * 60 * 12) {
    const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const nowSec = Math.floor(Date.now() / 1000);
    const body = base64UrlEncode(JSON.stringify({
        ...payload,
        iat: nowSec,
        exp: nowSec + ttlSeconds
    }));
    const sig = crypto
        .createHmac('sha256', getAuthSecret())
        .update(`${header}.${body}`)
        .digest('base64url');
    return `${header}.${body}.${sig}`;
}

function verifyToken(token) {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, body, sig] = parts;
    const expectedSig = crypto
        .createHmac('sha256', getAuthSecret())
        .update(`${header}.${body}`)
        .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return null;
    }

    try {
        const parsed = JSON.parse(base64UrlDecode(body));
        if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
            return null;
        }
        return parsed;
    } catch (_) {
        return null;
    }
}

function extractBearerToken(req) {
    const authHeader = req.headers && req.headers.authorization;
    if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim();
    }
    return null;
}

function authenticate(req, res, next) {
    const token = extractBearerToken(req);
    const decoded = verifyToken(token);
    if (!decoded) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    req.user = decoded;
    return next();
}

function requireRole(...allowedRoles) {
    return (req, res, next) => {
        const token = extractBearerToken(req);
        const decoded = verifyToken(token);
        if (!decoded) {
            return res.status(401).json({ error: 'Authentication required' });
        }
        if (!allowedRoles.includes(decoded.role)) {
            return res.status(403).json({ error: 'Insufficient permissions' });
        }
        req.user = decoded;
        return next();
    };
}

function authenticateSocket(socket) {
    const authToken = socket.handshake && socket.handshake.auth && socket.handshake.auth.token;
    if (authToken) return verifyToken(authToken);

    const headerAuth = socket.handshake && socket.handshake.headers && socket.handshake.headers.authorization;
    if (headerAuth && headerAuth.startsWith('Bearer ')) {
        return verifyToken(headerAuth.slice(7).trim());
    }
    return null;
}

/**
 * Operator account store backed by Supabase AdminAccount table with in-memory fallback
 * when the table has not yet been provisioned.
 */
function createAccountStore(supabase) {
    const memoryAccounts = new Map();

    const isProd = process.env.NODE_ENV === 'production';
    const allowDemo = process.env.ENABLE_DEMO_AUTH === 'true' || (!isProd && process.env.ENABLE_DEMO_AUTH !== 'false');

    const seedDefaults = [];
    if (process.env.ADMIN_DEFAULT_EMAIL && process.env.ADMIN_DEFAULT_PASSWORD) {
        seedDefaults.push({
            email: process.env.ADMIN_DEFAULT_EMAIL.trim().toLowerCase(),
            name: 'Administrator',
            role: 'admin',
            password: process.env.ADMIN_DEFAULT_PASSWORD
        });
    } else if (allowDemo) {
        seedDefaults.push({
            email: 'admin@gmail.com',
            name: 'Admin',
            role: 'admin',
            password: process.env.ADMIN_DEFAULT_PASSWORD || 'admin123'
        });
    }

    if (process.env.GOV_DEFAULT_EMAIL && process.env.GOV_DEFAULT_PASSWORD) {
        seedDefaults.push({
            email: process.env.GOV_DEFAULT_EMAIL.trim().toLowerCase(),
            name: 'Civil Supplies Department',
            role: 'gov',
            password: process.env.GOV_DEFAULT_PASSWORD
        });
    } else if (allowDemo) {
        seedDefaults.push({
            email: 'admin@gov.in',
            name: 'Civil Supplies Department',
            role: 'gov',
            password: process.env.GOV_DEFAULT_PASSWORD || 'gov123'
        });
    }

    for (const acc of seedDefaults) {
        memoryAccounts.set(`${acc.role}:${acc.email}`, {
            email: acc.email,
            name: acc.name,
            role: acc.role,
            password_hash: hashPassword(acc.password),
            isDemo: true
        });
    }

    function isMissingTableError(error) {
        if (!error) return false;
        const msg = String(error.message || '');
        return error.code === '42P01'
            || error.code === 'PGRST205'
            || msg.includes('Could not find the table')
            || msg.includes('does not exist');
    }

    function normalizeAccountRow(row, cleanEmail) {
        if (!row) return null;
        return {
            ...row,
            email: cleanEmail || String(row.email || '').replace(/^(admin|gov)::/i, '')
        };
    }

    async function findAccount(email, role) {
        const normalized = String(email || '').trim().toLowerCase();
        if (!normalized) return null;
        const scopedAlias = `${role}::${normalized}`;

        if (supabase) {
            try {
                const { data, error } = await supabase
                    .from('AdminAccount')
                    .select('id, email, name, role, password_hash')
                    .in('email', [normalized, scopedAlias])
                    .eq('role', role)
                    .limit(2);

                if (!error && Array.isArray(data) && data.length > 0) {
                    const exact = data.find(r => r.email === normalized) || data[0];
                    return normalizeAccountRow(exact, normalized);
                }
            } catch (_) {
                // Table may not exist yet; fall through to in-memory store
            }
        }

        const direct = memoryAccounts.get(`${role}:${normalized}`);
        if (direct) return direct;

        // Allow shorthand username 'admin' to match configured default admin in dev demo mode
        if (role === 'admin' && allowDemo && normalized === 'admin') {
            return memoryAccounts.get('admin:admin@gmail.com') || null;
        }
        return null;
    }

    async function hasPersistedAccount(role) {
        if (supabase) {
            try {
                const { data, error } = await supabase
                    .from('AdminAccount')
                    .select('email, role')
                    .eq('role', role);

                if (!error && Array.isArray(data)) {
                    const realRows = data.filter(
                        r => !/^test_.*@pds\.local$/i.test(String(r.email || '').replace(/^(admin|gov)::/i, ''))
                    );
                    if (realRows.length > 0) {
                        return true;
                    }
                }
            } catch (_) {
                // Fall back to runtime memory check
            }
        }

        for (const acc of memoryAccounts.values()) {
            if (acc.role === role && !acc.isDemo) {
                return true;
            }
        }
        return false;
    }

    async function insertAccountRow(record) {
        try {
            const { error } = await supabase.from('AdminAccount').insert([record]);
            if (!error) return { ok: true };
            return { ok: false, error };
        } catch (err) {
            if (err && (err.code || err.message)) {
                return { ok: false, error: err };
            }
            throw err;
        }
    }

    async function createAccount({ email, name, role, password }) {
        const normalized = String(email || '').trim().toLowerCase();
        const displayName = String(name || normalized.split('@')[0] || 'Operator').trim();
        const password_hash = hashPassword(password);

        const existing = await findAccount(normalized, role);
        if (existing) {
            const err = new Error('An account with this email already exists');
            err.status = 409;
            throw err;
        }

        const record = { email: normalized, name: displayName, role, password_hash };

        if (supabase) {
            try {
                let res = await insertAccountRow(record);
                if (!res.ok && res.error && res.error.code === '23505') {
                    // Check if the duplicate came from the same role or legacy single-column email constraint
                    const sameRoleExisting = await findAccount(normalized, role);
                    if (sameRoleExisting) {
                        const dupErr = new Error('An account with this email already exists');
                        dupErr.status = 409;
                        throw dupErr;
                    }
                    res = await insertAccountRow({ ...record, email: `${role}::${normalized}` });
                    if (!res.ok && res.error && res.error.code === '23505') {
                        const dupErr = new Error('An account with this email already exists');
                        dupErr.status = 409;
                        throw dupErr;
                    }
                }

                if (!res.ok && res.error) {
                    const msg = String(res.error.message || '');
                    const missingTable = isMissingTableError(res.error);
                    if (!missingTable || process.env.NODE_ENV === 'production') {
                        console.error('❌ Failed to persist operator account in Supabase:', msg);
                        const dbErr = new Error('Unable to save operator account in database. Please try again.');
                        dbErr.status = 503;
                        throw dbErr;
                    }
                }
            } catch (err) {
                if (err.status === 409 || err.status === 503) throw err;
                console.error('❌ Unexpected database error while creating operator account:', err && err.message);
                const dbErr = new Error('Unable to reach database to save operator account.');
                dbErr.status = 503;
                throw dbErr;
            }
        }

        memoryAccounts.set(`${role}:${normalized}`, { ...record, isDemo: false });
        return { email: normalized, name: displayName, role };
    }

    async function updateAccountPassword({ email, role, newPassword }) {
        const normalized = String(email || '').trim().toLowerCase();
        const existing = await findAccount(normalized, role);
        if (!existing) {
            return null;
        }

        const newHash = hashPassword(newPassword);

        if (supabase) {
            try {
                let query = supabase
                    .from('AdminAccount')
                    .update({ password_hash: newHash });

                if (existing.id !== undefined && existing.id !== null) {
                    query = query.eq('id', existing.id);
                } else {
                    query = query.in('email', [normalized, `${role}::${normalized}`]).eq('role', role);
                }

                const { error } = await query;
                if (error) {
                    const missingTable = isMissingTableError(error);
                    if (!missingTable || process.env.NODE_ENV === 'production') {
                        console.error('❌ Failed to update operator password in Supabase:', error.message);
                        const dbErr = new Error('Unable to update password in database. Please try again.');
                        dbErr.status = 503;
                        throw dbErr;
                    }
                }
            } catch (err) {
                if (err.status === 503) throw err;
                console.error('❌ Unexpected database error while updating password:', err && err.message);
                const dbErr = new Error('Unable to reach database to update password.');
                dbErr.status = 503;
                throw dbErr;
            }
        }

        memoryAccounts.set(`${role}:${normalized}`, {
            ...existing,
            email: normalized,
            password_hash: newHash,
            isDemo: false
        });
        return { email: normalized, name: existing.name, role };
    }

    return { findAccount, createAccount, hasPersistedAccount, updateAccountPassword };
}

module.exports = {
    getAuthSecret,
    isValidEmail,
    hashPassword,
    verifyPassword,
    timingSafeStringEqual,
    signToken,
    verifyToken,
    authenticate,
    requireRole,
    authenticateSocket,
    createAccountStore
};
