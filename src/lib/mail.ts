import nodemailer from 'nodemailer';

const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD;

let cachedTransporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!EMAIL_USER || !EMAIL_PASSWORD) {
    return null;
  }
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      service: 'gmail',
      pool: true,
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASSWORD,
      },
    });
  }
  return cachedTransporter;
}

export async function sendResetPasswordEmail(
  emailTo: string,
  resetToken: string,
  frontendUrl: string
): Promise<boolean> {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn('Email credentials are not configured.');
    return false;
  }

  const baseUrl = frontendUrl.replace(/\/$/, '');
  const resetLink = `${baseUrl}/reset-password?token=${resetToken}`;

  try {
    await transporter.sendMail({
      from: EMAIL_USER,
      to: emailTo,
      subject: "Event's By Patel - Password Reset Request",
      html: `
        <p>You have requested to reset your password.</p>
        <p>Please click the link below to verify your account and reset your password. This link will expire in 15 minutes.</p>
        <p><a href="${resetLink}">${resetLink}</a></p>
        <p>If you did not request a password reset, you can safely ignore this email.</p>
      `,
    });
    return true;
  } catch (err) {
    console.error('Failed to send reset password email:', err);
    return false;
  }
}

export async function sendContactEmailNotification(params: {
  name: string;
  email: string;
  phone?: string | null;
  message: string;
}): Promise<void> {
  const TARGET_EMAIL = 'eventsbypatel88@gmail.com';
  const transporter = getTransporter();
  if (!transporter) {
    console.log(`Contact inquiry from ${params.name} (${params.email}) - email credentials not set, skipping SMTP.`);
    return;
  }

  await transporter.sendMail({
    from: EMAIL_USER,
    to: TARGET_EMAIL,
    subject: `New Contact Message from ${params.name}`,
    text: `New inquiry received from Event Management Website:\n\nName: ${params.name}\nEmail: ${params.email}\nPhone: ${params.phone || ''}\n\nMessage:\n${params.message}`,
  });
}
