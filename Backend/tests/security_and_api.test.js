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
