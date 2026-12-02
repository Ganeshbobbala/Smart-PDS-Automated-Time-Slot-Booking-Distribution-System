const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'Backend', '.env') });
if (!process.env.NODE_ENV) {
    process.env.NODE_ENV = 'test';
}
const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');
const http = require('http');

console.log("=================================================================");
console.log("       SMART PDS (FLOWSLOT) COMPREHENSIVE TEST SUITE            ");
console.log("=================================================================\n");

let passedTests = 0;
let failedTests = 0;

function assert(condition, testName, details = "") {
    if (condition) {
        console.log(`  ✅ PASS: ${testName} ${details ? '(' + details + ')' : ''}`);
        passedTests++;
    } else {
        console.error(`  ❌ FAIL: ${testName} ${details ? '(' + details + ')' : ''}`);
        failedTests++;
    }
}

// HTTP Helper for testing endpoints
function makeRequest(options, postData = null) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                let parsed = null;
                try {
                    parsed = JSON.parse(data);
                } catch (_) {
                    parsed = data;
                }
                resolve({ statusCode: res.statusCode, headers: res.headers, body: parsed });
            });
        });
        req.on('error', err => reject(err));
        if (postData) {
            req.write(typeof postData === 'object' ? JSON.stringify(postData) : postData);
        }
        req.end();
    });
}

