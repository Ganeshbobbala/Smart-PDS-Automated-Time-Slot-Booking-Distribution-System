const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');
const smsService = require('./smsService');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

global.io = io;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../Frontend')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../Frontend/index.html'));
});

const supabaseUrl = process.env.SUPABASE_URL || 'https://uegiykwwyeanngwkznjp.supabase.co';
const supabaseKey = process.env.SUPABASE_KEY || 'sb_publishable_0O_ih2IfZzLVJ8tCO6CR4A_wQsqgeQe';
const supabase = createClient(supabaseUrl, supabaseKey);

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

// Predict card using the ML API
async function getPredictedCard(bookingData) {
    try {
        const response = await axios.post('http://127.0.0.1:5001/predict', {
            district: bookingData.district || "Hyderabad",
            family_members: bookingData.family_members || 3,
            monthly_income: bookingData.monthly_income || 5000,
            rice_quota_kg: bookingData.rice_quota_kg || 25,
            wheat_quota_kg: bookingData.wheat_quota_kg || 10,
            sugar_quota_kg: bookingData.sugar_quota_kg || 2,
            gas_connection: bookingData.gas_connection || "Yes",
            status: bookingData.accountStatus || "Active"
        }, { timeout: 2000 });

        if (response.data && response.data.predicted_card_type) {
            return response.data.predicted_card_type;
        }
    } catch (error) {
        console.error("⚠️ ML API prediction failed, falling back to rule-based prediction:", error.message);
    }
    // Fallback logic
    return (bookingData.family_members || 3) >= 4 ? "BPL (White)" : "APL (Pink)";
}

// Helper to calculate and send queue position updates via SMS (Req 6, 11)
async function sendQueuePositionUpdates(date) {
    if (!date) return;
    try {
        console.log(`📡 Calculating queue position updates for date: ${date}`);
        const { data: bookings, error } = await supabase
            .from('Booking')
            .select('*')
            .eq('date', date)
            .in('status', ['booked', 'confirmed', 'active']);

        if (error) {
            console.error("⚠️ Error fetching bookings for queue updates:", error.message);
            return;
        }

        if (!bookings || bookings.length === 0) {
            console.log("ℹ️ No active bookings to update for this date.");
            return;
        }

        // Sort bookings: Priority (Senior) first, then by booking ID
        bookings.sort((a, b) => {
            if (a.isPriority !== b.isPriority) return b.isPriority - a.isPriority;
            return a.id - b.id;
        });

        // Send mock SMS for the first few people (or all of them for demonstration)
        for (let i = 0; i < bookings.length; i++) {
            const booking = bookings[i];
            const position = i + 1;
            const details = {
                ...booking,
                position
            };
            const phone = booking.phone || "0000000000";
            await smsService.sendMockSMS(phone, details, 'queue_update');
        }
    } catch (err) {
        console.error("⚠️ sendQueuePositionUpdates failed:", err.message);
    }
}

