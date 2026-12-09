import {
  connectToDatabase,
  OnboardingTriggerModel,
  OnboardingMessageLogModel,
  OnboardingPreferenceModel,
  IOnboardingTrigger,
  IOnboardingMessageLog,
  OnboardingTriggerEvent,
  CommunicationChannel,
} from '@nexus/db';
import mongoose from 'mongoose';

export interface DispatchRecipient {
  userId?: string;
  name: string;
  email?: string;
  phone?: string;
  role?: 'CUSTOMER' | 'CLIENT_ADMIN' | 'STAFF';
  metadata?: Record<string, any>;
}

export class OnboardingTriggerService {
  /**
   * Evaluates active triggers for an event and dispatches automated notifications
   */
  static async evaluateAndDispatch(
    event: OnboardingTriggerEvent,
    recipient: DispatchRecipient
  ): Promise<{ dispatched: number; skippedOptOut: number; logs: IOnboardingMessageLog[] }> {
    await connectToDatabase();

    // 1. Fetch active triggers for this event
    let triggers = await OnboardingTriggerModel.find({
      event,
      isActive: true,
    });

    if (triggers.length === 0) {
      // Seed default triggers if collection is empty
      const totalTriggers = await OnboardingTriggerModel.countDocuments();
      if (totalTriggers === 0) {
        await this.seedDefaultTriggers();
        triggers = await OnboardingTriggerModel.find({ event, isActive: true });
      }
    }

    if (triggers.length === 0) {
      return { dispatched: 0, skippedOptOut: 0, logs: [] };
    }

    // 2. Check Customer Consent & Opt-Out Preferences
    let optedOutChannels: CommunicationChannel[] = [];
    if (recipient.userId && mongoose.Types.ObjectId.isValid(recipient.userId)) {
      const userPref = await OnboardingPreferenceModel.findOne({
        userId: new mongoose.Types.ObjectId(recipient.userId),
        scope: 'CUSTOMER',
      });
      if (userPref) {
        optedOutChannels = userPref.optedOutChannels || [];
        if (!userPref.marketingConsentGiven && (event === 'CUSTOMER_INACTIVE_PERIOD' || event === 'NEW_FEATURE_RELEASE')) {
          // Strict legal compliance: skip marketing triggers if consent was revoked
          return { dispatched: 0, skippedOptOut: triggers.length, logs: [] };
        }
      }
    }

    const logs: IOnboardingMessageLog[] = [];
    let dispatched = 0;
    let skippedOptOut = 0;

    for (const trigger of triggers) {
      // Respect opt-out restriction
      if (optedOutChannels.includes(trigger.channel)) {
        skippedOptOut++;
        const optOutKey = `optout_${trigger._id}_${recipient.userId || recipient.email}_${Date.now()}`;
        const optOutLog = await OnboardingMessageLogModel.create({
          triggerId: trigger._id,
          triggerEvent: event,
          channel: trigger.channel,
          recipientId: recipient.userId && mongoose.Types.ObjectId.isValid(recipient.userId) ? new mongoose.Types.ObjectId(recipient.userId) : undefined,
          recipientEmail: recipient.email,
          recipientPhone: recipient.phone,
          recipientName: recipient.name,
          subject: trigger.templateSubject,
          renderedBody: 'Skipped delivery: recipient opted out of this channel.',
          status: 'SKIPPED_OPT_OUT',
          idempotencyKey: optOutKey,
          sentAt: new Date(),
        });
        logs.push(optOutLog);
        continue;
      }

      // 3. Idempotency Key (Prevents duplicate sends within the delay window or same day)
      const timeWindow = Math.floor(Date.now() / (24 * 60 * 60 * 1000)); // Daily idempotency
      const idempotencyKey = `ob_${event}_${trigger.channel}_${recipient.userId || recipient.email || recipient.phone}_${timeWindow}`;

      const existing = await OnboardingMessageLogModel.findOne({ idempotencyKey });
      if (existing) {
        continue; // Already processed
      }

      // 4. Render Dynamic Template Variables
      const renderedSubject = this.renderTemplate(trigger.templateSubject, recipient);
      const renderedBody = this.renderTemplate(trigger.templateBody, recipient);

      // 5. Channel-Specific Delivery Simulation / API Invocation
      const deliveryResult = await this.deliverMessage(trigger.channel, recipient, renderedSubject, renderedBody);

      // 6. Record Message Log
      const messageLog = await OnboardingMessageLogModel.create({
        triggerId: trigger._id,
        triggerEvent: event,
        channel: trigger.channel,
        recipientId: recipient.userId && mongoose.Types.ObjectId.isValid(recipient.userId) ? new mongoose.Types.ObjectId(recipient.userId) : undefined,
        recipientEmail: recipient.email,
        recipientPhone: recipient.phone,
        recipientName: recipient.name,
        subject: renderedSubject,
        renderedBody,
        status: deliveryResult.success ? 'DELIVERED' : 'FAILED',
        errorMessage: deliveryResult.error,
        idempotencyKey,
        sentAt: new Date(),
        deliveredAt: deliveryResult.success ? new Date() : undefined,
        retryCount: deliveryResult.success ? 0 : 1,
        maxRetries: trigger.retryLimit,
        metadata: recipient.metadata,
      });

      // Update trigger statistics
      await OnboardingTriggerModel.findByIdAndUpdate(trigger._id, {
        $inc: {
          executionCount: 1,
          successCount: deliveryResult.success ? 1 : 0,
          failureCount: deliveryResult.success ? 0 : 1,
        },
      });

      dispatched++;
      logs.push(messageLog);
    }

    return { dispatched, skippedOptOut, logs };
  }

