const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.DISABLE_AUTO_LISTEN = 'true';
process.env.AUTH_SECRET = 'test-auth-secret-at-least-32-chars-long';
process.env.NODE_ENV = 'test';

const { createApp } = require('../server');
const { hashPassword, verifyPassword, signToken, verifyToken } = require('../auth');

function createMockSupabase() {
    const tables = {
        Stock: [{ id: 1, rice: 100, wheat: 50, sugar: 20, oil: 10, dal: 10, salt: 10, soap: 10 }],
        User: [{ rationCard: '231234567890', name: 'Ganesh', family_members: 4, district: 'Vijayawada', monthly_income: 4500, age: 42 }],
        Booking: [],
        AdminAccount: [],
        Shipment: [],
        SmsNotification: [],
        Feedback: []
    };

    function clone(v) {
        return JSON.parse(JSON.stringify(v));
    }

    return {
        tables,
        from(tableName) {
            const state = {
                filters: [],
                inFilters: [],
                limitCount: null,
                action: 'select',
                payload: null,
                headOnly: false,
                countMode: null
            };

            const builder = {
                select(_cols, opts) {
                    if (opts && opts.head) state.headOnly = true;
                    if (opts && opts.count) state.countMode = opts.count;
                    return builder;
                },
                insert(rows) {
                    state.action = 'insert';
                    state.payload = rows;
                    return builder;
                },
                update(obj) {
                    state.action = 'update';
                    state.payload = obj;
                    return builder;
                },
                eq(col, val) {
                    state.filters.push([col, val]);
                    return builder;
                },
                in(col, vals) {
                    state.inFilters.push([col, vals]);
                    return builder;
                },
                order() {
                    return builder;
                },
                limit(n) {
                    state.limitCount = n;
                    return builder;
                },
                async maybeSingle() {
                    const res = await exec();
                    return { data: res.data && res.data.length > 0 ? res.data[0] : null, error: res.error };
                },
                async single() {
                    const res = await exec();
                    return { data: res.data && res.data.length > 0 ? res.data[0] : null, error: res.error };
                },
                then(resolve, reject) {
                    return exec().then(resolve, reject);
                }
            };

            async function exec() {
                const rows = tables[tableName] || (tables[tableName] = []);
                const matches = (r) =>
                    state.filters.every(([c, v]) => String(r[c]) === String(v)) &&
                    state.inFilters.every(([c, vals]) => vals.includes(r[c]));

                if (state.action === 'insert') {
                    const inserted = state.payload.map(item => {
                        const copy = clone({ id: item.id || Date.now() + Math.floor(Math.random() * 1000), ...item });
                        if (tableName === 'AdminAccount' && rows.some(r => r.email === copy.email)) {
                            const err = new Error('duplicate');
                            err.code = '23505';
                            throw err;
                        }
                        rows.push(copy);
                        return clone(copy);
                    });
                    return { data: inserted, error: null };
                }

                if (state.action === 'update') {
                    const updated = [];
                    for (let i = 0; i < rows.length; i++) {
                        if (matches(rows[i])) {
                            rows[i] = { ...rows[i], ...clone(state.payload) };
                            updated.push(clone(rows[i]));
                        }
                    }
                    return { data: updated, error: null };
                }

                let filtered = rows.filter(matches).map(clone);
                const count = filtered.length;
                if (typeof state.limitCount === 'number') {
                    filtered = filtered.slice(0, state.limitCount);
                }
                if (state.headOnly) {
                    return { data: null, count, error: null };
                }
                return { data: filtered, count, error: null };
            }

            return builder;
        }
    };
}

function requestJson(port, method, reqPath, body = null, token = null) {
    return new Promise((resolve, reject) => {
        const headers = {};
        const payload = body ? JSON.stringify(body) : null;
        if (payload) {
            headers['Content-Type'] = 'application/json';
            headers['Content-Length'] = Buffer.byteLength(payload);
        }
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        const req = http.request({ hostname: '127.0.0.1', port, path: reqPath, method, headers }, (res) => {
            let raw = '';
            res.on('data', chunk => { raw += chunk; });
            res.on('end', () => {
                let data = raw;
                try { data = JSON.parse(raw); } catch (_) {}
                resolve({ status: res.statusCode, headers: res.headers, data });
            });
        });
        req.on('error', reject);
        if (payload) req.write(payload);
        req.end();
    });
}

describe('Auth & Crypto Helpers', () => {
    it('hashes and verifies passwords with scrypt timingSafeEqual', () => {
        const hash = hashPassword('Str0ngP@ss!');
        assert.ok(hash.includes(':'));
        assert.equal(verifyPassword('Str0ngP@ss!', hash), true);
        assert.equal(verifyPassword('WrongPass', hash), false);
    });

    it('signs and verifies tokens and rejects tampering', () => {
        const token = signToken({ sub: 'admin@example.com', role: 'admin' }, 60);
        const decoded = verifyToken(token);
        assert.equal(decoded.role, 'admin');

        const tampered = token.slice(0, -4) + 'aaaa';
        assert.equal(verifyToken(tampered), null);
    });
});