app.post('/api/bookings', async (req, res) => {
    try {
        const data = req.body;
        console.log("📥 Received booking request for:", data.customerName || data.name);

        const predictedCard = await getPredictedCard(data);
        const isSenior = data.age >= 60;

        const booking = {
            id: data.id || Date.now(),
            customerName: data.customerName || data.name || "Unknown",
            phone: data.phone || "0000000000",
            rationCard: data.rationCard,
            date: data.date,
            time: data.time,
            predictedCardType: predictedCard,
            isPriority: isSenior || data.isPriority || false,
            family_members: data.family_members || 3,
            status: "booked",
            hash: ""
        };

        const items_taken = data.selectedItems && data.selectedItems.length > 0
            ? data.selectedItems.join(', ')
            : (data.items_taken || 'none');

        booking.items_taken = items_taken;
        booking.hash = calculateHash(booking);

        console.log("🚀 Attempting Supabase insert for ID:", booking.id);

        let { data: newBooking, error: insertError } = await supabase
            .from('Booking')
            .insert([booking])
            .select()
            .single();

        if (insertError) {
            console.error("❌ Primary Insertion Failed:", insertError.message);

            // Handle missing columns or schema mismatch
            if (insertError.message.includes('items_taken') || insertError.code === '42703') {
                console.log("⚠️ Schema mismatch detected. Retrying without 'items_taken'...");
                const { items_taken: _, ...bookingMinimal } = booking;
                const { data: retryData, error: retryError } = await supabase
                    .from('Booking')
                    .insert([bookingMinimal])
                    .select()
                    .single();

                if (!retryError && retryData) {
                    newBooking = retryData;
                    newBooking.items_taken = items_taken;
                }
            }
        }

        if (!newBooking) {
            console.warn("⚠️ Database insertion encountered issue, creating local booking record and broadcasting live:", insertError ? insertError.message : "Fallback mode");
            newBooking = {
                ...booking,
                items_taken: items_taken,
                created_at: new Date().toISOString()
            };
        }

        console.log("✅ Booking ready and broadcasting live:", newBooking.id);
        io.emit('new-booking', newBooking);

        // Send Booking Confirmation SMS (Req 6)
        const customerPhone = newBooking.phone || data.phone || "0000000000";
        smsService.sendMockSMS(customerPhone, newBooking, 'booking_confirmation')
            .catch(err => console.error("⚠️ Failed to send booking confirmation SMS:", err.message));

        return res.status(201).json(newBooking);
    } catch (err) {
        console.error("🔥 Server Error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { rationCard } = req.body;
        console.log("🔑 Login request received for card:", rationCard);

        if (!rationCard || !/^\d{12}$/.test(rationCard.toString().trim())) {
            return res.status(400).json({ error: "Ration card number must be exactly 12 digits (numbers only)" });
        }

        const mockUsers = {
            "231234567890": { rationCard: "231234567890", name: "Ganesh", family_members: 4, district: "Vijayawada", monthly_income: 4500, category: "BPL (White)", age: 42 },
            "214785236985": { rationCard: "214785236985", name: "Srinu", family_members: 5, district: "Guntur", monthly_income: 3800, category: "BPL (White)", age: 38 },
            "258741369258": { rationCard: "258741369258", name: "Kiran", family_members: 3, district: "Ongole", monthly_income: 52000, category: "APL (RED)", age: 55 },
            "241478529632": { rationCard: "241478529632", name: "Vamsi", family_members: 4, district: "Addanki", monthly_income: 4000, category: "BPL (White)", age: 30 },
            "269631478965": { rationCard: "269631478965", name: "Bhanu", family_members: 4, district: "Komminenivaripalem", monthly_income: 45000, category: "APL (RED)", age: 47 },
            "314159265358": { rationCard: "314159265358", name: "Ramesh", family_members: 2, district: "Tirupati", monthly_income: 60000, category: "APL (RED)", age: 60 },
            "271828182845": { rationCard: "271828182845", name: "Lakshmi", family_members: 6, district: "Kurnool", monthly_income: 3000, category: "AAY (Blue)", age: 35 }
        };

        let user = null;
        try {
            const { data, error } = await supabase
                .from('User')
                .select('*')
                .eq('rationCard', rationCard)
                .maybeSingle();

            if (!error && data) {
                user = data;
            }
        } catch (supabaseErr) {
            console.warn("⚠️ Supabase query failed during login:", supabaseErr.message);
        }

        if (!user) {
            user = mockUsers[rationCard];
        }

        // Direct auto-register / auto-generate for any other 12-digit ration card
        if (!user) {
            user = {
                rationCard: rationCard,
                name: "Citizen " + (rationCard.length >= 4 ? rationCard.slice(-4) : rationCard),
                family_members: 4,
                district: "Hyderabad",
                monthly_income: 15000,
                category: "BPL (White)",
                age: 35,
                gas_connection: "Yes",
                status: "Active"
            };

            // Auto-persist in Supabase User table
            try {
                supabase.from('User').insert([{
                    name: user.name,
                    rationCard: user.rationCard,
                    family_members: user.family_members,
                    district: user.district,
                    monthly_income: user.monthly_income,
                    category: user.category,
                    age: user.age,
                    gas_connection: 'Yes',
                    status: 'Active'
                }]).then(() => {}).catch(e => console.error("Supabase user auto-create error:", e.message));
            } catch (e) {}
        }

        return res.status(200).json({
            name: user.name,
            rationCard: user.rationCard,
            family_members: user.family_members || 4,
            quota: { rice: 25, wheat: 10, sugar: 2, oil: 1 },
            userData: {
                phone: user.phone || "+918247087380",
                age: user.age || 35,
                district: user.district || "Hyderabad",
                family_members: user.family_members || 4,
                monthly_income: user.monthly_income || 15000,
                gas_connection: user.gas_connection || "Yes",
                status: user.status || "Active"
            }
        });
    } catch (err) {
        console.error("🔥 Login Server Error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

app.post('/api/update-status', async (req, res) => {
    try {
        const { id, status, date, time, items_taken, family_members, items } = req.body;

        const updateData = {};
        if (status !== undefined) updateData.status = status;
        if (date !== undefined) updateData.date = date;
        if (time !== undefined) updateData.time = time;
        if (items_taken !== undefined) updateData.items_taken = items_taken;

        let updatedBooking = { id, ...updateData };
        try {
            const { data, error } = await supabase
                .from('Booking')
                .update(updateData)
                .eq('id', id)
                .select()
                .maybeSingle();

            if (!error && data) {
                updatedBooking = data;
            } else if (error) {
                console.warn("⚠️ Supabase update status note:", error.message);
            }
        } catch (dbErr) {
            console.warn("⚠️ Supabase update error:", dbErr.message);
        }

        // Broadcast full updated booking to all connected portals
        io.emit('status-changed', updatedBooking);

        // Deduct stock in Supabase if marked collected
        if (status === 'collected' && items && items.length > 0) {
            const members = family_members || 4;
            try {
                const { data: dbStockList } = await supabase.from('Stock').select('*').limit(1);
                if (dbStockList && dbStockList.length > 0) {
                    const currentStock = dbStockList[0];
                    const newStock = { ...currentStock };
                    delete newStock.id;

                    const oilBase = 1, dalBase = 1, saltBase = 1, soapBase = 2;
                    if (items.includes('rice')) newStock.rice = Number(newStock.rice || 0) - (members * 5);
                    if (items.includes('wheat')) newStock.wheat = Number(newStock.wheat || 0) - (members * 1);
                    if (items.includes('sugar')) newStock.sugar = Number(newStock.sugar || 0) - (members * 0.5);
                    if (items.includes('oil')) newStock.oil = Number(newStock.oil || 0) - oilBase;
                    if (items.includes('dal')) newStock.dal = Number(newStock.dal || 0) - dalBase;
                    if (items.includes('salt')) newStock.salt = Number(newStock.salt || 0) - saltBase;
                    if (items.includes('soap')) newStock.soap = Number(newStock.soap || 0) - soapBase;

                    const { data: updatedStock } = await supabase
                        .from('Stock')
                        .update(newStock)
                        .eq('id', currentStock.id)
                        .select()
                        .single();

                    if (updatedStock) {
                        const cleanStock = {
                            rice: Number(updatedStock.rice),
                            wheat: Number(updatedStock.wheat),
                            sugar: Number(updatedStock.sugar),
                            oil: Number(updatedStock.oil),
                            dal: Number(updatedStock.dal),
                            salt: Number(updatedStock.salt),
                            soap: Number(updatedStock.soap)
                        };
                        io.emit('stock-update', cleanStock);
                        console.log(`📡 Real-time stock consumption updated:`, cleanStock);
                    }
                }
            } catch (err) {
                console.error("⚠️ Failed to update database stock dynamically:", err.message);
            }
        }

        // Trigger Collection Confirmation SMS
        if (status === 'collected') {
            const customerPhone = updatedBooking.phone || "0000000000";
            smsService.sendMockSMS(customerPhone, updatedBooking, 'collection_confirmation')
                .catch(err => console.error("⚠️ Failed to send collection confirmation SMS:", err.message));
        }

        // Trigger Queue Position Updates
        if (status === 'collected' || status === 'cancelled' || status === 'expired') {
            sendQueuePositionUpdates(updatedBooking.date)
                .catch(err => console.error("⚠️ Failed to send queue updates:", err.message));
        }

        res.status(200).json({ success: true, booking: updatedBooking });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Admin Stock Fetch and Modification API
app.get('/api/admin/stock', async (req, res) => {
    try {
        const { data: dbStockList } = await supabase.from('Stock').select('*').limit(1);
        let stock = { rice: 5000, wheat: 2000, sugar: 500, oil: 1000, dal: 500, salt: 500, soap: 1000 };
        if (dbStockList && dbStockList.length > 0) {
            stock = {
                rice: Number(dbStockList[0].rice),
                wheat: Number(dbStockList[0].wheat),
                sugar: Number(dbStockList[0].sugar),
                oil: Number(dbStockList[0].oil),
                dal: Number(dbStockList[0].dal),
                salt: Number(dbStockList[0].salt),
                soap: Number(dbStockList[0].soap)
            };
        }
        res.status(200).json(stock);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch stock" });
    }
});

app.post('/api/admin/stock', async (req, res) => {
    try {
        const { item, delta, action } = req.body;
        console.log(`📦 Stock update request for item: ${item}, change: ${delta}`);

        const { data: dbStockList, error: fetchError } = await supabase.from('Stock').select('*').limit(1);
        if (fetchError) {
            console.error("❌ Failed to fetch stock:", fetchError.message);
            return res.status(500).json({ error: "Failed to fetch stock" });
        }

        let currentStock = { rice: 5000, wheat: 2000, sugar: 500, oil: 1000, dal: 500, salt: 500, soap: 1000 };
        let stockRowId = null;

        if (dbStockList && dbStockList.length > 0) {
            currentStock = dbStockList[0];
            stockRowId = currentStock.id;
        }

        if (!item || action === 'get') {
            return res.status(200).json({
                rice: Number(currentStock.rice),
                wheat: Number(currentStock.wheat),
                sugar: Number(currentStock.sugar),
                oil: Number(currentStock.oil),
                dal: Number(currentStock.dal),
                salt: Number(currentStock.salt),
                soap: Number(currentStock.soap)
            });
        }

        const oldQty = Number(currentStock[item] || 0);
        const newQty = Math.max(0, oldQty + Number(delta));
        
        let updateResult;
        if (stockRowId !== null) {
            const updateObj = {};
            updateObj[item] = newQty;
            const { data } = await supabase
                .from('Stock')
                .update(updateObj)
                .eq('id', stockRowId)
                .select()
                .single();
            updateResult = data;
        } else {
            const insertObj = { ...currentStock };
            insertObj[item] = newQty;
            delete insertObj.id;
            const { data } = await supabase
                .from('Stock')
                .insert([insertObj])
                .select()
                .single();
            updateResult = data;
        }

        if (updateResult) {
            const cleanStock = {
                rice: Number(updateResult.rice),
                wheat: Number(updateResult.wheat),
                sugar: Number(updateResult.sugar),
                oil: Number(updateResult.oil),
                dal: Number(updateResult.dal),
                salt: Number(updateResult.salt),
                soap: Number(updateResult.soap)
            };
            
            io.emit('stock-update', cleanStock);
            console.log(`✅ Stock updated successfully:`, cleanStock);
            return res.status(200).json(cleanStock);
        }

        res.status(500).json({ error: "Failed to update stock" });
    } catch (err) {
        console.error("🔥 Stock Update Server Error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Slot Reminder API (Req 6)
app.post('/api/send-reminder', async (req, res) => {
    try {
        const { id, booking: clientBooking } = req.body;
        console.log(`📥 Received reminder request for booking ID: ${id}`);

        let booking = null;
        if (id) {
            try {
                const { data, error } = await supabase
                    .from('Booking')
                    .select('*')
                    .eq('id', id)
                    .maybeSingle();
                if (!error && data) {
                    booking = data;
                }
            } catch (dbErr) {
                console.warn("Database lookup for booking:", dbErr.message);
            }
        }

        // Graceful fallback to client-provided booking info or body
        if (!booking) {
            booking = clientBooking || req.body || {};
        }

        const phone = booking.phone || (clientBooking && clientBooking.phone) || req.body.phone || "+918247087380";
        const result = await smsService.sendMockSMS(phone, booking, 'reminder');

        // Broadcast reminder event so all connected dashboards update in real time
        io.emit('reminder-sent', {
            bookingId: id || booking.id,
            customerName: booking.customerName || booking.name || 'Valued Beneficiary',
            phone,
            time: booking.time || 'Upcoming Slot',
            date: booking.date || new Date().toISOString().split('T')[0],
            timestamp: new Date().toISOString()
        });

        if (result.success) {
            return res.status(200).json({ success: true, message: "Reminder sent successfully", details: result });
        } else {
            return res.status(500).json({ error: "Failed to send reminder SMS", details: result.error });
        }
    } catch (err) {
        console.error("🔥 Reminder API Error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Bulk Slot Reminders for Today's Bookings
app.post('/api/send-all-reminders', async (req, res) => {
    try {
        const { bookings } = req.body;
        console.log(`📥 Received bulk reminders request for ${bookings ? bookings.length : 0} bookings`);
        const results = [];

        if (Array.isArray(bookings) && bookings.length > 0) {
            for (const b of bookings) {
                const phone = b.phone || "+918247087380";
                const resSMS = await smsService.sendMockSMS(phone, b, 'reminder');
                results.push({ id: b.id, phone, customerName: b.customerName, success: resSMS.success });
            }
        }

        io.emit('bulk-reminders-sent', {
            count: results.length,
            timestamp: new Date().toISOString()
        });

        return res.status(200).json({ success: true, count: results.length, results });
    } catch (err) {
        console.error("🔥 Bulk Reminders API Error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Mock Initial data state
let currentServingToken = 10;

io.on('connection', async (socket) => {
    console.log('Client connected:', socket.id);

    // Handle token updates (Req 6)
    socket.on('update-token', async (change) => {
        currentServingToken += change;
        console.log(`🔄 Socket Event: update-token. New serving token: ${currentServingToken}`);
        io.emit('token-update', { currentToken: currentServingToken });
        io.emit('token-updated', currentServingToken);

        const today = new Date().toISOString().split('T')[0];
        sendQueuePositionUpdates(today)
            .catch(err => console.error("⚠️ Failed to send queue updates:", err.message));
    });

    socket.on('set-token', async (token) => {
        currentServingToken = token;
        console.log(`🎯 Socket Event: set-token. Setting serving token: ${currentServingToken}`);
        io.emit('token-update', { currentToken: currentServingToken });
        io.emit('token-updated', currentServingToken);

        const today = new Date().toISOString().split('T')[0];
        sendQueuePositionUpdates(today)
            .catch(err => console.error("⚠️ Failed to send queue updates:", err.message));
    });

    // Real-Time Cross-Dashboard Sync
    socket.on('new-booking', (booking) => {
        console.log(`📡 Socket Event: new-booking broadcasted for ID #${booking ? booking.id : 'unknown'}`);
        io.emit('new-booking', booking);
    });

    socket.on('status-changed', (updatedBooking) => {
        console.log(`📡 Socket Event: status-changed broadcasted for ID #${updatedBooking ? updatedBooking.id : 'unknown'}`);
        io.emit('status-changed', updatedBooking);
    });

    socket.on('stock-update', (newStock) => {
        console.log(`📡 Socket Event: stock-update broadcasted:`, newStock);
        io.emit('stock-update', newStock);
    });

    socket.on('reminder-sent', (data) => {
        console.log(`📡 Socket Event: reminder-sent broadcasted:`, data);
        io.emit('reminder-sent', data);
    });

    socket.on('news-update', (news) => {
        console.log(`📡 Socket Event: news-update broadcasted:`, news);
        io.emit('news-update', news);
    });

    // Fetch initial data dynamically from Supabase
    try {
        const { data: bookings, error: bookingsErr } = await supabase.from('Booking').select('*').order('created_at', { ascending: false });
        
        // Fetch current stock from Supabase
        const { data: dbStockList, error: stockErr } = await supabase.from('Stock').select('*').limit(1);
        let stockData = { rice: 5000, wheat: 2000, sugar: 500, oil: 1000, dal: 500, salt: 500, soap: 1000 };
        
        if (!stockErr && dbStockList && dbStockList.length > 0) {
            stockData = {
                rice: Number(dbStockList[0].rice),
                wheat: Number(dbStockList[0].wheat),
                sugar: Number(dbStockList[0].sugar),
                oil: Number(dbStockList[0].oil),
                dal: Number(dbStockList[0].dal),
                salt: Number(dbStockList[0].salt),
                soap: Number(dbStockList[0].soap)
            };
        } else if (dbStockList && dbStockList.length === 0) {
            // Seed initial row if table is empty
            const { data: seededStock } = await supabase.from('Stock').insert([stockData]).select().single();
            if (seededStock) {
                stockData = {
                    rice: Number(seededStock.rice),
                    wheat: Number(seededStock.wheat),
                    sugar: Number(seededStock.sugar),
                    oil: Number(seededStock.oil),
                    dal: Number(seededStock.dal),
                    salt: Number(seededStock.salt),
                    soap: Number(seededStock.soap)
                };
            }
        }

        // Emit init-data
        if (!bookingsErr) {
            socket.emit('init-data', {
                bookings: bookings,
                stock: stockData,
                dailyLimit: 200,
                tokens: []
            });
        }
    } catch (e) {
        console.error("Error fetching bookings/stock for init-data:", e);
    }
});

const PORT = 5000;
server.listen(PORT, () => {
    console.log(`✅ Supabase Client Initialized`);
    console.log(`Server running on port ${PORT}`);
});
