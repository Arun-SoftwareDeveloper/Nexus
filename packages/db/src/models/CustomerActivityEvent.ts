import mongoose, { Schema, Document } from 'mongoose';

export type ActivityEventType =
  // Visitor events
  | 'page_view'
  | 'home_page_view'
  | 'category_view'
  | 'search'
  | 'filter_applied'
  | 'sort_applied'
  // Product events
  | 'view_item_list'
  | 'select_item'
  | 'view_item'
  | 'product_image_interaction'
  | 'product_variant_selected'
  | 'product_details_expanded'
  | 'add_to_wishlist'
  | 'remove_from_wishlist'
  | 'add_to_cart'
  | 'remove_from_cart'
  // Purchase events
  | 'view_cart'
  | 'begin_checkout'
  | 'add_shipping_info'
  | 'add_payment_info'
  | 'apply_coupon'
  | 'purchase'
  | 'cancel_order'
  | 'refund'
  // Engagement events
  | 'view_promotion'
  | 'select_promotion'
  | 'notification_received'
  | 'notification_clicked'
  | 'recommendation_viewed'
  | 'recommendation_clicked'
  | 'product_comparison'
  | 'review_submitted';

export interface ICustomerActivityEvent extends Document {
  tenantId?: string;
  eventId: string;
  eventType: ActivityEventType;
  userId?: mongoose.Types.ObjectId;
  sessionId: string;
  productId?: mongoose.Types.ObjectId;
  category?: string;
  pageUrl?: string;
  region?: string;
  deviceCategory: 'desktop' | 'mobile' | 'tablet';
  campaignAttribution?: {
    source?: string;
    medium?: string;
    campaign?: string;
  };
  consentStatus: boolean;
  metadata?: Record<string, any>;
  timestamp: Date;
  createdAt: Date;
}

const CustomerActivityEventSchema = new Schema<ICustomerActivityEvent>(
  {
    tenantId: { type: String, default: 'nexus', lowercase: true, trim: true, index: true },
    eventId: { type: String, required: true, unique: true, index: true },
    eventType: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    sessionId: { type: String, required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', index: true },
    category: { type: String, index: true },
    pageUrl: { type: String },
    region: { type: String, default: 'IN' },
    deviceCategory: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet'],
      default: 'desktop',
    },
    campaignAttribution: {
      source: { type: String },
      medium: { type: String },
      campaign: { type: String },
    },
    consentStatus: { type: Boolean, default: true },
    metadata: { type: Schema.Types.Mixed },
    timestamp: {
      type: Date,
      default: Date.now,
      index: { expires: '365d' }, // 1-year analytics retention
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// High-speed compound indexes for 360 profiling and funnel aggregation
CustomerActivityEventSchema.index({ userId: 1, timestamp: -1 });
CustomerActivityEventSchema.index({ sessionId: 1, timestamp: -1 });
CustomerActivityEventSchema.index({ eventType: 1, timestamp: -1 });
CustomerActivityEventSchema.index({ productId: 1, eventType: 1 });
CustomerActivityEventSchema.index({ userId: 1, eventType: 1, timestamp: -1 });

export const CustomerActivityEventModel =
  mongoose.models.CustomerActivityEvent ||
  mongoose.model<ICustomerActivityEvent>('CustomerActivityEvent', CustomerActivityEventSchema);
