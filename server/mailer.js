// ============================================================
// mailer.js — Nodemailer setup + OTP sender
// ============================================================

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendOTPEmail(toEmail, otp, userName) {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'eKideyp <no-reply@eKideyp.app>',
    to: toEmail,
    subject: 'Your eKideyp verification code',
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #f5f4f0; border-radius: 12px;">
        <div style="margin-bottom: 24px;">
          <span style="font-size: 24px; font-weight: 700; color: #2d5f3f;">eKideyp</span>
        </div>
        <h2 style="font-size: 20px; color: #1a1815; margin-bottom: 8px;">Verify your email address</h2>
        <p style="color: #5c574f; font-size: 15px; line-height: 1.6; margin-bottom: 24px;">
          Hi ${userName || 'there'},<br/>
          Use the code below to complete your eKideyp registration. It expires in <strong>10 minutes</strong>.
        </p>
        <div style="background: #ffffff; border: 2px solid #2d5f3f; border-radius: 10px; padding: 20px; text-align: center; margin-bottom: 24px;">
          <span style="font-size: 36px; font-weight: 700; letter-spacing: 0.2em; color: #2d5f3f;">${otp}</span>
        </div>
        <p style="color: #9c9690; font-size: 13px;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}

async function verifyConnection() {
  try {
    await transporter.verify();
    console.log('✅ Mailer connected successfully');
  } catch (err) {
    console.warn('⚠️  Mailer connection failed:', err.message);
    console.warn('   OTP emails will not be sent. Check your .env SMTP config.');
  }
}

module.exports = { sendOTPEmail, verifyConnection };