describe('API Security, Booking Integrity & Stock Concurrency', () => {
    let server;
    let port;
    let mockDb;
    let adminToken;
    let govToken;
    let userToken;

    before(async () => {
        mockDb = createMockSupabase();
        const instance = createApp({ supabase: mockDb });
        server = instance.server;
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
        port = server.address().port;
    });

    after(async () => {
        if (server) await new Promise(resolve => server.close(resolve));
    });

    it('exposes /health with security headers and no x-powered-by', async () => {
        const res = await requestJson(port, 'GET', '/health');
        assert.equal(res.status, 200);
        assert.equal(res.data.status, 'ok');
        assert.equal(res.data.schemaReady, true);
        assert.deepEqual(res.data.missingTables, []);
        assert.equal(res.headers['x-powered-by'], undefined);
        assert.equal(res.headers['x-content-type-options'], 'nosniff');
        assert.equal(res.headers['x-frame-options'], 'SAMEORIGIN');
    });

    it('allows same-origin requests and blocks untrusted cross-origins in production', async () => {
        const prevEnv = process.env.NODE_ENV;
        try {
            process.env.NODE_ENV = 'production';
            const sameOriginRes = await new Promise((resolve, reject) => {
                const req = http.request({
                    hostname: '127.0.0.1',
                    port,
                    path: '/api/system/status',
                    method: 'GET',
                    headers: { Origin: `http://127.0.0.1:${port}` }
                }, res => {
                    res.resume();
                    res.on('end', () => resolve({ status: res.statusCode, acao: res.headers['access-control-allow-origin'] }));
                });
                req.on('error', reject);
                req.end();
            });
            assert.equal(sameOriginRes.status, 200);
            assert.equal(sameOriginRes.acao, `http://127.0.0.1:${port}`);

            const crossOriginRes = await new Promise((resolve, reject) => {
                const req = http.request({
                    hostname: '127.0.0.1',
                    port,
                    path: '/api/system/status',
                    method: 'GET',
                    headers: { Origin: 'https://evil.example.com' }
                }, res => {
                    res.resume();
                    res.on('end', () => resolve({ status: res.statusCode }));
                });
                req.on('error', reject);
                req.end();
            });
            assert.equal(crossOriginRes.status, 403);

            // Allows HTTPS Vercel deployment origins by default without leaking Access-Control-Allow-Origin to untrusted domains
            const vercelOriginRes = await new Promise((resolve, reject) => {
                const req = http.request({
                    hostname: '127.0.0.1',
                    port,
                    path: '/api/auth/status',
                    method: 'GET',
                    headers: { Origin: 'https://smart-pds-frontend.vercel.app' }
                }, res => {
                    res.resume();
                    res.on('end', () => resolve({ status: res.statusCode, acao: res.headers['access-control-allow-origin'] }));
                });
                req.on('error', reject);
                req.end();
            });
            assert.equal(vercelOriginRes.status, 200);
            assert.equal(vercelOriginRes.acao, 'https://smart-pds-frontend.vercel.app');

            // Can pin to exact custom origin by setting ALLOW_VERCEL_ORIGINS=false
            const prevVercelAllow = process.env.ALLOW_VERCEL_ORIGINS;
            try {
                process.env.ALLOW_VERCEL_ORIGINS = 'false';
                const pinnedRejectRes = await new Promise((resolve, reject) => {
                    const req = http.request({
                        hostname: '127.0.0.1',
                        port,
                        path: '/api/auth/status',
                        method: 'GET',
                        headers: { Origin: 'https://smart-pds-frontend.vercel.app' }
                    }, res => {
                        res.resume();
                        res.on('end', () => resolve({ status: res.statusCode }));
                    });
                    req.on('error', reject);
                    req.end();
                });
                assert.equal(pinnedRejectRes.status, 403);
            } finally {
                if (prevVercelAllow === undefined) delete process.env.ALLOW_VERCEL_ORIGINS;
                else process.env.ALLOW_VERCEL_ORIGINS = prevVercelAllow;
            }
        } finally {
            process.env.NODE_ENV = prevEnv;
        }
    });

    it('rejects unauthenticated requests to protected routes', async () => {
        assert.equal((await requestJson(port, 'GET', '/api/admin/stock')).status, 401);
        assert.equal((await requestJson(port, 'POST', '/api/admin/stock', { item: 'rice', delta: 10 })).status, 401);
        assert.equal((await requestJson(port, 'POST', '/api/bookings', { rationCard: '231234567890', date: '2026-12-01', time: '9–10 AM' })).status, 401);
        assert.equal((await requestJson(port, 'GET', '/api/bookings')).status, 401);
    });

    it('registers and logs in admin, gov, and beneficiary users with RBAC', async () => {
        const adminSignup = await requestJson(port, 'POST', '/api/auth/admin/signup', {
            email: 'ops@pds.in',
            password: 'AdminPassword123'
        });
        assert.equal(adminSignup.status, 201);
        assert.ok(adminSignup.data.token); // Issues login token directly on one-time signup

        const adminLogin = await requestJson(port, 'POST', '/api/auth/admin/login', {
            email: 'ops@pds.in',
            password: 'AdminPassword123'
        });
        assert.equal(adminLogin.status, 200);
        assert.ok(adminLogin.data.token);
        adminToken = adminLogin.data.token;

        const govSignup = await requestJson(port, 'POST', '/api/auth/gov/signup', {
            name: 'District Supply Officer',
            email: 'dso@gov.in',
            password: 'GovPassword123'
        });
        assert.equal(govSignup.status, 201);

        const govLogin = await requestJson(port, 'POST', '/api/auth/gov/login', {
            email: 'dso@gov.in',
            password: 'GovPassword123'
        });
        assert.equal(govLogin.status, 200);
        govToken = govLogin.data.token;

        const custLogin = await requestJson(port, 'POST', '/api/login', { rationCard: '231234567890' });
        assert.equal(custLogin.status, 200);
        assert.ok(custLogin.data.token);
        assert.equal(custLogin.data.quota.rice, 20); // 4 members * 5kg
        userToken = custLogin.data.token;

        // Beneficiary cannot access admin stock mutation or gov shipment dispatch
        assert.equal((await requestJson(port, 'POST', '/api/admin/stock', { item: 'rice', delta: 10 }, userToken)).status, 403);
        assert.equal((await requestJson(port, 'POST', '/api/gov/shipments', { shop: 'Shop 1', rice: 100 }, userToken)).status, 403);
    });

    it('restricts operator signup in production and enforces invite codes', async () => {
        const prevEnv = process.env.NODE_ENV;
        const prevAdminCode = process.env.ADMIN_INVITE_CODE;
        try {
            process.env.NODE_ENV = 'production';
            delete process.env.ADMIN_INVITE_CODE;

            // Public admin signup blocked in production without invite code or operator token
            const blocked = await requestJson(port, 'POST', '/api/auth/admin/signup', {
                email: 'attacker@example.com',
                password: 'StrongPassword123'
            });
            assert.equal(blocked.status, 403);

            // Authenticated admin can register another admin
            const authorized = await requestJson(port, 'POST', '/api/auth/admin/signup', {
                email: 'ops2@pds.in',
                password: 'AdminPassword123'
            }, adminToken);
            assert.equal(authorized.status, 201);

            // Invite code enforcement
            process.env.ADMIN_INVITE_CODE = 'super-secret-invite-2026';
            const wrongCode = await requestJson(port, 'POST', '/api/auth/admin/signup', {
                email: 'ops3@pds.in',
                password: 'AdminPassword123',
                inviteCode: 'wrong'
            });
            assert.equal(wrongCode.status, 403);

            const validCode = await requestJson(port, 'POST', '/api/auth/admin/signup', {
                email: 'ops3@pds.in',
                password: 'AdminPassword123',
                inviteCode: 'super-secret-invite-2026'
            });
            assert.equal(validCode.status, 201);
        } finally {
            process.env.NODE_ENV = prevEnv;
            if (prevAdminCode === undefined) delete process.env.ADMIN_INVITE_CODE;
            else process.env.ADMIN_INVITE_CODE = prevAdminCode;
        }
    });

    it('prevents cross-user booking, double booking, and double collection', async () => {
        // Cross-user attempt rejected
        const cross = await requestJson(port, 'POST', '/api/bookings', {
            rationCard: '214785236985',
            date: '2026-12-01',
            time: '9–10 AM'
        }, userToken);
        assert.equal(cross.status, 403);

        // First booking succeeds
        const createRes = await requestJson(port, 'POST', '/api/bookings', {
            customerName: 'Ganesh',
            rationCard: '231234567890',
            date: '2026-12-01',
            time: '9–10 AM',
            selectedItems: ['rice', 'dal']
        }, userToken);
        assert.equal(createRes.status, 201);
        const bookingId = createRes.data.id;
        assert.ok(createRes.data.hash);

        // Duplicate booking on same card + date rejected with 409
        const dupRes = await requestJson(port, 'POST', '/api/bookings', {
            customerName: 'Ganesh',
            rationCard: '231234567890',
            date: '2026-12-01',
            time: '10–11 AM'
        }, userToken);
        assert.equal(dupRes.status, 409);

        // Beneficiary cannot mark own booking collected
        const selfCollect = await requestJson(port, 'POST', '/api/update-status', {
            id: bookingId,
            status: 'collected',
            items: ['rice', 'dal']
        }, userToken);
        assert.equal(selfCollect.status, 403);

        // Admin marks collected
        const adminCollect = await requestJson(port, 'POST', '/api/update-status', {
            id: bookingId,
            status: 'collected',
            family_members: 4,
            items: ['rice', 'dal']
        }, adminToken);
        assert.equal(adminCollect.status, 200);

        // Duplicate collection rejected with 409
        const secondCollect = await requestJson(port, 'POST', '/api/update-status', {
            id: bookingId,
            status: 'collected',
            family_members: 4,
            items: ['rice']
        }, adminToken);
        assert.equal(secondCollect.status, 409);

        // Check stock deduction (100 - 20 = 80 rice, 10 - 1 = 9 dal)
        const stockRes = await requestJson(port, 'GET', '/api/admin/stock', null, adminToken);
        assert.equal(stockRes.data.rice, 80);
        assert.equal(stockRes.data.dal, 9);
    });

    it('serializes concurrent stock adjustments and clamps at zero', async () => {
        const results = await Promise.all([
            requestJson(port, 'POST', '/api/admin/stock', { item: 'wheat', delta: 10 }, adminToken),
            requestJson(port, 'POST', '/api/admin/stock', { item: 'wheat', delta: 15 }, adminToken),
            requestJson(port, 'POST', '/api/admin/stock', { item: 'wheat', delta: -5 }, adminToken)
        ]);
        results.forEach(r => assert.equal(r.status, 200));

        const finalStock = await requestJson(port, 'GET', '/api/admin/stock', null, adminToken);
        assert.equal(finalStock.data.wheat, 70); // 50 + 10 + 15 - 5

        // Clamp negative update at 0
        const clampRes = await requestJson(port, 'POST', '/api/admin/stock', { item: 'soap', delta: -999 }, adminToken);
        assert.equal(clampRes.status, 200);
        assert.equal(clampRes.data.soap, 0);
    });

    it('persists gov shipments and prevents double acceptance', async () => {
        const dispatch = await requestJson(port, 'POST', '/api/gov/shipments', {
            shop: 'Shop 1 - Main',
            rice: 250,
            oil: 40
        }, govToken);
        assert.equal(dispatch.status, 201);
        const shipmentId = dispatch.data.id;

        const accept = await requestJson(port, 'POST', `/api/admin/shipments/${shipmentId}/accept`, {}, adminToken);
        assert.equal(accept.status, 200);
        assert.equal(accept.data.stock.rice, 330); // 80 + 250
        assert.equal(accept.data.stock.oil, 50);   // 10 + 40

        const acceptAgain = await requestJson(port, 'POST', `/api/admin/shipments/${shipmentId}/accept`, {}, adminToken);
        assert.equal(acceptAgain.status, 409);
    });

    it('handles /api/feedback cleanly', async () => {
        const bad = await requestJson(port, 'POST', '/api/feedback', { rating: 10 });
        assert.equal(bad.status, 400);

        const good = await requestJson(port, 'POST', '/api/feedback', { rating: 5, comment: 'Smooth experience' });
        assert.equal(good.status, 201);
        assert.ok(good.data.sentiment);
    });

    it('validates dates, enforces per-slot capacity, pause state, and rescheduling', async () => {
        // Invalid calendar date rejected
        const invalidDate = await requestJson(port, 'POST', '/api/bookings', {
            rationCard: '231234567890',
            date: '2026-02-31',
            time: '9–10 AM'
        }, userToken);
        assert.equal(invalidDate.status, 400);

        // Emergency flag sets isPriority and supports cross-date rescheduling
        const created = await requestJson(port, 'POST', '/api/bookings', {
            customerName: 'Ganesh',
            rationCard: '231234567890',
            date: '2026-12-03',
            time: '10–11 AM',
            emergency: true,
            selectedItems: ['rice']
        }, userToken);
        assert.equal(created.status, 201);
        assert.equal(created.data.isPriority, true);

        const resched = await requestJson(port, 'POST', '/api/bookings', {
            id: created.data.id,
            rationCard: '231234567890',
            date: '2026-12-04',
            time: '11–12 PM',
            reschedule: true
        }, userToken);
        assert.equal(resched.status, 200);
        assert.equal(resched.data.date, '2026-12-04');
        assert.equal(resched.data.time, '11–12 PM');
        assert.equal(resched.data.status, 'rebooked');

        // Fill slot '8–9 AM' on 2026-12-05 up to 30 bookings
        for (let i = 0; i < 30; i++) {
            mockDb.tables.Booking.push({
                id: 900000 + i,
                customerName: `User ${i}`,
                rationCard: `2999999999${String(i).padStart(2, '0')}`,
                date: '2026-12-05',
                time: '8–9 AM',
                status: 'booked'
            });
        }
        const fullSlot = await requestJson(port, 'POST', '/api/bookings', {
            customerName: 'Ganesh',
            rationCard: '231234567890',
            date: '2026-12-05',
            time: '8:00 AM - 9:00 AM'
        }, userToken);
        assert.equal(fullSlot.status, 409);

        // Pause bookings globally as admin
        const pauseRes = await requestJson(port, 'POST', '/api/admin/pause-bookings', { paused: true }, adminToken);
        assert.equal(pauseRes.status, 200);
        assert.equal(pauseRes.data.paused, true);

        const sysStatus = await requestJson(port, 'GET', '/api/system/status');
        assert.equal(sysStatus.status, 200);
        assert.equal(sysStatus.data.bookingsPaused, true);

        const pausedAttempt = await requestJson(port, 'POST', '/api/bookings', {
            customerName: 'Ganesh',
            rationCard: '231234567890',
            date: '2026-12-06',
            time: '9–10 AM'
        }, userToken);
        assert.equal(pausedAttempt.status, 503);

        // Resume bookings
        const resumeRes = await requestJson(port, 'POST', '/api/admin/pause-bookings', { paused: false }, adminToken);
        assert.equal(resumeRes.status, 200);
        assert.equal(resumeRes.data.paused, false);
    });

    it('rejects invalid booking status and returns JSON for 404/malformed JSON', async () => {
        const badStatus = await requestJson(port, 'POST', '/api/update-status', {
            id: 1,
            status: 'invalid_state'
        }, adminToken);
        assert.equal(badStatus.status, 400);

        const notFound = await requestJson(port, 'GET', '/api/does-not-exist');
        assert.equal(notFound.status, 404);
        assert.equal(notFound.data.error, 'API endpoint not found');

        const badJson = await new Promise((resolve, reject) => {
            const req = http.request({
                hostname: '127.0.0.1',
                port,
                path: '/api/feedback',
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Content-Length': 5 }
            }, (res) => {
                let raw = '';
                res.on('data', chunk => { raw += chunk; });
                res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(raw) }));
            });
            req.on('error', reject);
            req.write('{bad}');
            req.end();
        });
        assert.equal(badJson.status, 400);
        assert.equal(badJson.data.error, 'Malformed JSON request body');
    });
});