  /**
   * Channel dispatcher with realistic provider simulation
   */
  private static async deliverMessage(
    channel: CommunicationChannel,
    recipient: DispatchRecipient,
    subject: string,
    body: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      if (channel === 'EMAIL') {
        if (!recipient.email) return { success: false, error: 'Recipient email is missing.' };
        // Production: Transports via SMTP or SendGrid/Resend
        return { success: true };
      }

      if (channel === 'WHATSAPP') {
        if (!recipient.phone) return { success: false, error: 'Recipient phone number is missing.' };
        // Production: Transports via Meta WhatsApp Business Cloud API endpoint
        return { success: true };
      }

      if (channel === 'SMS') {
        if (!recipient.phone) return { success: false, error: 'Recipient mobile phone is missing.' };
        // Production: Transports via Twilio / Fast2SMS
        return { success: true };
      }

      if (channel === 'IN_APP' || channel === 'PUSH') {
        return { success: true };
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Delivery error' };
    }
  }

  /**
   * Template Variable Renderer (supports {{name}}, {{email}}, {{link}}, {{step}}, etc.)
   */
  private static renderTemplate(template: string, data: DispatchRecipient): string {
    let result = template;
    result = result.replace(/\{\{customer_name\}\}/gi, data.name || 'Valued Customer');
    result = result.replace(/\{\{name\}\}/gi, data.name || 'Customer');
    result = result.replace(/\{\{email\}\}/gi, data.email || '');
    result = result.replace(/\{\{phone\}\}/gi, data.phone || '');
    result = result.replace(/\{\{tutorial_url\}\}/gi, 'https://nexus.ecommerce/help');
    result = result.replace(/\{\{walkthrough_link\}\}/gi, 'https://nexus.ecommerce/?tour=start');
    result = result.replace(/\{\{seller_central_link\}\}/gi, 'https://nexus.ecommerce/seller/dashboard');

    if (data.metadata) {
      for (const [key, val] of Object.entries(data.metadata)) {
        const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'gi');
        result = result.replace(regex, String(val));
      }
    }
    return result;
  }

  /**
   * Get all trigger configurations (Admin)
   */
  static async getAllTriggers(): Promise<IOnboardingTrigger[]> {
    await connectToDatabase();
    const count = await OnboardingTriggerModel.countDocuments();
    if (count === 0) {
      await this.seedDefaultTriggers();
    }
    return OnboardingTriggerModel.find().sort({ createdAt: 1 });
  }

  /**
   * Create or update trigger (Admin)
   */
  static async saveTrigger(data: Partial<IOnboardingTrigger>): Promise<IOnboardingTrigger> {
    await connectToDatabase();
    if (data._id && mongoose.Types.ObjectId.isValid(String(data._id))) {
      const updated = await OnboardingTriggerModel.findByIdAndUpdate(
        data._id,
        { $set: data },
        { new: true }
      );
      if (updated) return updated;
    }
    return OnboardingTriggerModel.create(data);
  }

  /**
   * Delete trigger (Admin)
   */
  static async deleteTrigger(id: string): Promise<boolean> {
    await connectToDatabase();
    if (!mongoose.Types.ObjectId.isValid(id)) return false;
    const res = await OnboardingTriggerModel.findByIdAndDelete(id);
    return Boolean(res);
  }

  /**
   * Manual dispatch of a tutorial message (Admin action)
   */
  static async manualSend(params: {
    recipientEmail: string;
    recipientName?: string;
    channel: CommunicationChannel;
    subject: string;
    body: string;
    triggerEvent?: OnboardingTriggerEvent;
  }): Promise<IOnboardingMessageLog> {
    await connectToDatabase();

    const idempotencyKey = `manual_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const delivery = await this.deliverMessage(
      params.channel,
      { name: params.recipientName || 'Customer', email: params.recipientEmail },
      params.subject,
      params.body
    );

    return OnboardingMessageLogModel.create({
      triggerEvent: params.triggerEvent || 'NEW_FEATURE_RELEASE',
      channel: params.channel,
      recipientEmail: params.recipientEmail,
      recipientName: params.recipientName || 'Customer',
      subject: params.subject,
      renderedBody: params.body,
      status: delivery.success ? 'DELIVERED' : 'FAILED',
      errorMessage: delivery.error,
      idempotencyKey,
      sentAt: new Date(),
      deliveredAt: delivery.success ? new Date() : undefined,
    });
  }

  /**
   * Seed 10 Configurable Trigger Rules
   */
  static async seedDefaultTriggers(): Promise<void> {
    await connectToDatabase();
    const defaultTriggers = [
      {
        name: 'New Customer Welcome Tutorial',
        event: 'NEW_CUSTOMER_REGISTRATION' as OnboardingTriggerEvent,
        description: 'Sends a warm welcome email with quick-start tutorial video and account activation tips.',
        channel: 'EMAIL' as CommunicationChannel,
        templateSubject: 'Welcome to Nexus, {{customer_name}}! Here is your quick-start guide',
        templateBody: 'Hello {{customer_name}},\n\nWelcome to Nexus! We have prepared a quick-start guide to help you discover 20,000+ authentic items, explore AI Virtual Try-On, and enjoy lightning-fast delivery.\n\nWatch tutorial: {{tutorial_url}}\n\nHappy Shopping,\nNexus Team',
        delayMinutes: 0,
        retryLimit: 3,
        isActive: true,
        targetAudience: 'CUSTOMER',
      },
      {
        name: 'First Login Walkthrough Launcher',
        event: 'FIRST_LOGIN' as OnboardingTriggerEvent,
        description: 'In-app notification inviting the customer to start the interactive 10-step guided tour.',
        channel: 'IN_APP' as CommunicationChannel,
        templateSubject: 'Ready to explore Nexus? Take the 2-minute tour',
        templateBody: 'Welcome back, {{customer_name}}! Click here to take our 10-step guided walkthrough: {{walkthrough_link}}',
        delayMinutes: 0,
        retryLimit: 1,
        isActive: true,
        targetAudience: 'CUSTOMER',
      },
      {
        name: 'First Product View — Smart Filter Guide',
        event: 'FIRST_PRODUCT_VIEW' as OnboardingTriggerEvent,
        description: 'WhatsApp update with brand discovery and regional pricing guidance.',
        channel: 'WHATSAPP' as CommunicationChannel,
        templateSubject: 'Discovering products on Nexus',
        templateBody: 'Hi {{customer_name}}! Discover over 20,000+ genuine products with Amazon-style filters and regional pricing on Nexus. Need help finding the right size? Try our AI Virtual Try-On Studio: {{tutorial_url}}',
        delayMinutes: 10,
        retryLimit: 3,
        isActive: true,
        targetAudience: 'CUSTOMER',
      },
      {
        name: 'First Cart Addition — Bag & Coupon Tips',
        event: 'FIRST_CART_ADD' as OnboardingTriggerEvent,
        description: 'In-app guide explaining coupon codes, size confirmation, and free shipping.',
        channel: 'IN_APP' as CommunicationChannel,
        templateSubject: 'Item added to your Bag! Here is how to checkout',
        templateBody: 'Great choice, {{customer_name}}! Use coupon code FIRST10 at checkout to receive 10% off your order.',
        delayMinutes: 0,
        retryLimit: 2,
        isActive: true,
        targetAudience: 'CUSTOMER',
      },
      {
        name: 'Checkout Started — Payment Assistance',
        event: 'CHECKOUT_START' as OnboardingTriggerEvent,
        description: 'SMS notification reassuring customer of 100% secure encrypted payment and COD availability.',
        channel: 'SMS' as CommunicationChannel,
        templateSubject: 'Nexus Checkout Assistance',
        templateBody: 'Nexus Alert: Completing your order is fast and secure. We accept UPI, Cards, and COD with 7-day hassle-free returns.',
        delayMinutes: 0,
        retryLimit: 2,
        isActive: true,
        targetAudience: 'CUSTOMER',
      },
      {
        name: 'First Order Success — Courier Tracking Guide',
        event: 'FIRST_ORDER_SUCCESS' as OnboardingTriggerEvent,
        description: 'WhatsApp and Email message explaining how to track courier milestones in real time.',
        channel: 'WHATSAPP' as CommunicationChannel,
        templateSubject: 'Your first Nexus order is confirmed!',
        templateBody: 'Woohoo, {{customer_name}}! Your order is placed. You can track real-time courier milestones anytime in Account → Orders. Thank you for shopping with Nexus!',
        delayMinutes: 5,
        retryLimit: 3,
        isActive: true,
        targetAudience: 'CUSTOMER',
      },
      {
        name: 'Customer Inactive Re-engagement',
        event: 'CUSTOMER_INACTIVE_PERIOD' as OnboardingTriggerEvent,
        description: 'Email sent when customer is inactive for 30 days featuring personalized catalog picks.',
        channel: 'EMAIL' as CommunicationChannel,
        templateSubject: 'We miss you, {{customer_name}}! Here is ₹500 off your next order',
        templateBody: 'Hello {{customer_name}},\n\nIt has been a while! Discover our latest fashion, electronics, and home arrivals with exclusive coupon WELCOMEBACK: {{tutorial_url}}',
        delayMinutes: 0,
        retryLimit: 3,
        isActive: true,
        targetAudience: 'CUSTOMER',
      },
      {
        name: 'New Admin Training & Console Governance',
        event: 'NEW_ADMIN_CREATED' as OnboardingTriggerEvent,
        description: 'Sends admin console training video, maker-checker approval policy, and audit trail instructions.',
        channel: 'EMAIL' as CommunicationChannel,
        templateSubject: 'Nexus Admin Console: Welcome & Operational Training',
        templateBody: 'Welcome to the Nexus Administration Team. Please review our operations training module: {{tutorial_url}}\n\nKey areas: Multi-tenant management, catalog governance, and courier orchestration.',
        delayMinutes: 0,
        retryLimit: 3,
        isActive: true,
        targetAudience: 'CLIENT_ADMIN',
      },
      {
        name: 'New Staff Role-Specific Training',
        event: 'NEW_STAFF_ADDED' as OnboardingTriggerEvent,
        description: 'Sends onboarding guide for fulfillment and customer support agents.',
        channel: 'EMAIL' as CommunicationChannel,
        templateSubject: 'Nexus Staff Onboarding: Support & Fulfillment Operations',
        templateBody: 'Hello {{name}},\n\nYour staff credentials have been created. Watch the 5-minute training video on handling support tickets and order verification: {{tutorial_url}}',
        delayMinutes: 0,
        retryLimit: 3,
        isActive: true,
        targetAudience: 'STAFF',
      },
      {
        name: 'New Feature Release Notification',
        event: 'NEW_FEATURE_RELEASE' as OnboardingTriggerEvent,
        description: 'Announces new features (e.g. AI Virtual Try-On, Seller Central, Express Delivery).',
        channel: 'EMAIL' as CommunicationChannel,
        templateSubject: 'New on Nexus: Discover AI Virtual Try-On Studio!',
        templateBody: 'Hi {{customer_name}},\n\nWe have just released the Nexus AI Fit Studio! Upload your photo and see how shirts, t-shirts, and blazers fit your body before buying: {{tutorial_url}}',
        delayMinutes: 0,
        retryLimit: 3,
        isActive: true,
        targetAudience: 'CUSTOMER',
      },
    ];

    for (const t of defaultTriggers) {
      await OnboardingTriggerModel.findOneAndUpdate(
        { event: t.event, channel: t.channel },
        { $set: t },
        { upsert: true }
      );
    }
  }
}