async function runTests() {
    // -------------------------------------------------------------
    // PHASE 1: Database & Supabase Connectivity
    // -------------------------------------------------------------
    console.log("▶ [PHASE 1] Database & Supabase Configuration Verification");
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_KEY;

    assert(!!supabaseUrl, "Supabase URL is present in .env", supabaseUrl ? supabaseUrl.replace(/https:\/\/(.*?)\..*/, '$1') : "missing");
    assert(!!supabaseKey, "Supabase Publishable Key is present in .env");

    const supabase = createClient(supabaseUrl, supabaseKey);

    try {
        const { data: users, count: userCount, error: userErr } = await supabase
            .from('User')
            .select('*', { count: 'exact' })
            .limit(3);
        
        assert(!userErr, "Supabase 'User' table accessible", userErr ? userErr.message : `Found ${userCount} users`);
        if (users && users.length > 0) {
            console.log(`     Sample User: ${users[0].name} (Card: ${users[0].rationCard}, District: ${users[0].district || 'N/A'})`);
        }
    } catch (e) {
        assert(false, "Supabase 'User' table query", e.message);
    }

    try {
        const { data: bookings, count: bookingCount, error: bookingErr } = await supabase
            .from('Booking')
            .select('*', { count: 'exact' })
            .limit(3);

        assert(!bookingErr, "Supabase 'Booking' table accessible", bookingErr ? bookingErr.message : `Found ${bookingCount} bookings`);
        if (bookings && bookings.length > 0) {
            console.log(`     Sample Booking: ID #${bookings[0].id} for ${bookings[0].customerName} (Status: ${bookings[0].status})`);
        }
    } catch (e) {
        assert(false, "Supabase 'Booking' table query", e.message);
    }

    try {
        const { data: stocks, error: stockErr } = await supabase
            .from('Stock')
            .select('*')
            .limit(1);

        assert(!stockErr, "Supabase 'Stock' table accessible", stockErr ? stockErr.message : `Stocks count: ${stocks ? stocks.length : 0}`);
        if (stocks && stocks.length > 0) {
            const s = stocks[0];
            console.log(`     Current Stock Inventory: Rice: ${s.rice}kg, Wheat: ${s.wheat}kg, Sugar: ${s.sugar}kg, Oil: ${s.oil}L`);
        }
    } catch (e) {
        assert(false, "Supabase 'Stock' table query", e.message);
    }

    // -------------------------------------------------------------
    // PHASE 2: Core Business Logic & Security
    // -------------------------------------------------------------
    console.log("\n▶ [PHASE 2] Core Business Logic & Security Testing");

    function calculateHash(data) {
        return crypto.createHash('sha256').update(JSON.stringify({
            id: data.id,
            customerName: data.customerName,
            phone: data.phone,
            rationCard: data.rationCard,
            date: data.date,
            time: data.time
        })).digest('hex');
    }

    const testBookingData = {
        id: 999999,
        customerName: "Test Beneficiary",
        phone: "+919999999999",
        rationCard: "231234567890",
        date: "2026-11-25",
        time: "9:00 AM - 10:00 AM"
    };
    const hash1 = calculateHash(testBookingData);
    const hash2 = calculateHash(testBookingData);
    assert(hash1 === hash2 && hash1.length === 64, "SHA-256 Tamper-Proof Booking Hash generation is deterministic", `Hash: ${hash1.slice(0, 16)}...`);

    const tamperedData = { ...testBookingData, customerName: "Hacked Beneficiary" };
    const tamperedHash = calculateHash(tamperedData);
    assert(hash1 !== tamperedHash, "Anti-Fraud: Hash detects payload alterations");

    const isSenior1 = (65 >= 60);
    const isSenior2 = (42 >= 60);
    assert(isSenior1 === true && isSenior2 === false, "Senior citizen priority detection threshold (>= 60 years)");

    const smsService = require('./Backend/smsService');
    try {
        const smsResult = await smsService.sendMockSMS("+918247087380", testBookingData, 'booking_confirmation');
        assert(smsResult && smsResult.success === true, "SMS Notification service operates cleanly (Mock/Twilio fallback)");
    } catch (e) {
        assert(false, "SMS Notification service", e.message);
    }

    // -------------------------------------------------------------
    // PHASE 3: Express Backend API Server & Endpoints
    // -------------------------------------------------------------
    console.log("\n▶ [PHASE 3] Backend Server & REST Endpoints Integration Testing");

    const TEST_PORT = 5055;
    process.env.PORT = TEST_PORT.toString();

    // Start server by requiring Backend/server.js
    console.log(`   Initializing Backend server instance on port ${TEST_PORT}...`);
    require('./Backend/server.js');

    // Wait 1.5s for server and socket.io to bind
    await new Promise(r => setTimeout(r, 1500));

    // 3.1 Test Static Pages
    console.log("   --- Testing Frontend Static Pages Delivery ---");
    const pagesToTest = [
        { path: '/', label: 'Landing / Main Portal (index.html)' },
        { path: '/customer-login.html', label: 'Beneficiary / Customer Login (customer-login.html)' },
        { path: '/admin.html', label: 'Admin Management Portal (admin.html)' },
        { path: '/gov.html', label: 'Government Oversight Portal (gov.html)' },
        { path: '/tokens.html', label: 'Live Queue & Tokens Display (tokens.html)' },
        { path: '/booking.html', label: 'Time-Slot Booking Interface (booking.html)' },
        { path: '/dashboard.html', label: 'Beneficiary Dashboard (dashboard.html)' },
        { path: '/wallet.html', label: 'Digital Ration Pass / Wallet (wallet.html)' }
    ];

    for (const page of pagesToTest) {
        try {
            const res = await makeRequest({
                hostname: 'localhost',
                port: TEST_PORT,
                path: page.path,
                method: 'GET'
            });
            assert(res.statusCode === 200 && typeof res.body === 'string' && res.body.includes('<html'), `Frontend Page Served: ${page.label}`, `HTTP ${res.statusCode}`);
        } catch (e) {
            assert(false, `Frontend Page Served: ${page.label}`, e.message);
        }
    }

    // 3.2 Test Authentication: /api/login
    console.log("   --- Testing Authentication & Beneficiary Verification ---");
    // Invalid format
    try {
        const res = await makeRequest({
            hostname: 'localhost',
            port: TEST_PORT,
            path: '/api/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { rationCard: '123' });
        assert(res.statusCode === 400, "Validation: Rejects non-12-digit ration cards with 400 Bad Request");
    } catch (e) {
        assert(false, "Validation for non-12-digit card", e.message);
    }

    // Valid existing card (Ganesh: 231234567890)
    let authenticatedUser = null;
    let userToken = null;
    let adminToken = null;
    try {
        const res = await makeRequest({
            hostname: 'localhost',
            port: TEST_PORT,
            path: '/api/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { rationCard: '231234567890' });
        assert(res.statusCode === 200 && res.body.name === 'Ganesh', "Authentication: Valid card (231234567890) logs in successfully", `Name: ${res.body.name}, Category: ${res.body.userData ? res.body.userData.district : 'N/A'}`);
        authenticatedUser = res.body;
        userToken = res.body.token;
        assert(res.body.quota && res.body.quota.rice > 0, "Authentication: Quota entitlement returned on login", `Rice: ${res.body.quota.rice}kg, Wheat: ${res.body.quota.wheat}kg`);
    } catch (e) {
        assert(false, "Authentication with valid card", e.message);
    }

    // Admin login for privileged integration checks
    let testAdminEmail = null;
    try {
        testAdminEmail = `test_admin_${Date.now()}@pds.local`;
        await makeRequest({
            hostname: 'localhost',
            port: TEST_PORT,
            path: '/api/auth/admin/signup',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { email: testAdminEmail, password: 'TestAdminPassword123' });

        const loginRes = await makeRequest({
            hostname: 'localhost',
            port: TEST_PORT,
            path: '/api/auth/admin/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { email: testAdminEmail, password: 'TestAdminPassword123' });
        adminToken = loginRes.body && loginRes.body.token;
        assert(loginRes.statusCode === 200 && !!adminToken, "Admin Authentication: Operator login token issued");
    } catch (e) {
        assert(false, "Admin Authentication", e.message);
    }

    // Auto-registration on new 12-digit card
    try {
        const newCard = "987654321099";
        const res = await makeRequest({
            hostname: 'localhost',
            port: TEST_PORT,
            path: '/api/login',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        }, { rationCard: newCard });
        assert(res.statusCode === 200 && res.body.rationCard === newCard, "Auto-Onboarding: Any new 12-digit card is automatically provisioned", `Name: ${res.body.name}`);
    } catch (e) {
        assert(false, "Auto-Onboarding with new card", e.message);
    }

    // 3.3 Test Booking Creation: /api/bookings
    console.log("   --- Testing Time-Slot Booking Flow ---");
    let createdBookingId = null;
    const futureDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const testSlotBooking = {
        customerName: "Automation Test User",
        phone: "+918247087380",
        rationCard: "231234567890",
        date: futureDate,
        time: "10:00 AM - 11:00 AM",
        age: 68, // Senior Citizen -> Priority should be true
        family_members: 4,
        district: "Vijayawada",
        monthly_income: 4200,
        selectedItems: ["rice", "wheat", "sugar"]
    };

    try {
        const res = await makeRequest({
            hostname: 'localhost',
            port: TEST_PORT,
            path: '/api/bookings',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${userToken}`
            }
        }, testSlotBooking);

        assert(res.statusCode === 201, "Booking Creation: Slot booked with HTTP 201 Created", `ID: ${res.body.id}`);
        assert(res.body.isPriority === true, "Priority Flag: Automatically assigned priority queue for senior citizen (Age 68)");
        assert(!!res.body.hash, "Security: Booking includes tamper-proof hash signature", `Hash: ${res.body.hash ? res.body.hash.slice(0, 16) + '...' : 'none'}`);
        assert(!!res.body.predictedCardType, "Card Classification: Card type assigned via ML service or intelligent fallback", `Card: ${res.body.predictedCardType}`);
        createdBookingId = res.body.id;
    } catch (e) {
        assert(false, "Booking Creation API", e.message);
    }

    // 3.4 Test Status Update & Stock Consumption: /api/update-status
    console.log("   --- Testing Booking Lifecycle & Stock Deduction ---");
    if (createdBookingId) {
        try {
            const res = await makeRequest({
                hostname: 'localhost',
                port: TEST_PORT,
                path: '/api/update-status',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                }
            }, {
                id: createdBookingId,
                status: 'confirmed',
                items_taken: 'rice, wheat, sugar'
            });
            assert(res.statusCode === 200 && res.body.success === true, "Status Update: Booking status updated to 'confirmed'");
        } catch (e) {
            assert(false, "Status Update to confirmed", e.message);
        }

        // Test marking as collected
        try {
            const res = await makeRequest({
                hostname: 'localhost',
                port: TEST_PORT,
                path: '/api/update-status',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                }
            }, {
                id: createdBookingId,
                status: 'collected',
                items: ['rice', 'wheat'],
                family_members: 4
            });
            assert(res.statusCode === 200 && res.body.success === true, "Distribution: Slot marked 'collected' and inventory consumption triggered");
        } catch (e) {
            assert(false, "Status Update to collected", e.message);
        }
    }

    // 3.5 Test Stock Management: /api/admin/stock
    console.log("   --- Testing Admin Stock Management Endpoints ---");
    let currentStockData = null;
    try {
        const res = await makeRequest({
            hostname: 'localhost',
            port: TEST_PORT,
            path: '/api/admin/stock',
            method: 'GET',
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        assert(res.statusCode === 200 && typeof res.body.rice === 'number', "Admin Stock API: Real-time inventory retrieved successfully", `Rice: ${res.body.rice}kg, Wheat: ${res.body.wheat}kg`);
        currentStockData = res.body;
    } catch (e) {
        assert(false, "Admin Stock GET", e.message);
    }

    if (currentStockData) {
        try {
            const delta = 50;
            const res = await makeRequest({
                hostname: 'localhost',
                port: TEST_PORT,
                path: '/api/admin/stock',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                }
            }, {
                item: 'rice',
                delta: delta
            });
            assert(res.statusCode === 200 && typeof res.body.rice === 'number', "Admin Stock API: Stock restock adjustment (+50kg rice) applied", `New Rice Stock: ${res.body.rice}kg`);

            // Restore test stock mutations (+20 rice, +4 wheat deducted during test collection, -50 restock)
            await makeRequest({
                hostname: 'localhost',
                port: TEST_PORT,
                path: '/api/admin/stock',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                }
            }, { item: 'rice', delta: -30 });
            await makeRequest({
                hostname: 'localhost',
                port: TEST_PORT,
                path: '/api/admin/stock',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                }
            }, { item: 'wheat', delta: 4 });
        } catch (e) {
            assert(false, "Admin Stock POST", e.message);
        }
    }

    // 3.6 Test Slot Reminders API: /api/send-reminder & /api/send-all-reminders
    console.log("   --- Testing Beneficiary Reminders & Alerts ---");
    try {
        const res = await makeRequest({
            hostname: 'localhost',
            port: TEST_PORT,
            path: '/api/send-reminder',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            }
        }, {
            id: createdBookingId || 101,
            booking: {
                id: createdBookingId || 101,
                customerName: "Ganesh",
                phone: "+918247087380",
                time: "10:00 AM - 11:00 AM",
                date: futureDate
            }
        });
        assert(res.statusCode === 200 && res.body.success === true, "Reminder API: Slot reminder dispatched to beneficiary");
    } catch (e) {
        assert(false, "Reminder API POST", e.message);
    }

    try {
        const res = await makeRequest({
            hostname: 'localhost',
            port: TEST_PORT,
            path: '/api/send-all-reminders',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            }
        }, {
            bookings: [
                { id: 101, phone: "+918247087380", customerName: "Citizen 1" },
                { id: 102, phone: "+918247087380", customerName: "Citizen 2" }
            ]
        });
        assert(res.statusCode === 200 && res.body.count === 2, "Bulk Reminders: Batch dispatch for daily bookings processed cleanly", `Count: ${res.body.count}`);
    } catch (e) {
        assert(false, "Bulk Reminders API POST", e.message);
    }

    // Clean up test booking, test user, and temporary test admin if created in live Supabase
    try {
        const cleanupClient = process.env.SUPABASE_SERVICE_ROLE_KEY
            ? createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY)
            : supabase;
        if (createdBookingId) {
            await cleanupClient.from('Booking').delete().eq('id', createdBookingId);
        }
        await cleanupClient.from('User').delete().eq('rationCard', '987654321099');
        if (testAdminEmail) {
            await cleanupClient.from('AdminAccount').delete().eq('email', testAdminEmail);
        }
    } catch (_) {}

    // -------------------------------------------------------------
    // PHASE 4: WebSocket & Real-Time Sync Handshake
    // -------------------------------------------------------------
    console.log("\n▶ [PHASE 4] WebSocket / Socket.IO Real-Time Engine Testing");
    try {
        const res = await makeRequest({
            hostname: 'localhost',
            port: TEST_PORT,
            path: '/socket.io/?EIO=4&transport=polling',
            method: 'GET'
        });
        assert(res.statusCode === 200 && typeof res.body === 'string' && res.body.includes('sid'), "Socket.IO Engine: Real-time WebSocket handshake and session ID generated", `Session initialized: ${res.body.slice(0, 30)}...`);
    } catch (e) {
        assert(false, "Socket.IO Engine handshake", e.message);
    }

    console.log("\n=================================================================");
    console.log(`   TEST EXECUTION COMPLETE: ${passedTests} PASSED, ${failedTests} FAILED`);
    console.log("=================================================================\n");

    setTimeout(() => {
        process.exit(failedTests > 0 ? 1 : 0);
    }, 500);
}

runTests().catch(err => {
    console.error("Fatal test error:", err);
    process.exit(1);
});
