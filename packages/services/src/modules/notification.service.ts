import {
  NotificationModel,
  PushSubscriptionModel,
  NotificationPreferenceModel,
  CampaignDeliveryModel,
  CommunicationProviderModel,
} from '@nexus/db';
import {
  InAppNotification,
  NotificationCategory,
  NotificationChannel,
  NotificationPriority,
  CustomerNotificationPreferences,
  PushSubscriptionRecord,
} from '@nexus/types';
import { TemplateRendererService, TemplateVariables } from './template-renderer.service';

export interface DispatchNotificationPayload {
  userId: string;
  recipientContact?: string; // email, phone, or push endpoint
  title: string;
  body: string;
  category: NotificationCategory;
  priority?: NotificationPriority;
  channels: NotificationChannel[];
  deepLink?: string;
  couponCode?: string;
  templateVariables?: TemplateVariables;
  campaignId?: string;
  workflowId?: string;
}

export interface DispatchResult {
  channel: NotificationChannel;
  status: 'sent' | 'delivered' | 'suppressed' | 'failed';
  reason?: string;
  providerResponse?: Record<string, unknown>;
  idempotencyKey: string;
}

export class NotificationService {
  // ========================================================
  // 1. In-App Notifications
  // ========================================================

  static async createInAppNotification(data: {
    userId: string;
    title: string;
    message: string;
    category?: NotificationCategory;
    priority?: NotificationPriority;
    deepLink?: string;
    metadata?: Record<string, unknown>;
  }): Promise<InAppNotification> {
    const doc = await NotificationModel.create({
      userId: data.userId,
      title: data.title,
      message: data.message,
      category: data.category || 'transactional',
      priority: data.priority || 'normal',
      deepLink: data.deepLink,
      metadata: data.metadata,
      isRead: false,
    });

    return {
      id: doc._id.toString(),
      userId: doc.userId,
      title: doc.title,
      message: doc.message,
      category: doc.category,
      priority: doc.priority,
      deepLink: doc.deepLink,
      metadata: doc.metadata,
      isRead: doc.isRead,
      createdAt: doc.createdAt?.toISOString() || new Date().toISOString(),
    };
  }

  static async getUserNotifications(userId: string, filter?: { unreadOnly?: boolean; limit?: number }) {
    const query: Record<string, unknown> = { userId };
    if (filter?.unreadOnly) {
      query.isRead = false;
    }

    const docs = await NotificationModel.find(query)
      .sort({ createdAt: -1 })
      .limit(filter?.limit || 30)
      .lean();

    const unreadCount = await NotificationModel.countDocuments({ userId, isRead: false });

    return {
      notifications: docs.map((d: any) => ({
        id: d._id.toString(),
        userId: d.userId,
        title: d.title,
        message: d.message,
        category: d.category,
        priority: d.priority,
        deepLink: d.deepLink,
        isRead: d.isRead,
        readAt: d.readAt,
        createdAt: d.createdAt?.toISOString ? d.createdAt.toISOString() : d.createdAt,
      })),
      unreadCount,
    };
  }

  static async markAsRead(notificationId: string, userId: string) {
    return NotificationModel.findOneAndUpdate(
      { _id: notificationId, userId },
      { isRead: true, readAt: new Date().toISOString() },
      { new: true }
    );
  }

  static async markAllAsRead(userId: string) {
    return NotificationModel.updateMany(
      { userId, isRead: false },
      { isRead: true, readAt: new Date().toISOString() }
    );
  }

  // ========================================================
  // 2. Web Push Subscriptions
  // ========================================================

  static async savePushSubscription(
    userId: string,
    subscription: { endpoint: string; keys: { p256dh: string; auth: string }; userAgent?: string }
  ): Promise<PushSubscriptionRecord> {
    const doc = await PushSubscriptionModel.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      {
        userId,
        endpoint: subscription.endpoint,
        keys: subscription.keys,
        userAgent: subscription.userAgent,
        active: true,
      },
      { upsert: true, new: true }
    );

