import nodemailer from 'nodemailer';

let transporter = null;

const hasSmtpConfig = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE) === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

const fromAddress = () =>
  process.env.EMAIL_FROM || `TaskFlow <${process.env.SMTP_USER || 'no-reply@taskflow.local'}>`;

/**
 * Sends an email when SMTP is configured. Without SMTP (e.g. local development),
 * the message is logged to the server console so the flow still works.
 */
export const sendEmail = async ({ to, subject, text, html }) => {
  if (!hasSmtpConfig()) {
    if (process.env.NODE_ENV !== 'test') {
      console.log(`\n[email] SMTP is not configured. Message for ${to}:\n${text}\n`);
    }
    return { delivered: false };
  }

  await getTransporter().sendMail({ from: fromAddress(), to, subject, text, html });
  return { delivered: true };
};

export const isEmailConfigured = () => hasSmtpConfig();
