const path = require('path');
const os = require('os');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

class SmsService {
    /**
     * Sends a simulated mock SMS or real Twilio SMS when configured.
     * @param {string} phone Beneficiary phone number
     * @param {object} details Booking/beneficiary details
     * @param {string} type Notification type ('booking_confirmation', 'reminder', 'queue_update', 'collection_confirmation')
     */
    async sendMockSMS(phone, details, type) {
        try {
            const safePhone = String(phone || '').trim() || '0000000000';
            const name = details.customerName || details.name || 'Valued Beneficiary';
            const bookingId = details.id || Date.now();
            const token = (bookingId % 50) + 10;
            const district = details.district || 'Hyderabad';
            const shopName = `Smart PDS Shop - ${district}`;
            const date = details.date || new Date().toISOString().split('T')[0];
            const time = details.time || 'N/A';

            let shortConfirm = '';
            let message = '';

            switch (type) {
                case 'booking_confirmation':
                    shortConfirm = 'Your ration slot booking is confirmed. Please visit the shop at the scheduled time.';
                    message = `Smart PDS: Slot Booking Confirmed!\nBeneficiary: ${name}\nMobile: ${safePhone}\nToken Number: #${token}\nRation Shop: ${shopName}\nDate: ${date}\nTime: ${time}\nMessage: ${shortConfirm}`;
                    break;

                case 'reminder':
                    shortConfirm = 'Friendly reminder for your upcoming ration slot booking. Please arrive on time.';
                    message = `Smart PDS: Slot Reminder Alert!\nBeneficiary: ${name}\nMobile: ${safePhone}\nToken Number: #${token}\nRation Shop: ${shopName}\nDate: ${date}\nTime: ${time}\nMessage: ${shortConfirm}`;
                    break;

                case 'queue_update': {
                    const position = details.position || 1;
                    const peopleAhead = position - 1;
                    const queueText = peopleAhead === 0 ? 'You are next in line!' : `${peopleAhead} people ahead of you.`;
                    shortConfirm = `Your current position in the queue is ${position} (${queueText}). Please be ready.`;
                    message = `Smart PDS: Queue Position Update!\nBeneficiary: ${name}\nMobile: ${safePhone}\nToken Number: #${token}\nRation Shop: ${shopName}\nPosition: ${position}\nMessage: ${shortConfirm}`;
                    break;
                }

                case 'collection_confirmation':
                    shortConfirm = 'Your ration items have been successfully collected. Thank you for using Smart PDS.';
                    message = `Smart PDS: Ration Collection Confirmed!\nBeneficiary: ${name}\nMobile: ${safePhone}\nToken Number: #${token}\nRation Shop: ${shopName}\nDate: ${date}\nTime: ${time}\nMessage: ${shortConfirm}`;
                    break;

                default:
                    shortConfirm = 'Notification from Smart PDS.';
                    message = `Smart PDS Alert!\nBeneficiary: ${name}\nMobile: ${safePhone}\nMessage: ${shortConfirm}`;
            }

            const isProdEnv = process.env.NODE_ENV === 'production';
            const isTestEnv = process.env.NODE_ENV === 'test';
            if (isProdEnv) {
                console.log(`📱 [SMS DISPATCHED: ${type}] -> ***${safePhone.slice(-4)}`);
            } else {
                console.log(`\n==================================================`);
                console.log(`📱 [SMS DISPATCHED: ${type}]`);
                console.log(`--------------------------------------------------`);
                console.log(message);
                console.log(`==================================================\n`);
            }

            const twilioSid = process.env.TWILIO_ACCOUNT_SID;
            const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
            const twilioPhone = process.env.TWILIO_PHONE_NUMBER ? process.env.TWILIO_PHONE_NUMBER.trim() : '';

            if (!isTestEnv && twilioSid && twilioAuthToken && twilioPhone && safePhone !== '0000000000') {
                try {
                    const twilio = require('twilio');
                    const client = twilio(twilioSid, twilioAuthToken);

                    const cleanDigits = safePhone.replace(/[^\d+]/g, '');
                    const formattedPhone = cleanDigits.startsWith('+')
                        ? cleanDigits
                        : (cleanDigits.length === 10 ? `+91${cleanDigits}` : `+${cleanDigits}`);
                    const formattedFrom = twilioPhone.startsWith('+') ? twilioPhone : `+${twilioPhone.replace(/\D/g, '')}`;
                    await client.messages.create({
                        body: message,
                        from: formattedFrom,
                        to: formattedPhone
                    });
                    console.log(`✉️ Real SMS successfully sent via Twilio to ***${formattedPhone.slice(-4)}`);
                } catch (twilioErr) {
                    console.error('❌ Twilio sending failed:', twilioErr.message);
                }
            }

            const smsRecord = {
                phone: safePhone,
                message,
                type,
                status: 'sent',
                created_at: new Date().toISOString()
            };

            let dbSaved = false;
            if (isTestEnv) {
                dbSaved = false;
            } else if (supabase) {
                try {
                    const { error } = await supabase.from('SmsNotification').insert([smsRecord]);
                    if (error) throw new Error(error.message);
                    dbSaved = true;
                } catch (dbErr) {
                    console.warn(`⚠️ Supabase DB insert failed (${dbErr.message}). Saving to fallback log...`);
                    await this._appendFallbackLog(smsRecord);
                }
            } else {
                await this._appendFallbackLog(smsRecord);
            }

            if (global.io) {
                global.io.to('role:admin').emit('sms-sent', {
                    phone: safePhone,
                    message,
                    type,
                    dbSaved,
                    created_at: smsRecord.created_at
                });
            }

            return { success: true, message };
        } catch (err) {
            console.error('🔥 Error in SmsService.sendMockSMS:', err.message);
            return { success: false, error: err.message };
        }
    }

    async _appendFallbackLog(smsRecord) {
        const fallbackPath = process.env.SMS_FALLBACK_LOG_PATH || path.join(os.tmpdir(), 'smart-pds-sms-fallback.json');
        let logs = [];
        try {
            if (fs.existsSync(fallbackPath)) {
                const raw = await fs.promises.readFile(fallbackPath, 'utf8');
                logs = JSON.parse(raw);
                if (!Array.isArray(logs)) logs = [];
            }
        } catch (_) {
            logs = [];
        }
        logs.push({ ...smsRecord, id: Date.now() });
        // Keep fallback log bounded so disk usage stays predictable
        if (logs.length > 500) {
            logs = logs.slice(-500);
        }
        try {
            await fs.promises.mkdir(path.dirname(fallbackPath), { recursive: true });
            await fs.promises.writeFile(fallbackPath, JSON.stringify(logs, null, 2), 'utf8');
        } catch (writeErr) {
            console.warn('⚠️ Unable to write SMS fallback log:', writeErr.message);
        }
    }
}

module.exports = new SmsService();
