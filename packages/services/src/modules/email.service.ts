import { config } from '@nexus/config';
import tls from 'tls';

export interface EmailDispatchOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  category?: 'transactional' | 'verification' | 'password_reset' | 'notification';
}

export interface EmailDispatchResult {
  success: boolean;
  messageId?: string;
  provider: 'resend' | 'gmail_smtp' | 'console_sandbox';
  recipient: string;
  error?: string;
}

// In-memory telemetry buffer for real-time verification and inspection
interface StoredEmailRecord {
  id: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  category?: string;
  provider: 'resend' | 'gmail_smtp' | 'console_sandbox';
  timestamp: Date;
  verificationLink?: string;
  otp?: string;
}

const EMAIL_OUTBOX: StoredEmailRecord[] = [];

/**
 * Pure native Node.js TLS SMTP Sender (Supports Gmail, Outlook, Zoho, etc. with ZERO dependencies)
 */
function sendSmtpTls(options: {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<{ success: boolean; messageId: string }> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect(
      {
        host: options.host,
        port: options.port,
        rejectUnauthorized: false,
      },
      () => {
        let step = 0;

        const send = (cmd: string) => {
          socket.write(cmd + '\r\n');
        };

        socket.on('data', (data) => {
          const response = data.toString();
          const lines = response.trim().split('\r\n');
          const lastLine = lines[lines.length - 1];
          const code = parseInt(lastLine.substring(0, 3), 10);

          if (code >= 400) {
            socket.end();
            return reject(new Error(`SMTP Error ${code}: ${lastLine}`));
          }

          if (step === 0 && code === 220) {
            step = 1;
            send('EHLO nexus.local');
          } else if (step === 1 && code === 250) {
            step = 2;
            send('AUTH LOGIN');
          } else if (step === 2 && code === 334) {
            step = 3;
            send(Buffer.from(options.user).toString('base64'));
          } else if (step === 3 && code === 334) {
            step = 4;
            send(Buffer.from(options.pass.replace(/\s+/g, '')).toString('base64'));
          } else if (step === 4 && code === 235) {
            step = 5;
            send(`MAIL FROM:<${options.user}>`);
          } else if (step === 5 && code === 250) {
            step = 6;
            send(`RCPT TO:<${options.to}>`);
          } else if (step === 6 && code === 250) {
            step = 7;
            send('DATA');
          } else if (step === 7 && code === 354) {
            step = 8;
            const messageId = `<${Date.now()}.${Math.random().toString(36).substring(2)}@nexus.local>`;
            const fromHeader = options.from.includes('<') ? options.from : `NEXUS Atelier <${options.user}>`;
            const mime = [
              `From: ${fromHeader}`,
              `To: <${options.to}>`,
              `Subject: ${options.subject}`,
              `Message-ID: ${messageId}`,
              `Date: ${new Date().toUTCString()}`,
              `MIME-Version: 1.0`,
              `Content-Type: text/html; charset=UTF-8`,
              `Content-Transfer-Encoding: 8bit`,
              '',
              options.html,
              '',
              '.',
            ].join('\r\n');
            socket.write(mime + '\r\n');
          } else if (step === 8 && code === 250) {
            step = 9;
            send('QUIT');
            resolve({ success: true, messageId: `smtp_${Date.now()}` });
          }
        });

        socket.on('error', (err) => {
          reject(err);
        });

        socket.setTimeout(12000, () => {
          socket.destroy();
          reject(new Error('SMTP connection timed out after 12s'));
        });
      }
    );
  });
}

export class EmailService {
  /**
   * Dispatches email via Gmail SMTP, Resend REST API, or developer sandbox
   */
  static async sendEmail(options: EmailDispatchOptions & { verificationLink?: string; otp?: string }): Promise<EmailDispatchResult> {
    const resendApiKey = process.env.RESEND_API_KEY || config.email.resendApiKey;
    const gmailUser = process.env.GMAIL_USER || process.env.SMTP_USER || config.email.gmailUser;
    const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;
    const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
    const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);

    const sender = process.env.EMAIL_FROM || config.email.from || (gmailUser ? `NEXUS Atelier <${gmailUser}>` : 'nexusoperations001@gmail.com');

    // Always send directly to the recipient requested
    const effectiveRecipient = options.to.trim();
    const effectiveSubject = options.subject;