describe('One-Time Bootstrap Signup, Real Email Validation & Dual-Role Email Support', () => {
    let server;
    let port;
    let mockDb;

    before(async () => {
        mockDb = createMockSupabase();
        const instance = createApp({ supabase: mockDb });
        server = instance.server;
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
        port = server.address().port;
    });

    after(async () => {
        if (server) await new Promise(resolve => server.close(resolve));
    });

    it('rejects invalid email addresses on operator signup', async () => {
        const bad1 = await requestJson(port, 'POST', '/api/auth/admin/signup', {
            email: 'not-an-email',
            password: 'Password123'
        });
        assert.equal(bad1.status, 400);

        const bad2 = await requestJson(port, 'POST', '/api/auth/gov/signup', {
            name: 'Officer',
            email: 'bad@localhost',
            password: 'Password123'
        });
        assert.equal(bad2.status, 400);
    });

    it('allows one-time first admin and gov signup in production without invite code, then locks subsequent signups', async () => {
        const prevEnv = process.env.NODE_ENV;
        const prevAdminCode = process.env.ADMIN_INVITE_CODE;
        const prevGovCode = process.env.GOV_INVITE_CODE;
        try {
            process.env.NODE_ENV = 'production';
            process.env.ADMIN_INVITE_CODE = 'secret-admin-code';
            process.env.GOV_INVITE_CODE = 'secret-gov-code';

            const beforeStatus = await requestJson(port, 'GET', '/api/auth/status');
            assert.equal(beforeStatus.status, 200);
            assert.equal(beforeStatus.data.admin.registered, false);
            assert.equal(beforeStatus.data.admin.openSignup, true);
            assert.equal(beforeStatus.data.admin.requiresInvite, false);
            assert.equal(beforeStatus.data.gov.registered, false);
            assert.equal(beforeStatus.data.gov.openSignup, true);

            // First-time one-time signup succeeds without invite code
            const firstAdmin = await requestJson(port, 'POST', '/api/auth/admin/signup', {
                name: 'Primary Admin',
                email: 'real.admin@gmail.com',
                password: 'StrongPassword123'
            });
            assert.equal(firstAdmin.status, 201);
            assert.ok(firstAdmin.data.token);
            const firstAdminDecoded = verifyToken(firstAdmin.data.token);
            assert.ok((firstAdminDecoded.exp - firstAdminDecoded.iat) >= 60 * 60 * 24 * 29);

            const firstGov = await requestJson(port, 'POST', '/api/auth/gov/signup', {
                name: 'State Nodal Officer',
                email: 'officer@ap.gov.in',
                password: 'GovStrongPassword123'
            });
            assert.equal(firstGov.status, 201);
            assert.ok(firstGov.data.token);

            // Status now reflects one-time signup complete and invite required for additional operators
            const afterStatus = await requestJson(port, 'GET', '/api/auth/status');
            assert.equal(afterStatus.status, 200);
            assert.equal(afterStatus.data.admin.registered, true);
            assert.equal(afterStatus.data.admin.openSignup, false);
            assert.equal(afterStatus.data.admin.requiresInvite, true);
            assert.equal(afterStatus.data.gov.registered, true);
            assert.equal(afterStatus.data.gov.openSignup, false);
            assert.equal(afterStatus.data.gov.requiresInvite, true);

            // Second public signup without invite code is rejected
            const secondAdminBlocked = await requestJson(port, 'POST', '/api/auth/admin/signup', {
                email: 'second.admin@gmail.com',
                password: 'StrongPassword123'
            });
            assert.equal(secondAdminBlocked.status, 403);

            // Duplicate signup for already-registered email with valid invite returns 409
            const dupAdmin = await requestJson(port, 'POST', '/api/auth/admin/signup', {
                email: 'real.admin@gmail.com',
                password: 'StrongPassword123',
                inviteCode: 'secret-admin-code'
            });
            assert.equal(dupAdmin.status, 409);

            // Same real email can register & log in for gov role independently
            const sameEmailGov = await requestJson(port, 'POST', '/api/auth/gov/signup', {
                name: 'Dual Role Official',
                email: 'real.admin@gmail.com',
                password: 'GovDualPassword123',
                inviteCode: 'secret-gov-code'
            });
            assert.equal(sameEmailGov.status, 201);
            assert.equal(sameEmailGov.data.user.email, 'real.admin@gmail.com');

            const sameEmailGovLogin = await requestJson(port, 'POST', '/api/auth/gov/login', {
                email: 'real.admin@gmail.com',
                password: 'GovDualPassword123'
            });
            assert.equal(sameEmailGovLogin.status, 200);
            assert.equal(sameEmailGovLogin.data.user.email, 'real.admin@gmail.com');
            assert.equal(sameEmailGovLogin.data.user.role, 'gov');

            const sameEmailAdminLogin = await requestJson(port, 'POST', '/api/auth/admin/login', {
                email: 'real.admin@gmail.com',
                password: 'StrongPassword123'
            });
            assert.equal(sameEmailAdminLogin.status, 200);
            assert.equal(sameEmailAdminLogin.data.user.email, 'real.admin@gmail.com');
            assert.equal(sameEmailAdminLogin.data.user.role, 'admin');
        } finally {
            process.env.NODE_ENV = prevEnv;
            if (prevAdminCode === undefined) delete process.env.ADMIN_INVITE_CODE;
            else process.env.ADMIN_INVITE_CODE = prevAdminCode;
            if (prevGovCode === undefined) delete process.env.GOV_INVITE_CODE;
            else process.env.GOV_INVITE_CODE = prevGovCode;
        }
    });
});

