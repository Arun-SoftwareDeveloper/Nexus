import { Resend } from 'resend';
import { config } from '@nexus/config';

let resendClient: Resend | null = null;

function getResendClient() {
  if (!resendClient && process.env.RESEND_API_KEY) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return resendClient;
}

export class EmailService {
  static async sendOrderConfirmation(to: string, orderNumber: string, grandTotalPaise: number) {
    const resend = getResendClient();
    if (!resend) {
      console.log(`[Email Mock] Order confirmation sent to ${to} for Order #${orderNumber} (₹${grandTotalPaise / 100})`);
      return { id: 'mock_email_id' };
    }

    return resend.emails.send({
      from: 'NEXUS Orders <orders@nexus-store.com>',
      to,
      subject: `Order Confirmed — ${orderNumber}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
          <h2 style="color: #1A1A2E;">Thank you for your order!</h2>
          <p>Your order <strong>${orderNumber}</strong> has been received and confirmed.</p>
          <p>Total Amount: <strong>₹${(grandTotalPaise / 100).toLocaleString('en-IN')}</strong></p>
          <p>We will notify you with your Shiprocket tracking number once your package is dispatched.</p>
        </div>
      `,
    });
  }
}