    // Plain text fallback generator
    const plainText = options.text || options.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    let delivered = false;
    let deliveredProvider: 'resend' | 'gmail_smtp' | 'console_sandbox' = 'console_sandbox';
    let messageId: string | undefined;

    // 1. Try Direct Gmail SMTP if configured (skip placeholder)
    if (gmailUser && gmailPass && gmailPass.trim().length > 4 && !gmailPass.includes('abcd efgh')) {
      try {
        console.log(`[EmailService] Attempting delivery via Gmail SMTP to ${effectiveRecipient}...`);
        const smtpResult = await sendSmtpTls({
          host: smtpHost,
          port: smtpPort,
          user: gmailUser.trim(),
          pass: gmailPass.trim(),
          from: sender,
          to: effectiveRecipient,
          subject: effectiveSubject,
          html: options.html,
          text: plainText,
        });

        if (smtpResult.success) {
          console.log(`[EmailService] Email successfully delivered via Gmail SMTP to ${effectiveRecipient} (ID: ${smtpResult.messageId})`);
          delivered = true;
          deliveredProvider = 'gmail_smtp';
          messageId = smtpResult.messageId;
        }
      } catch (err: any) {
        console.warn(`[EmailService] Gmail SMTP delivery note: ${err.message}`);
      }
    }

