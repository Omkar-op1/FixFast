import nodemailer from 'nodemailer';

export class SmtpAuthenticationError extends Error {}

function createSmtpTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD) {
    throw new Error('SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASSWORD must be configured');
  }

  const port = Number(SMTP_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('SMTP_PORT must be a valid port number');
  }

  return {
    from: SMTP_FROM || SMTP_USER,
    transporter: nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    }),
  };
}

export async function sendBookingOtp(email, code) {
  const { from, transporter } = createSmtpTransporter();

  try {
    await transporter.sendMail({
      from,
      to: email,
      subject: 'Your FixFast booking verification code',
      text: `Your FixFast verification code is ${code}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:32px;color:#0f172a"><h1 style="font-size:24px">Verify your email</h1><p>Use this code to continue with your FixFast booking:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px;color:#2563eb">${code}</p><p>This code expires in 10 minutes. If you did not request this, you can ignore this email.</p></div>`,
    });
  } catch (error) {
    if (error.code === 'EAUTH' && error.responseCode === 534) {
      throw new SmtpAuthenticationError(
        'Gmail rejected SMTP authentication. Sign in to Gmail, complete any security prompt, and use an App Password in SMTP_PASSWORD.',
      );
    }
    throw error;
  }
}

export async function sendContactInquiry({ name, email, phone, message }) {
  const { from, transporter } = createSmtpTransporter();
  const recipient = process.env.SUPPORT_EMAIL || from;

  try {
    await transporter.sendMail({
      from,
      to: recipient,
      replyTo: email,
      subject: `FixFast contact inquiry from ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone || 'Not provided'}`,
        '',
        message,
      ].join('\n'),
    });
  } catch (error) {
    if (error.code === 'EAUTH' && error.responseCode === 534) {
      throw new SmtpAuthenticationError(
        'Gmail rejected SMTP authentication. Sign in to Gmail, complete any security prompt, and use an App Password in SMTP_PASSWORD.',
      );
    }
    throw error;
  }
}
