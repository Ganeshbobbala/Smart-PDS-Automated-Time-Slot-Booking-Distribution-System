require('dotenv').config();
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

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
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

                if (retryError) {
                    console.error("❌ Retry failed:", retryError.message);
                    return res.status(500).json({ error: "Database insertion failed", details: retryError });
                }
                newBooking = retryData;
                newBooking.items_taken = items_taken; // Add back for frontend
            } else {
                return res.status(500).json({ error: "Database error", details: insertError });
            }
        }

        if (newBooking) {
            console.log("✅ Booking successfully saved to Supabase:", newBooking.id);
            io.emit('new-booking', newBooking);

            // Send Booking Confirmation SMS (Req 6)
            const customerPhone = newBooking.phone || data.phone || "0000000000";
            smsService.sendMockSMS(customerPhone, newBooking, 'booking_confirmation')
                .catch(err => console.error("⚠️ Failed to send booking confirmation SMS:", err.message));

            return res.status(201).json(newBooking);
        }

        res.status(500).json({ error: "Failed to create booking record" });
    } catch (err) {
        console.error("🔥 Server Error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { rationCard } = req.body;
        console.log("🔑 Login request received for card:", rationCard);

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
                .single();

            if (!error && data) {
                user = data;
            }
        } catch (supabaseErr) {
            console.warn("⚠️ Supabase query failed during login:", supabaseErr.message);
        }

        if (!user) {
            user = mockUsers[rationCard];
        }

        if (user) {
            return res.status(200).json({
                name: user.name,
                rationCard: user.rationCard,
                family_members: user.family_members,
                quota: { rice: 25, wheat: 10, sugar: 2, oil: 1 },
                userData: {
                    phone: "+918247087380",
                    age: user.age,
                    district: user.district,
                    family_members: user.family_members,
                    monthly_income: user.monthly_income,
                    gas_connection: "Yes",
                    status: "Active"
                }
            });
        }

        res.status(404).json({ error: "Ration card not registered" });
    } catch (err) {
        console.error("🔥 Login Server Error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

app.post('/api/update-status', async (req, res) => {
    try {
        const { id, status } = req.body;

        const { data: updatedBooking, error } = await supabase
            .from('Booking')
            .update({ status })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error(error);
            return res.status(500).json({ error: "Failed to update status" });
        }

        io.emit('status-changed', { id, status });

        // Trigger Collection Confirmation SMS (Req 6)
        if (status === 'collected') {
            const customerPhone = updatedBooking.phone || "0000000000";
            smsService.sendMockSMS(customerPhone, updatedBooking, 'collection_confirmation')
                .catch(err => console.error("⚠️ Failed to send collection confirmation SMS:", err.message));
        }

        // Trigger Queue Position Updates (Req 6)
        if (status === 'collected' || status === 'cancelled' || status === 'expired') {
            sendQueuePositionUpdates(updatedBooking.date)
                .catch(err => console.error("⚠️ Failed to send queue updates:", err.message));
        }

        res.status(200).json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// Slot Reminder API (Req 6)
app.post('/api/send-reminder', async (req, res) => {
    try {
        const { id } = req.body;
        console.log(`📥 Received reminder request for booking ID: ${id}`);

        if (!id) {
            return res.status(400).json({ error: "Booking ID is required" });
        }

        const { data: booking, error } = await supabase
            .from('Booking')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !booking) {
            console.error("❌ Failed to fetch booking for reminder:", error ? error.message : "Not found");
            return res.status(404).json({ error: "Booking not found" });
        }

        const phone = booking.phone || "0000000000";
        const result = await smsService.sendMockSMS(phone, booking, 'reminder');

        if (result.success) {
            return res.status(200).json({ success: true });
        } else {
            return res.status(500).json({ error: "Failed to send reminder SMS", details: result.error });
        }
    } catch (err) {
        console.error("🔥 Reminder API Error:", err);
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

    // Fetch initial data from Supabase
    try {
        const { data: bookings, error } = await supabase.from('Booking').select('*').order('created_at', { ascending: false });
        // Emit init-data
        if (!error) {
            socket.emit('init-data', {
                bookings: bookings,
                stock: { rice: 5000, wheat: 2000, sugar: 500, oil: 1000, dal: 500, salt: 500, soap: 1000 },
                dailyLimit: 200,
                tokens: [] // whatever initial tokens
            });
        }
    } catch (e) {
        console.error("Error fetching bookings for init-data:", e);
    }
});

const PORT = 5000;
server.listen(PORT, () => {
    console.log(`✅ Supabase Client Initialized`);
    console.log(`Server running on port ${PORT}`);
});