    return {
      id: doc._id.toString(),
      userId: doc.userId,
      endpoint: doc.endpoint,
      keys: doc.keys,
      userAgent: doc.userAgent,
      deviceType: doc.deviceType,
      active: doc.active,
      createdAt: doc.createdAt?.toISOString() || new Date().toISOString(),
      updatedAt: doc.updatedAt?.toISOString() || new Date().toISOString(),
    };
  }

  static async deactivatePushSubscription(endpoint: string) {
    return PushSubscriptionModel.findOneAndUpdate({ endpoint }, { active: false });
  }

  // ========================================================
  // 3. Customer Consent & Preferences
  // ========================================================

  static async getPreferences(userId: string): Promise<CustomerNotificationPreferences> {
    let prefs: any = await NotificationPreferenceModel.findOne({ userId }).lean();
    if (!prefs) {
      prefs = await NotificationPreferenceModel.create({
        userId,
        email: true,
        sms: true,
        whatsapp: true,
        push: true,
        inApp: true,
        categories: {
          orderUpdates: true,
          promotional: true,
          cartReminders: true,
          priceDrops: true,
          recommendations: true,
        },
        quietHours: {
          enabled: true,
          startHour: 22,
          endHour: 8,
          timezone: 'Asia/Kolkata',
        },
      });
    }

    return {
      userId: prefs.userId,
      email: Boolean(prefs.email),
      sms: Boolean(prefs.sms),
      whatsapp: Boolean(prefs.whatsapp),
      push: Boolean(prefs.push),
      inApp: Boolean(prefs.inApp),
      categories: prefs.categories || {
        orderUpdates: true,
        promotional: true,
        cartReminders: true,
        priceDrops: true,
        recommendations: true,
      },
      quietHours: prefs.quietHours || {
        enabled: true,
        startHour: 22,
        endHour: 8,
        timezone: 'Asia/Kolkata',
      },
      updatedAt: prefs.updatedAt?.toISOString ? prefs.updatedAt.toISOString() : new Date().toISOString(),
    };
  }

  static async updatePreferences(
    userId: string,
    updates: Partial<CustomerNotificationPreferences>
  ): Promise<CustomerNotificationPreferences> {
    const doc = await NotificationPreferenceModel.findOneAndUpdate(
      { userId },
      { $set: updates },
      { new: true, upsert: true }
    );

    return {
      userId: doc.userId,
      email: doc.email,
      sms: doc.sms,
      whatsapp: doc.whatsapp,
      push: doc.push,
      inApp: doc.inApp,
      categories: doc.categories,
      quietHours: doc.quietHours,
      updatedAt: doc.updatedAt?.toISOString() || new Date().toISOString(),
    };
  }

  // ========================================================
  // 4. Unified Omnichannel Dispatcher
  // ========================================================

  static async dispatch(payload: DispatchNotificationPayload): Promise<DispatchResult[]> {
    const results: DispatchResult[] = [];
    const isTransactional = payload.category === 'transactional' || payload.category === 'order_update';

    // 1. Fetch preferences for consent check
    const prefs = await this.getPreferences(payload.userId);

    // 2. Check Quiet Hours (Applies only to non-transactional promotional messages)
    if (!isTransactional && prefs.quietHours?.enabled) {
      const currentHour = new Date().getHours();
      const inQuietHours =
        prefs.quietHours.startHour > prefs.quietHours.endHour
          ? currentHour >= prefs.quietHours.startHour || currentHour < prefs.quietHours.endHour
          : currentHour >= prefs.quietHours.startHour && currentHour < prefs.quietHours.endHour;

      if (inQuietHours) {
        return payload.channels.map((ch) => ({
          channel: ch,
          status: 'suppressed',
          reason: `Message suppressed during Indian Quiet Hours (${prefs.quietHours.startHour}:00 - 0${prefs.quietHours.endHour}:00 IST)`,
          idempotencyKey: `quiet_${payload.userId}_${Date.now()}_${ch}`,
        }));
      }
    }

    // 3. Check Frequency Capping (Max 2 promotional messages per user per 24 hours)
    if (!isTransactional) {
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const promoDeliveriesToday = await CampaignDeliveryModel.countDocuments({
        userId: payload.userId,
        category: 'promotional',
        status: { $in: ['sent', 'delivered'] },
        createdAt: { $gte: oneDayAgo },
      });

      if (promoDeliveriesToday >= 2) {
        return payload.channels.map((ch) => ({
          channel: ch,
          status: 'suppressed',
          reason: 'Daily promotional frequency cap (2/day) reached for customer',
          idempotencyKey: `cap_${payload.userId}_${Date.now()}_${ch}`,
        }));
      }
    }

    // 4. Render message variables
    const renderedTitle = payload.templateVariables
      ? TemplateRendererService.render(payload.title, payload.templateVariables)
      : payload.title;
    const renderedBody = payload.templateVariables
      ? TemplateRendererService.render(payload.body, payload.templateVariables)
      : payload.body;

    // 5. Dispatch across requested channels
    for (const channel of payload.channels) {
      const idempotencyKey = `disp_${payload.userId}_${payload.campaignId || 'direct'}_${channel}_${Date.now()}`;

      // Check channel-level consent
      if (!isTransactional) {
        if (channel === 'email' && (!prefs.email || !prefs.categories.promotional)) {
          results.push({ channel, status: 'suppressed', reason: 'Email promotional consent withdrawn', idempotencyKey });
          continue;
        }
        if (channel === 'sms' && (!prefs.sms || !prefs.categories.promotional)) {
          results.push({ channel, status: 'suppressed', reason: 'SMS promotional consent withdrawn', idempotencyKey });
          continue;
        }
        if (channel === 'whatsapp' && (!prefs.whatsapp || !prefs.categories.promotional)) {
          results.push({ channel, status: 'suppressed', reason: 'WhatsApp promotional consent withdrawn', idempotencyKey });
          continue;
        }
        if (channel === 'push' && (!prefs.push || !prefs.categories.promotional)) {
          results.push({ channel, status: 'suppressed', reason: 'Web Push promotional consent withdrawn', idempotencyKey });
          continue;
        }
      }

      // Execute channel adapter
      let dispatchOutcome: DispatchResult;
      try {
        switch (channel) {
          case 'in_app':
            await this.createInAppNotification({
              userId: payload.userId,
              title: renderedTitle,
              message: renderedBody,
              category: payload.category,
              priority: payload.priority,
              deepLink: payload.deepLink,
            });
            dispatchOutcome = { channel, status: 'delivered', idempotencyKey };
            break;

          case 'push':
            dispatchOutcome = await this.dispatchWebPush(payload.userId, renderedTitle, renderedBody, payload.deepLink, idempotencyKey);
            break;

          case 'email':
            dispatchOutcome = await this.dispatchEmail(
              payload.userId,
              payload.recipientContact || 'customer@demo.com',
              renderedTitle,
              renderedBody,
              idempotencyKey
            );
            break;

          case 'sms':
            dispatchOutcome = await this.dispatchSms(
              payload.userId,
              payload.recipientContact || '+919900000000',
              renderedBody,
              idempotencyKey
            );
            break;

          case 'whatsapp':
            dispatchOutcome = await this.dispatchWhatsApp(
              payload.userId,
              payload.recipientContact || '+919900000000',
              renderedBody,
              payload.deepLink,
              idempotencyKey
            );
            break;

          default:
            dispatchOutcome = { channel, status: 'failed', reason: 'Unsupported channel', idempotencyKey };
        }
      } catch (err: any) {
        dispatchOutcome = { channel, status: 'failed', reason: err.message || 'Provider execution failed', idempotencyKey };
      }

      // Record delivery log
      await CampaignDeliveryModel.create({
        campaignId: payload.campaignId,
        workflowId: payload.workflowId,
        userId: payload.userId,
        recipientContact: payload.recipientContact || 'customer@demo.com',
        channel,
        category: payload.category,
        status: dispatchOutcome.status,
        idempotencyKey,
        providerResponse: dispatchOutcome.providerResponse,
        failureReason: dispatchOutcome.reason,
        sentAt: dispatchOutcome.status !== 'suppressed' ? new Date().toISOString() : undefined,
        deliveredAt: dispatchOutcome.status === 'delivered' ? new Date().toISOString() : undefined,
      });

      results.push(dispatchOutcome);
    }

    return results;
  }

  // ========================================================
  // 5. Channel Provider Adapters (With Demo Sandbox Support)
  // ========================================================

  private static async dispatchWebPush(
    userId: string,
    title: string,
    body: string,
    deepLink?: string,
    idempotencyKey?: string
  ): Promise<DispatchResult> {
    const subscriptions = await PushSubscriptionModel.find({ userId, active: true }).lean();
    if (!subscriptions.length) {
      return {
        channel: 'push',
        status: 'suppressed',
        reason: 'No active Web Push browser subscription found for user',
        idempotencyKey: idempotencyKey || 'push_err',
      };
    }

    // In demo / development environment, simulate delivery with explicit sandbox badge
    return {
      channel: 'push',
      status: 'delivered',
      idempotencyKey: idempotencyKey || 'push_sim',
      providerResponse: {
        provider: 'WebPush (VAPID)',
        mode: 'SIMULATED - SANDBOX',
        targetEndpoints: subscriptions.length,
        payloadPreview: { title, body, deepLink },
      },
    };
  }

  private static async dispatchEmail(
    userId: string,
    to: string,
    subject: string,
    body: string,
    idempotencyKey: string
  ): Promise<DispatchResult> {
    return {
      channel: 'email',
      status: 'delivered',
      idempotencyKey,
      providerResponse: {
        provider: 'Resend / SMTP Adapter',
        mode: 'SIMULATED - SANDBOX',
        recipient: to,
        subject,
        messagePreview: body.slice(0, 80) + '...',
      },
    };
  }

  private static async dispatchSms(
    userId: string,
    phone: string,
    text: string,
    idempotencyKey: string
  ): Promise<DispatchResult> {
    return {
      channel: 'sms',
      status: 'delivered',
      idempotencyKey,
      providerResponse: {
        provider: 'Indian DLT SMS Provider (NEXUSI)',
        mode: 'SIMULATED - SANDBOX',
        senderId: 'NEXUSI',
        dltTemplateId: '1007482910482',
        recipient: phone,
        textPreview: text.slice(0, 60) + '...',
      },
    };
  }

  private static async dispatchWhatsApp(
    userId: string,
    phone: string,
    body: string,
    deepLink?: string,
    idempotencyKey?: string
  ): Promise<DispatchResult> {
    return {
      channel: 'whatsapp',
      status: 'delivered',
      idempotencyKey: idempotencyKey || 'wa_sim',
      providerResponse: {
        provider: 'Meta WhatsApp Business Platform',
        mode: 'SIMULATED - SANDBOX',
        templateName: 'nexus_curated_reminder_v1',
        recipient: phone,
        payload: { body, deepLink },
      },
    };
  }
}