describe('Admin & Gov Forgot / Reset Password Flow', () => {
    let server;
    let port;
    let mockDb;

    before(async () => {
        mockDb = createMockSupabase();
        const instance = createApp({ supabase: mockDb });
        server = instance.server;
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
        port = server.address().port;

        await requestJson(port, 'POST', '/api/auth/admin/signup', {
            name: 'Ops Admin',
            email: 'ops.reset@gmail.com',
            password: 'OldAdminPassword1'
        });
        await requestJson(port, 'POST', '/api/auth/gov/signup', {
            name: 'Gov Officer',
            email: 'ops.reset@gmail.com',
            password: 'OldGovPassword1'
        });
    });

    after(async () => {
        if (server) await new Promise(resolve => server.close(resolve));
    });

    it('rejects forgot-password for unregistered emails', async () => {
        const res = await requestJson(port, 'POST', '/api/auth/admin/forgot-password', {
            email: 'missing@gmail.com'
        });
        assert.equal(res.status, 404);
    });

    it('resets admin password with 6-digit verification code and prevents token reuse', async () => {
        const forgotRes = await requestJson(port, 'POST', '/api/auth/admin/forgot-password', {
            email: 'ops.reset@gmail.com'
        });
        assert.equal(forgotRes.status, 200);
        assert.ok(forgotRes.data.resetToken);
        assert.match(String(forgotRes.data.devOtp), /^\d{6}$/);

        // Wrong OTP fails
        const wrongOtp = forgotRes.data.devOtp === '000000' ? '999999' : '000000';
        const badReset = await requestJson(port, 'POST', '/api/auth/admin/reset-password', {
            email: 'ops.reset@gmail.com',
            otp: wrongOtp,
            resetToken: forgotRes.data.resetToken,
            newPassword: 'NewAdminPassword2'
        });
        assert.equal(badReset.status, 400);

        // Valid OTP resets password and returns session token
        const okReset = await requestJson(port, 'POST', '/api/auth/admin/reset-password', {
            email: 'ops.reset@gmail.com',
            otp: forgotRes.data.devOtp,
            resetToken: forgotRes.data.resetToken,
            newPassword: 'NewAdminPassword2'
        });
        assert.equal(okReset.status, 200);
        assert.ok(okReset.data.token);

        // Reusing same resetToken fails
        const reuseReset = await requestJson(port, 'POST', '/api/auth/admin/reset-password', {
            email: 'ops.reset@gmail.com',
            otp: forgotRes.data.devOtp,
            resetToken: forgotRes.data.resetToken,
            newPassword: 'AnotherPassword3'
        });
        assert.equal(reuseReset.status, 400);

        // Old password rejected, new password succeeds, and gov account password remains untouched
        const oldLogin = await requestJson(port, 'POST', '/api/auth/admin/login', {
            email: 'ops.reset@gmail.com',
            password: 'OldAdminPassword1'
        });
        assert.equal(oldLogin.status, 401);

        const newLogin = await requestJson(port, 'POST', '/api/auth/admin/login', {
            email: 'ops.reset@gmail.com',
            password: 'NewAdminPassword2'
        });
        assert.equal(newLogin.status, 200);

        const govStillOld = await requestJson(port, 'POST', '/api/auth/gov/login', {
            email: 'ops.reset@gmail.com',
            password: 'OldGovPassword1'
        });
        assert.equal(govStillOld.status, 200);
    });

    it('invalidates resetToken after 5 wrong OTP attempts and supports gov password reset', async () => {
        const govForgot = await requestJson(port, 'POST', '/api/auth/gov/forgot-password', {
            email: 'ops.reset@gmail.com'
        });
        assert.equal(govForgot.status, 200);
        const wrongOtp = govForgot.data.devOtp === '000000' ? '999999' : '000000';

        for (let i = 0; i < 5; i++) {
            const attempt = await requestJson(port, 'POST', '/api/auth/gov/reset-password', {
                email: 'ops.reset@gmail.com',
                otp: wrongOtp,
                resetToken: govForgot.data.resetToken,
                newPassword: 'NewGovPassword2'
            });
            assert.equal(attempt.status, 400);
        }

        // Even valid OTP is now rejected because token was locked after 5 failed attempts
        const lockedAttempt = await requestJson(port, 'POST', '/api/auth/gov/reset-password', {
            email: 'ops.reset@gmail.com',
            otp: govForgot.data.devOtp,
            resetToken: govForgot.data.resetToken,
            newPassword: 'NewGovPassword2'
        });
        assert.equal(lockedAttempt.status, 400);

        // Request fresh code and reset gov password cleanly
        const freshForgot = await requestJson(port, 'POST', '/api/auth/gov/forgot-password', {
            email: 'ops.reset@gmail.com'
        });
        assert.equal(freshForgot.status, 200);

        const freshReset = await requestJson(port, 'POST', '/api/auth/gov/reset-password', {
            email: 'ops.reset@gmail.com',
            otp: freshForgot.data.devOtp,
            resetToken: freshForgot.data.resetToken,
            newPassword: 'NewGovPassword2'
        });
        assert.equal(freshReset.status, 200);

        const govNewLogin = await requestJson(port, 'POST', '/api/auth/gov/login', {
            email: 'ops.reset@gmail.com',
            password: 'NewGovPassword2'
        });
        assert.equal(govNewLogin.status, 200);
    });

    it('requires email delivery configuration in production instead of leaking devOtp', async () => {
        const prevEnv = process.env.NODE_ENV;
        const prevResend = process.env.RESEND_API_KEY;
        const prevSmtpUser = process.env.SMTP_USER;
        const prevSmtpPass = process.env.SMTP_PASS;
        try {
            process.env.NODE_ENV = 'production';
            delete process.env.RESEND_API_KEY;
            delete process.env.SMTP_USER;
            delete process.env.SMTP_PASS;

            const prodForgot = await requestJson(port, 'POST', '/api/auth/admin/forgot-password', {
                email: 'ops.reset@gmail.com'
            });
            assert.equal(prodForgot.status, 503);
            assert.equal(prodForgot.data.devOtp, undefined);
        } finally {
            process.env.NODE_ENV = prevEnv;
            if (prevResend === undefined) delete process.env.RESEND_API_KEY;
            else process.env.RESEND_API_KEY = prevResend;
            if (prevSmtpUser === undefined) delete process.env.SMTP_USER;
            else process.env.SMTP_USER = prevSmtpUser;
            if (prevSmtpPass === undefined) delete process.env.SMTP_PASS;
            else process.env.SMTP_PASS = prevSmtpPass;
        }
    });
});

