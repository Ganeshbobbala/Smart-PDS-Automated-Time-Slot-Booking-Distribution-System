const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabaseUrl = process.env.SUPABASE_URL || 'https://uegiykwwyeanngwkznjp.supabase.co';
const supabaseKey = process.env.SUPABASE_KEY || 'sb_publishable_0O_ih2IfZzLVJ8tCO6CR4A_wQsqgeQe';
const supabase = createClient(supabaseUrl, supabaseKey);

class SmsService {
    /**
     * Sends a simulated mock SMS
     * @param {string} phone Beneficiary phone number
     * @param {object} details Booking/beneficiary details
     * @param {string} type Notification type ('booking_confirmation', 'reminder', 'queue_update', 'collection_confirmation')
     */
    async sendMockSMS(phone, details, type) {
        try {
            const name = details.customerName || details.name || "Valued Beneficiary";
            const bookingId = details.id || Date.now();
            const token = (bookingId % 50) + 10;
            const district = details.district || "Hyderabad";
            const shopName = `Smart PDS Shop - ${district}`;
            const date = details.date || new Date().toISOString().split('T')[0];
            const time = details.time || "N/A";

            let shortConfirm = "";
            let message = "";

            switch (type) {
                case 'booking_confirmation':
                    shortConfirm = "Your ration slot booking is confirmed. Please visit the shop at the scheduled time.";
                    message = `Smart PDS: Slot Booking Confirmed!
Beneficiary: ${name}
Mobile: ${phone}
Token Number: #${token}
Ration Shop: ${shopName}
Date: ${date}
Time: ${time}
Message: ${shortConfirm}`;
                    break;

                case 'reminder':
                    shortConfirm = "Friendly reminder for your upcoming ration slot booking. Please arrive on time.";
                    message = `Smart PDS: Slot Reminder Alert!
Beneficiary: ${name}
Mobile: ${phone}
Token Number: #${token}
Ration Shop: ${shopName}
Date: ${date}
Time: ${time}
Message: ${shortConfirm}`;
                    break;

                case 'queue_update':
                    const position = details.position || 1;
                    const peopleAhead = position - 1;
                    const queueText = peopleAhead === 0 ? "You are next in line!" : `${peopleAhead} people ahead of you.`;
                    shortConfirm = `Your current position in the queue is ${position} (${queueText}). Please be ready.`;
                    message = `Smart PDS: Queue Position Update!
Beneficiary: ${name}
Mobile: ${phone}
Token Number: #${token}
Ration Shop: ${shopName}
Position: ${position}
Message: ${shortConfirm}`;
                    break;

                case 'collection_confirmation':
                    shortConfirm = "Your ration items have been successfully collected. Thank you for using Smart PDS.";
                    message = `Smart PDS: Ration Collection Confirmed!
Beneficiary: ${name}
Mobile: ${phone}
Token Number: #${token}
Ration Shop: ${shopName}
Date: ${date}
Time: ${time}
Message: ${shortConfirm}`;
                    break;

                default:
                    shortConfirm = "Notification from Smart PDS.";
                    message = `Smart PDS Alert!
Beneficiary: ${name}
Mobile: ${phone}
Message: ${shortConfirm}`;
            }

            // 1. Print/Log to the Backend Console for demonstration (Req 5)
            console.log(`\n==================================================`);
            console.log(`📱 [MOCK SMS SENT SUCCESSFULLY]`);
            console.log(`--------------------------------------------------`);
            console.log(message);
            console.log(`==================================================\n`);

            // 1.5. Try to send a real SMS using Twilio if credentials exist in .env (Req 7, 11)
            const twilioSid = process.env.TWILIO_ACCOUNT_SID;
            const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
            const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

            if (twilioSid && twilioAuthToken && twilioPhone) {
                try {
                    console.log("☎️ Twilio credentials detected. Attempting to send real SMS...");
                    const twilio = require('twilio');
                    const client = twilio(twilioSid, twilioAuthToken);
                    
                    // Format phone number with country code (+91 for India if country code is missing)
                    let formattedPhone = phone;
                    if (!formattedPhone.startsWith('+')) {
                        formattedPhone = `+91${formattedPhone}`;
                    }

                    await client.messages.create({
                        body: message,
                        from: twilioPhone,
                        to: formattedPhone
                    });
                    
                    console.log(`✉️ Real SMS successfully sent via Twilio to ${formattedPhone}!`);
                } catch (twilioErr) {
                    console.error("❌ Twilio sending failed:", twilioErr.message);
                }
            } else {
                console.log("ℹ️ Running in Mock SMS mode. (Add Twilio credentials in Backend/.env to send real SMS)");
            }

            const smsRecord = {
                phone,
                message,
                type,
                status: 'sent',
                created_at: new Date().toISOString()
            };

            // 2. Try to store in Supabase table "SmsNotification" (Req 10, 11)
            let dbSaved = false;
            try {
                const { error } = await supabase
                    .from('SmsNotification')
                    .insert([smsRecord]);

                if (error) {
                    throw new Error(error.message);
                }
                console.log("💾 SMS successfully saved to Supabase database.");
                dbSaved = true;
            } catch (dbErr) {
                console.warn(`⚠️ Supabase DB insert failed (${dbErr.message}). Saving to fallback local file...`);
                
                // Fallback: save to local JSON file
                const fallbackPath = path.join(__dirname, 'sms_notifications_fallback.json');
                let logs = [];
                if (fs.existsSync(fallbackPath)) {
                    try {
                        logs = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
                    } catch (e) {
                        logs = [];
                    }
                }
                logs.push({ ...smsRecord, id: Date.now() });
                fs.writeFileSync(fallbackPath, JSON.stringify(logs, null, 2), 'utf8');
                console.log(`💾 SMS saved to fallback file: ${fallbackPath}`);
            }

            // 3. Emit real-time event to Frontend via Socket.io (Req 4)
            if (global.io) {
                global.io.emit('sms-sent', {
                    phone,
                    message,
                    type,
                    dbSaved,
                    created_at: smsRecord.created_at
                });
            }

            return { success: true, message };
        } catch (err) {
            console.error("🔥 Error in SmsService.sendMockSMS:", err.message);
            return { success: false, error: err.message };
        }
    }
}

module.exports = new SmsService();

