import nodemailer from 'nodemailer'

export const sendPasswordResetEmail = async (to: string, otp: string, expireMinutes: number): Promise<void> => {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env

    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('Mail Is Not Configured')
        }
        console.log(`[DEV] SMTP not configured. Password reset code for ${to}: ${otp}`)
        return
    }

    const port = Number(SMTP_PORT) || 587

    const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port,
        secure: port === 465,
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS
        }
    })

    await transporter.sendMail({
        from: MAIL_FROM || SMTP_USER,
        to,
        subject: 'Food Saver - Password Reset Code',
        text:
            `Your Food Saver password reset code is ${otp}.\n` +
            `It expires in ${expireMinutes} minutes. If you did not request this, you can ignore this email.`,
        html:
            `<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px">` +
            `<h2 style="color:#15803d;margin:0 0 12px">Food Saver</h2>` +
            `<p>Use this code to reset your password:</p>` +
            `<p style="font-size:32px;font-weight:bold;letter-spacing:6px;margin:16px 0">${otp}</p>` +
            `<p style="color:#64748b">It expires in ${expireMinutes} minutes. If you did not request this, you can ignore this email.</p>` +
            `</div>`
    })
}