describe('Real-Time QR Scan, Customer Details Verification & Broadcast Flow', () => {
    const WebSocket = require('ws');
    let server;
    let port;
    let mockDb;
    let adminToken;
    let userToken;

    function connectSocketIoClient(targetPort, token) {
        return new Promise((resolve, reject) => {
            const events = [];
            const ws = new WebSocket(`ws://127.0.0.1:${targetPort}/socket.io/?EIO=4&transport=websocket`);
            let settled = false;

            const timer = setTimeout(() => {
                if (!settled) {
                    settled = true;
                    reject(new Error('Socket.IO handshake timeout'));
                }
            }, 4000);

            ws.on('message', (buf) => {
                const msg = buf.toString();
                if (msg === '2') {
                    ws.send('3');
                    return;
                }
                if (msg.startsWith('0')) {
                    ws.send(`40${JSON.stringify({ token })}`);
                    return;
                }
                if (msg.startsWith('40') && !settled) {
                    settled = true;
                    clearTimeout(timer);
                    resolve({
                        ws,
                        events,
                        waitForEvent(name, timeoutMs = 3000) {
                            const existing = events.find(e => e.name === name);
                            if (existing) return Promise.resolve(existing.payload);
                            return new Promise((resEv, rejEv) => {
                                const started = Date.now();
                                const iv = setInterval(() => {
                                    const found = events.find(e => e.name === name);
                                    if (found) {
                                        clearInterval(iv);
                                        resEv(found.payload);
                                    } else if (Date.now() - started > timeoutMs) {
                                        clearInterval(iv);
                                        rejEv(new Error(`Timed out waiting for event ${name}`));
                                    }
                                }, 15);
                            });
                        }
                    });
                    return;
                }
                if (msg.startsWith('42')) {
                    try {
                        const [name, payload] = JSON.parse(msg.slice(2));
                        events.push({ name, payload });
                    } catch (_) {}
                }
            });
            ws.on('error', (err) => {
                if (!settled) {
                    settled = true;
                    clearTimeout(timer);
                    reject(err);
                }
            });
        });
    }

    before(async () => {
        mockDb = createMockSupabase();
        const instance = createApp({ supabase: mockDb });
        server = instance.server;
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
        port = server.address().port;

        const adminSignup = await requestJson(port, 'POST', '/api/auth/admin/signup', {
            name: 'QR Admin',
            email: 'qr.admin@example.com',
            password: 'AdminPassword1'
        });
        assert.equal(adminSignup.status, 201);
        adminToken = adminSignup.data.token;

        const userLogin = await requestJson(port, 'POST', '/api/login', {
            rationCard: '231234567890'
        });
        assert.equal(userLogin.status, 200);
        userToken = userLogin.data.token;
    });

    after(async () => {
        if (server) await new Promise(resolve => server.close(resolve));
    });

    it('verifies downloaded Booking QR and Wallet QR with customer details and broadcasts collection in real time', async () => {
        const customerSocket = await connectSocketIoClient(port, userToken);
        const adminSocket = await connectSocketIoClient(port, adminToken);

        try {
            // 1. Customer books slot
            const d = new Date();
            d.setDate(d.getDate() + 1);
            const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

            const createRes = await requestJson(port, 'POST', '/api/bookings', {
                customerName: 'Ganesh',
                phone: '9988776655',
                rationCard: '231234567890',
                date: dateStr,
                time: '10–11 AM',
                family_members: 4,
                selectedItems: ['rice', 'oil']
            }, userToken);
            assert.equal(createRes.status, 201);
            const createdBooking = createRes.data;

            // Real-time new-booking arrives at admin socket
            const adminNewBooking = await adminSocket.waitForEvent('new-booking');
            assert.equal(String(adminNewBooking.id), String(createdBooking.id));

            // 2. Non-admin customer cannot access admin QR verification endpoint
            const forbiddenRes = await requestJson(port, 'POST', '/api/admin/verify-qr', {
                id: String(createdBooking.id),
                card: '231234567890'
            }, userToken);
            assert.equal(forbiddenRes.status, 403);

            // 3. Admin scans downloaded Digital Pass QR payload -> shows full customer & booking details awaiting admin verification
            const downloadedQrJson = JSON.stringify({
                id: String(createdBooking.id),
                card: '231234567890',
                name: 'Ganesh',
                cat: 'BPL (White)'
            });
            const verifyPassRes = await requestJson(port, 'POST', '/api/admin/verify-qr', {
                code: downloadedQrJson
            }, adminToken);
            assert.equal(verifyPassRes.status, 200);
            assert.equal(verifyPassRes.data.verified, false);
            assert.equal(verifyPassRes.data.awaitingAdminVerification, true);
            assert.equal(verifyPassRes.data.hashAuthentic, true);
            assert.equal(verifyPassRes.data.canDistribute, true);
            assert.equal(String(verifyPassRes.data.booking.id), String(createdBooking.id));
            assert.equal(verifyPassRes.data.customer.name, 'Ganesh');
            assert.equal(verifyPassRes.data.customer.rationCard, '231234567890');
            assert.equal(verifyPassRes.data.customer.district, 'Vijayawada');
            assert.equal(verifyPassRes.data.customer.family_members, 4);
            assert.equal(verifyPassRes.data.customer.quota.rice, 20);

            // 4. Admin scans Wallet Pass QR payload (rationCard only) -> resolves active booking & customer details
            const walletQrJson = JSON.stringify({
                rationCard: '231234567890',
                name: 'Ganesh',
                category: 'BPL (White)'
            });
            const verifyWalletRes = await requestJson(port, 'POST', '/api/admin/verify-qr', {
                code: walletQrJson
            }, adminToken);
            assert.equal(verifyWalletRes.status, 200);
            assert.equal(verifyWalletRes.data.awaitingAdminVerification, true);
            assert.equal(verifyWalletRes.data.canDistribute, true);
            assert.equal(String(verifyWalletRes.data.booking.id), String(createdBooking.id));

            // 5. Tampered QR hash is rejected cleanly (403)
            const tamperedRes = await requestJson(port, 'POST', '/api/admin/verify-qr', {
                id: String(createdBooking.id),
                hash: '0000000000tampered0000000000'
            }, adminToken);
            assert.equal(tamperedRes.status, 403);
            assert.equal(tamperedRes.data.rejectedReason, 'tampered');

            // 6. Expired past-date booking QR is rejected (409) and synced as expired in real time
            const expBookingRes = await requestJson(port, 'POST', '/api/bookings', {
                customerName: 'Srinu',
                phone: '9988776600',
                rationCard: '214785236985',
                date: '2025-01-01',
                time: '9–10 AM',
                family_members: 5,
                selectedItems: ['rice']
            }, adminToken);
            assert.equal(expBookingRes.status, 201);
            const expiredScanRes = await requestJson(port, 'POST', '/api/admin/verify-qr', {
                id: String(expBookingRes.data.id)
            }, adminToken);
            assert.equal(expiredScanRes.status, 409);
            assert.equal(expiredScanRes.data.rejected, true);
            assert.equal(expiredScanRes.data.rejectedReason, 'expired');

            // 7. Unknown QR code returns 404 cleanly
            const missingRes = await requestJson(port, 'POST', '/api/admin/verify-qr', {
                code: '999999999999'
            }, adminToken);
            assert.equal(missingRes.status, 404);

            // 8. Admin explicitly verifies customer & confirms distribution -> Customer & Admin receive real-time status & stock updates
            const releaseRes = await requestJson(port, 'POST', '/api/update-status', {
                id: createdBooking.id,
                status: 'collected',
                family_members: 4,
                items: ['rice', 'oil'],
                items_taken: 'rice, oil',
                collectorName: 'Srilatha',
                hash: createdBooking.hash
            }, adminToken);
            assert.equal(releaseRes.status, 200);
            assert.equal(releaseRes.data.booking.status, 'collected');
            assert.equal(releaseRes.data.booking.collectorName, 'Srilatha');
            assert.equal(releaseRes.data.stock.rice, 80);
            assert.equal(releaseRes.data.stock.oil, 9);

            const customerStatusEvent = await customerSocket.waitForEvent('status-changed');
            assert.equal(String(customerStatusEvent.id), String(createdBooking.id));
            assert.equal(customerStatusEvent.status, 'collected');
            assert.equal(customerStatusEvent.collectorName, 'Srilatha');

            const adminStockEvent = await adminSocket.waitForEvent('stock-update');
            assert.equal(adminStockEvent.rice, 80);
            assert.equal(adminStockEvent.oil, 9);

            // 9. Duplicate scan of the same Booking QR (or Wallet QR with no active slot left) is strictly rejected (409)
            const duplicateScanRes = await requestJson(port, 'POST', '/api/admin/verify-qr', {
                code: downloadedQrJson
            }, adminToken);
            assert.equal(duplicateScanRes.status, 409);
            assert.equal(duplicateScanRes.data.rejected, true);
            assert.equal(duplicateScanRes.data.rejectedReason, 'duplicate');
            assert.match(duplicateScanRes.data.error, /Duplicate QR Code rejected/i);

            const dupWalletRes = await requestJson(port, 'POST', '/api/admin/verify-qr', {
                code: walletQrJson
            }, adminToken);
            assert.equal(dupWalletRes.status, 409);
            assert.equal(dupWalletRes.data.rejectedReason, 'duplicate');
        } finally {
            customerSocket.ws.close();
            adminSocket.ws.close();
        }
    });
});