    // 2. If not delivered and Resend API Key is available, try Resend
    if (!delivered && resendApiKey && resendApiKey.trim().length > 10 && !resendApiKey.includes('placeholder')) {
      try {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: sender.includes('<') ? sender : `NEXUS Atelier <${sender}>`,
            to: [effectiveRecipient],
            subject: effectiveSubject,
            html: options.html,
            text: plainText,
          }),
        });

        const data = await response.json();

        if (response.ok && data.id) {
          console.log(`[EmailService] Resend email successfully delivered to ${effectiveRecipient} (ID: ${data.id})`);
          delivered = true;
          deliveredProvider = 'resend';
          messageId = data.id;
        } else {
          console.warn(`[EmailService] Resend API error:`, data);
        }
      } catch (err: any) {
        console.warn(`[EmailService] Resend network error: ${err.message}`);
      }
    }

    if (!messageId) {
      messageId = `sim_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    }

    // Record in local outbox telemetry buffer
    EMAIL_OUTBOX.unshift({
      id: messageId,
      to: effectiveRecipient,
      subject: effectiveSubject,
      html: options.html,
      text: plainText,
      category: options.category,
      provider: deliveredProvider,
      timestamp: new Date(),
      verificationLink: options.verificationLink,
      otp: options.otp,
    });
    if (EMAIL_OUTBOX.length > 50) EMAIL_OUTBOX.pop();

    if (!delivered) {
      console.log('\n================== [NEXUS EMAIL DISPATCH SANDBOX] ==================');
      console.log(`PROVIDER: Console Sandbox Fallback`);
      console.log(`FROM:     ${sender}`);
      console.log(`TO:       ${effectiveRecipient}`);
      console.log(`SUBJECT:  ${effectiveSubject}`);
      console.log(`CATEGORY: ${options.category || 'transactional'}`);
      if (options.otp) console.log(`OTP CODE: ${options.otp}`);
      if (options.verificationLink) console.log(`LINK:     ${options.verificationLink}`);
      console.log('--------------------------- MESSAGE TEXT ---------------------------');
      console.log(plainText);
      console.log('====================================================================\n');
    }

    return {
      success: true,
      messageId,
      provider: deliveredProvider,
      recipient: effectiveRecipient,
    };
  }

  /**
   * Retrieves latest dispatched emails for real-time UI display or debugging
   */
  static getOutbox(email?: string): StoredEmailRecord[] {
    if (email) {
      const clean = email.toLowerCase().trim();
      return EMAIL_OUTBOX.filter((m) => m.to.toLowerCase() === clean);
    }
    return [...EMAIL_OUTBOX];
  }

  static getLatestVerification(email: string): { link?: string; otp?: string } | null {
    const records = this.getOutbox(email);
    const latest = records[0];
    if (latest && (latest.verificationLink || latest.otp)) {
      return { link: latest.verificationLink, otp: latest.otp };
    }
    return null;
  }

  // ========================================================
  // Branded Transactional Email Dispatchers
  // ========================================================

  /**
   * 1. Send Account Email Verification
   */
  static async sendVerificationEmail(
    toOrOptions: string | { email: string; name?: string; verificationToken: string; otpCode?: string },
    nameArg?: string,
    tokenArg?: string,
    otpCodeArg?: string
  ): Promise<EmailDispatchResult> {
    const to = typeof toOrOptions === 'object' ? toOrOptions.email : toOrOptions;
    const name = typeof toOrOptions === 'object' ? toOrOptions.name : nameArg;
    const token = typeof toOrOptions === 'object' ? toOrOptions.verificationToken : tokenArg;
    const otpCode = typeof toOrOptions === 'object' ? toOrOptions.otpCode : otpCodeArg;

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || config.email.appUrl || 'http://localhost:3000';
    const verifyUrl = `${appUrl}/verify-email?token=${token}&email=${encodeURIComponent(to)}`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Verify your email address to activate your account</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAFAF8; margin: 0; padding: 24px; color: #1A1A1A; }
    .container { max-width: 560px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E8E8E4; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.03); }
    .header { background-color: #1A1A2E; padding: 32px 24px; text-align: center; }
    .logo { color: #FFFFFF; font-size: 24px; font-weight: 800; letter-spacing: 4px; font-family: Georgia, serif; text-decoration: none; }
    .gold-dot { color: #E8C547; }
    .body { padding: 36px 32px; }
    .title { font-size: 20px; font-weight: 700; color: #1A1A2E; margin-top: 0; margin-bottom: 16px; font-family: Georgia, serif; }
    .text { font-size: 14px; line-height: 1.6; color: #4A4A4A; margin-bottom: 24px; }
    .btn-container { text-align: center; margin: 32px 0; }
    .btn { display: inline-block; background-color: #1A1A2E; color: #FFFFFF !important; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-size: 14px; font-weight: bold; letter-spacing: 0.5px; border: 1px solid #E8C547; }
    .otp-box { background-color: #FAFAF8; border: 1px solid #E8E8E4; border-radius: 12px; padding: 16px; text-align: center; margin: 24px 0; }
    .otp-code { font-family: monospace; font-size: 26px; font-weight: 800; letter-spacing: 6px; color: #1A1A2E; }
    .link-fallback { font-size: 11px; word-break: break-all; color: #888888; background: #F8F8F6; padding: 12px; border-radius: 8px; }
    .footer { padding: 24px 32px; background: #FAFAF8; border-top: 1px solid #E8E8E4; text-align: center; font-size: 11px; color: #888888; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <a href="${appUrl}" class="logo">NEXUS<span class="gold-dot">.</span></a>
    </div>
    <div class="body">
      <h1 class="title">Verify your email address</h1>
      <p class="text">Hello ${name || 'Valued Customer'},</p>
      <p class="text">
        Welcome to NEXUS! Thank you for creating an account with us.
        Please verify your email address to complete your registration and activate your account privileges.
      </p>

      <div class="btn-container">
        <a href="${verifyUrl}" class="btn">Verify Email Address</a>
      </div>

      ${otpCode ? `
      <div class="otp-box">
        <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #666; display: block; margin-bottom: 4px;">Or enter this 6-digit verification code:</span>
        <div class="otp-code">${otpCode}</div>
      </div>
      ` : ''}

      <p class="text" style="font-size: 12px; color: #666;">
        This verification link is valid for <strong>24 hours</strong>. If you did not create this account, you can safely ignore this email.
      </p>

      <p class="text" style="font-size: 11px; color: #999; margin-top: 24px;">
        Button not working? Copy and paste this URL into your browser:
      </p>
      <div class="link-fallback">${verifyUrl}</div>
    </div>
    <div class="footer">
      &copy; ${new Date().getFullYear()} NEXUS Luxury Tailoring & Apparel. Bengaluru & Mumbai.<br/>
      Need assistance? Contact our concierge at <a href="mailto:support@nexus-store.com" style="color: #666;">support@nexus-store.com</a>
    </div>
  </div>
</body>
</html>
    `;

    return this.sendEmail({
      to,
      subject: 'Verify your email address to activate your account',
      html,
      category: 'verification',
      verificationLink: verifyUrl,
      otp: otpCode,
    });
  }

  /**
   * 2. Send Welcome & Account Activation Confirmation
   */
  static async sendWelcomeActivatedEmail(
    toOrOptions: string | { email: string; name?: string },
    nameArg?: string
  ): Promise<EmailDispatchResult> {
    const to = typeof toOrOptions === 'object' ? toOrOptions.email : toOrOptions;
    const name = typeof toOrOptions === 'object' ? toOrOptions.name : nameArg;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || config.email.appUrl || 'http://localhost:3000';
    const loginUrl = `${appUrl}/login`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Welcome to NEXUS — Your Account is Active</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #FAFAF8; margin: 0; padding: 24px; color: #1A1A1A; }
    .container { max-width: 560px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E8E8E4; border-radius: 20px; overflow: hidden; }
    .header { background-color: #1A1A2E; padding: 32px 24px; text-align: center; }
    .logo { color: #FFFFFF; font-size: 24px; font-weight: 800; letter-spacing: 4px; font-family: Georgia, serif; text-decoration: none; }
    .body { padding: 36px 32px; }
    .title { font-size: 20px; font-weight: 700; color: #1A1A2E; margin-top: 0; font-family: Georgia, serif; }
    .btn { display: inline-block; background-color: #1A1A2E; color: #FFFFFF !important; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-size: 14px; font-weight: bold; border: 1px solid #E8C547; }
    .footer { padding: 24px 32px; background: #FAFAF8; border-top: 1px solid #E8E8E4; text-align: center; font-size: 11px; color: #888888; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <span class="logo">NEXUS<span style="color:#E8C547;">.</span></span>
    </div>
    <div class="body">
      <h1 class="title">Your account is now fully active</h1>
      <p>Hello ${name || 'Client'},</p>
      <p>Your email address has been successfully verified and your NEXUS customer account is now active.</p>
      <p>You now have complete access to:</p>
      <ul style="line-height: 1.8; color: #4A4A4A; font-size: 13px;">
        <li>AI Virtual Try-On Studio with identity-preserving fit preview</li>
        <li>AI Outfit Builder and sartorial combinations</li>
        <li>Real-time BlueDart and Express order tracking</li>
        <li>NEXUS Privé Club loyalty rewards and early private sale drops</li>
      </ul>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${loginUrl}" class="btn">Sign In to Your Account</a>
      </div>
    </div>
    <div class="footer">
      &copy; ${new Date().getFullYear()} NEXUS Luxury Tailoring. All rights reserved.
    </div>
  </div>
</body>
</html>
    `;

    return this.sendEmail({
      to,
      subject: 'Welcome to NEXUS — Your Account is Active',
      html,
      category: 'transactional',
    });
  }

  /**
   * 3. Send Password Reset Email
   */
  static async sendPasswordResetEmail(
    toOrOptions: string | { email: string; name?: string; resetToken?: string; token?: string },
    nameArg?: string,
    tokenArg?: string
  ): Promise<EmailDispatchResult> {
    const to = typeof toOrOptions === 'object' ? toOrOptions.email : toOrOptions;
    const name = typeof toOrOptions === 'object' ? toOrOptions.name : nameArg;
    const token = typeof toOrOptions === 'object' ? (toOrOptions.resetToken || toOrOptions.token) : tokenArg;

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || config.email.appUrl || 'http://localhost:3000';
    const resetUrl = `${appUrl}/reset-password?token=${token}&email=${encodeURIComponent(to)}`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Reset your NEXUS password</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #FAFAF8; margin: 0; padding: 24px; color: #1A1A1A; }
    .container { max-width: 560px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E8E8E4; border-radius: 20px; overflow: hidden; }
    .header { background-color: #1A1A2E; padding: 32px 24px; text-align: center; }
    .logo { color: #FFFFFF; font-size: 24px; font-weight: 800; letter-spacing: 4px; font-family: Georgia, serif; text-decoration: none; }
    .body { padding: 36px 32px; }
    .btn { display: inline-block; background-color: #1A1A2E; color: #FFFFFF !important; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-size: 14px; font-weight: bold; border: 1px solid #E8C547; }
    .footer { padding: 24px 32px; background: #FAFAF8; border-top: 1px solid #E8E8E4; text-align: center; font-size: 11px; color: #888888; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <span class="logo">NEXUS<span style="color:#E8C547;">.</span></span>
    </div>
    <div class="body">
      <h1 style="font-family: Georgia, serif; color: #1A1A2E; font-size: 20px;">Password Reset Request</h1>
      <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6;">Hello ${name || 'Client'},</p>
      <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6;">
        We received a request to reset the password associated with your account.
        Click the button below to establish a new password:
      </p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${resetUrl}" class="btn">Reset My Password</a>
      </div>
      <p style="color: #666; font-size: 12px;">
        This single-use reset link is valid for <strong>60 minutes</strong>.
        If you did not initiate this request, your account remains secure and no action is required.
      </p>
    </div>
    <div class="footer">
      &copy; ${new Date().getFullYear()} NEXUS. Security & Account Concierge.
    </div>
  </div>
</body>
</html>
    `;

    return this.sendEmail({
      to,
      subject: 'Reset your NEXUS password',
      html,
      category: 'password_reset',
    });
  }

  /**
   * 4. Send Password Changed Security Alert
   */
  static async sendPasswordChangedAlert(to: string, name: string): Promise<EmailDispatchResult> {
    const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #FAFAF8; padding: 24px; color: #1A1A1A;">
  <div style="max-width: 560px; margin: 0 auto; background: #FFF; border: 1px solid #E8E8E4; border-radius: 16px; padding: 32px;">
    <h2 style="font-family: Georgia, serif; color: #1A1A2E; margin-top: 0;">Security Alert: Password Updated</h2>
    <p>Hello ${name || 'Client'},</p>
    <p>This is a confirmation that the password for your NEXUS account was recently changed.</p>
    <p style="font-size: 12px; color: #666;">
      Timestamp: ${new Date().toUTCString()}<br/>
      If you made this change, you can safely disregard this message. If you did not authorize this, please immediately reset your password or contact support@nexus-store.com.
    </p>
  </div>
</body>
</html>
    `;

    return this.sendEmail({
      to,
      subject: 'Security Alert: Your NEXUS password was changed',
      html,
      category: 'transactional',
    });
  }

  /**
   * 5. Send Order Confirmation Email
   */
  static async sendOrderConfirmation(
    to: string,
    name: string,
    orderDetails: {
      orderNumber: string;
      itemsCount: number;
      grandTotalPaise: number;
      shippingCity: string;
      estimatedDelivery: string;
    }
  ): Promise<EmailDispatchResult> {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || config.email.appUrl || 'http://localhost:3000';
    const trackUrl = `${appUrl}/orders/track?orderNumber=${orderDetails.orderNumber}`;

    const html = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #FAFAF8; padding: 24px; color: #1A1A1A;">
  <div style="max-width: 560px; margin: 0 auto; background: #FFF; border: 1px solid #E8E8E4; border-radius: 20px; overflow: hidden;">
    <div style="background: #1A1A2E; padding: 28px; text-align: center; color: #FFF; font-family: Georgia, serif; font-size: 22px; font-weight: bold; letter-spacing: 3px;">
      NEXUS<span style="color:#E8C547;">.</span>
    </div>
    <div style="padding: 32px;">
      <h2 style="font-family: Georgia, serif; color: #1A1A2E; margin-top: 0;">Order Confirmed: #${orderDetails.orderNumber}</h2>
      <p>Hello ${name || 'Client'},</p>
      <p>Thank you for shopping with NEXUS. We have received your order and our atelier is preparing it for dispatch.</p>

      <div style="background: #FAFAF8; border: 1px solid #E8E8E4; border-radius: 12px; padding: 16px; margin: 20px 0; font-size: 13px; line-height: 1.8;">
        <strong>Order Summary:</strong><br/>
        &bull; Order Number: <strong>#${orderDetails.orderNumber}</strong><br/>
        &bull; Items: ${orderDetails.itemsCount} item(s)<br/>
        &bull; Total Paid: <strong>₹${(orderDetails.grandTotalPaise / 100).toLocaleString('en-IN')}</strong><br/>
        &bull; Destination: ${orderDetails.shippingCity}<br/>
        &bull; Estimated Delivery: ${orderDetails.estimatedDelivery}
      </div>

      <div style="text-align: center; margin: 28px 0;">
        <a href="${trackUrl}" style="display: inline-block; background: #1A1A2E; color: #FFF; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-size: 13px; font-weight: bold; border: 1px solid #E8C547;">Track Shipment Status</a>
      </div>
    </div>
  </div>
</body>
</html>
    `;

    return this.sendEmail({
      to,
      subject: `Order Confirmation #${orderDetails.orderNumber} — NEXUS`,
      html,
      category: 'transactional',
    });
  }
}
