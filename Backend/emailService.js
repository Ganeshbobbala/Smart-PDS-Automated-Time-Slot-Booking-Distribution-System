const nodemailer = require('nodemailer');

function getSmtpConfig() {
    const user = (process.env.SMTP_USER || '').trim();
    const pass = (process.env.SMTP_PASS || '').trim();
    const host = (process.env.SMTP_HOST || (user.toLowerCase().endsWith('@gmail.com') ? 'smtp.gmail.com' : '')).trim();
    const port = Number(process.env.SMTP_PORT) || 465;
    const secure = process.env.SMTP_SECURE !== undefined
        ? process.env.SMTP_SECURE === 'true'
        : port === 465;

    if (!host || !user || !pass) return null;
    return { host, port, secure, auth: { user, pass } };
}

function isEmailDeliveryConfigured() {
    return Boolean((process.env.RESEND_API_KEY || '').trim() || getSmtpConfig());
}

/**
 * Sends a 6-digit password reset verification code to an operator email via
 * Resend API or SMTP, with local console fallback when NODE_ENV !== 'production'.
 */
async function sendPasswordResetEmail({ to, name, role, otp }) {
    const portalLabel = role === 'gov' ? 'Government Portal' : 'Admin Portal';
    const recipientName = name || to;
    const subject = `Smart PDS ${portalLabel} - Password Reset Code`;
    const text = [
        `Hello ${recipientName},`,
        '',
        `Your Smart PDS ${portalLabel} password reset verification code is: ${otp}`,
        '',
        'This code expires in 10 minutes. If you did not request a password reset, you can ignore this email.'
    ].join('\n');

    const html = `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #0f172a; margin-top: 0;">Smart PDS ${portalLabel}</h2>
            <p style="color: #334155;">Hello <strong>${String(recipientName).replace(/[<>&"]/g, '')}</strong>,</p>
            <p style="color: #334155;">Use the verification code below to reset your password:</p>
            <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; background: #f1f5f9; color: #0f172a; padding: 16px; border-radius: 8px; margin: 20px 0;">
                ${otp}
            </div>
            <p style="color: #64748b; font-size: 13px;">This code expires in 10 minutes. If you did not request this, please ignore this email.</p>
        </div>
    `;

    const resendKey = (process.env.RESEND_API_KEY || '').trim();
    if (resendKey) {
        const from = (process.env.EMAIL_FROM || 'Smart PDS <onboarding@resend.dev>').trim();
        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${resendKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ from, to: [to], subject, text, html })
        });
        if (!res.ok) {
            const errBody = await res.text().catch(() => '');
            throw new Error(`Resend email delivery failed (${res.status}): ${errBody}`);
        }
        return { sent: true, mode: 'email' };
    }

    const smtpConfig = getSmtpConfig();
    if (smtpConfig) {
        const from = (process.env.EMAIL_FROM || smtpConfig.auth.user).trim();
        const transporter = nodemailer.createTransport(smtpConfig);
        await transporter.sendMail({ from, to, subject, text, html });
        return { sent: true, mode: 'email' };
    }

    if (process.env.NODE_ENV !== 'production') {
        if (process.env.NODE_ENV !== 'test') {
            console.log('\n==================================================');
            console.log(`📧 [PASSWORD RESET OTP - ${portalLabel}]`);
            console.log(`To: ${to}`);
            console.log(`Verification Code: ${otp} (expires in 10 minutes)`);
            console.log('==================================================\n');
        }
        return { sent: true, mode: 'dev' };
    }

    return { sent: false, mode: 'unconfigured' };
}

module.exports = {
    isEmailDeliveryConfigured,
    sendPasswordResetEmail
};
