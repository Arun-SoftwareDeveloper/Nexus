// ========================================================
// @nexus/types — Shared Domain Types and Enums
// ========================================================

// 1. Roles & Permissions
export type CustomerRole = 'customer' | 'guest_customer';
export type AccountStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED' | 'DISABLED';

export type AdminRole =
  | 'superadmin'
  | 'admin'
  | 'operations_admin'
  | 'logistics_manager'
  | 'regional_manager'
  | 'store_admin'
  | 'product_manager'
  | 'inventory_manager'
  | 'order_manager'
  | 'customer_support'
  | 'marketing_manager'
  | 'finance_manager'
  | 'analyst';

export type Permission =
  | 'products:read' | 'products:write' | 'products:delete'
  | 'inventory:read' | 'inventory:write'
  | 'orders:read' | 'orders:write' | 'orders:refund'
  | 'customers:read' | 'customers:write'
  | 'finance:read' | 'finance:export'
  | 'promotions:read' | 'promotions:write'
  | 'settings:read' | 'settings:write'
  | 'audit:read'
  | 'users:read' | 'users:write'
  | 'couriers:read' | 'couriers:write' | 'couriers:switch'
  | 'approvals:read' | 'approvals:manage';

// 2. User & Address
export interface Address {
  id?: string;
  label?: string; // 'Home', 'Work'
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  country: string; // Default 'India'
  pinCode: string;
  isDefault: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  phone?: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: CustomerRole;
  isEmailVerified: boolean;
  accountStatus?: AccountStatus;
  addresses: Address[];
  wishlist: string[]; // Product IDs
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: AdminRole;
  permissions: Permission[];
  isActive: boolean;
  isMfaEnabled: boolean;
  createdAt: string;
}

// 3. Catalog & Products
export type ProductStatus = 'draft' | 'active' | 'archived';

export interface ProductImage {
  id: string;
  url: string;
  altText?: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: string;
  sku: string;
  attributeCombination: Record<string, string>; // e.g. { "Size": "40", "Color": "Navy" }
  price: number; // in paise (e.g. 849900 = ₹8,499.00)
  compareAtPrice?: number; // in paise
  costPrice?: number; // in paise
  stock: number;
  reservedStock: number;
  weight?: number; // in grams
  images?: string[];
  isAvailable: boolean;
  barcode?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string | null;
  ancestors: Array<{ id: string; name: string; slug: string }>;
  image?: string;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  shortDescription?: string;
  description: string;
  status: ProductStatus;
  categoryId: string;
  tags: string[];
  images: ProductImage[];
  variants: ProductVariant[];
  attributes: Array<{ name: string; values: string[] }>;
  seoTitle?: string;
  seoDescription?: string;
  isFeatured: boolean;
  isAvailable: boolean;
  averageRating: number;
  reviewCount: number;
  totalSold: number;
  weight?: number;
  hsn?: string;
  gstRate: 5 | 12 | 18 | 28;
  brand: string;
  createdAt: string;
  updatedAt: string;
}

// 4. Cart & Checkout
export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  sku: string;
  title: string;
  image: string;
  attributeCombination: Record<string, string>;
  quantity: number;
  price: number; // in paise
  compareAtPrice?: number;
  subtotal: number;
}

export interface AppliedCoupon {
  code: string;
  discountType: 'percentage' | 'flat' | 'free_shipping';
  discountAmount: number; // in paise
}

export interface Cart {
  id: string;
  userId?: string;
  sessionId?: string;
  items: CartItem[];
  appliedCoupon?: AppliedCoupon;
  subtotal: number; // in paise
  discountAmount: number; // in paise
  shippingEstimate: number; // in paise
  taxAmount: number; // in paise
  total: number; // in paise
  freeShippingThresholdRemaining?: number; // in paise
}

// 5. Orders & Payments
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'return_approved'
  | 'returned'
  | 'refund_initiated'
  | 'refunded';

export type PaymentMethod = 'razorpay' | 'cod';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';

export interface OrderItem {
  productId: string;
  variantId: string;
  sku: string;
  title: string;
  image: string;
  attributeCombination: Record<string, string>;
  quantity: number;
  unitPrice: number; // in paise
  totalPrice: number; // in paise
  gstRate: number;
  gstAmount: number; // in paise
  hsnCode?: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g., NX-2026-00001
  userId?: string;
  guestEmail?: string;
  status: OrderStatus;
  items: OrderItem[];
  shippingAddress: Address;
  billingAddress: Address;
  couponApplied?: AppliedCoupon;
  subtotal: number;
  discountAmount: number;
  shippingCharge: number;
  taxTotal: number;
  grandTotal: number; // in paise
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  shiprocketOrderId?: string;
  shiprocketShipmentId?: string;
  awbCode?: string;
  courierName?: string;
  trackingUrl?: string;
  estimatedDelivery?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  returnWindowExpiry?: string;
  invoiceUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// 6. Standard API Envelopes
export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    hasMore?: boolean;
    timestamp?: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// 7. Reviews, Ratings & Q&A
export interface ProductReview {
  id: string;
  productId: string;
  userId?: string;
  authorName: string;
  rating: number; // 1 to 5
  title: string;
  content: string;
  mediaUrls?: string[]; // photos/videos
  isVerifiedPurchase: boolean;
  helpfulVotes: number;
  createdAt: string;
}

export interface QuestionAnswer {
  id: string;
  productId: string;
  question: string;
  askedBy: string;
  answer?: string;
  answeredBy?: string;
  answeredAt?: string;
  createdAt: string;
}

// 8. Loyalty, Rewards & Membership Tiers
export type MembershipTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface LoyaltyAccount {
  id: string;
  userId: string;
  pointsBalance: number;
  tier: MembershipTier;
  referralCode: string;
  referredCount: number;
  history: Array<{
    points: number;
    reason: string;
    type: 'earn' | 'redeem';
    timestamp: string;
  }>;
}

// 9. Subscriptions & Bundles
export type SubscriptionFrequency = 'weekly' | 'biweekly' | 'monthly' | 'quarterly';

export interface Subscription {
  id: string;
  userId: string;
  productId: string;
  variantId: string;
  quantity: number;
  frequency: SubscriptionFrequency;
  status: 'active' | 'paused' | 'cancelled';
  nextBillingDate: string;
  discountPercentage: number;
}

export interface ProductBundle {
  id: string;
  title: string;
  slug: string;
  description: string;
  productIds: string[];
  discountPercentage: number;
  bannerImage: string;
  isActive: boolean;
}

// 10. AI Copilot, Outfit Builder & Size Recommendation
export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  suggestedProducts?: Array<{
    id: string;
    title: string;
    price: number;
    image: string;
    slug: string;
  }>;
  timestamp: string;
}

export interface AiOutfitRecommendation {
  occasion: string;
  description: string;
  items: Array<{
    category: 'top' | 'bottom' | 'outerwear' | 'footwear' | 'accessory';
    productId: string;
    title: string;
    price: number;
    image: string;
    slug: string;
  }>;
  totalPrice: number;
}

export interface AiSizeRecommendation {
  recommendedSize: string;
  confidence: number;
  fitType: 'slim' | 'regular' | 'relaxed';
  userMeasurements: {
    chest?: number;
    waist?: number;
    hips?: number;
    heightCm?: number;
    weightKg?: number;
  };
}

// 11. Multi-Currency & Localization
export type SupportedCurrency = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';
export type SupportedLanguage = 'en' | 'hi' | 'fr' | 'de' | 'ar';

export interface CurrencyRate {
  code: SupportedCurrency;
  symbol: string;
  rateAgainstINR: number;
}

// 12. Multi-Warehouse & Vendor Marketplace
export interface WarehouseLocation {
  id: string;
  code: string; // e.g. DEL-01, BOM-02, BLR-03
  name: string;
  city: string;
  state: string;
  pincode: string;
  isActive: boolean;
}

export interface VendorProfile {
  id: string;
  storeName: string;
  legalEntity: string;
  gstin: string;
  email: string;
  phone: string;
  commissionRate: number; // e.g. 15%
  rating: number;
  status: 'pending' | 'approved' | 'suspended';
}

// 13. Live Shopping & Feature Flags
export interface LiveShoppingEvent {
  id: string;
  title: string;
  hostName: string;
  streamUrl: string;
  status: 'upcoming' | 'live' | 'ended';
  scheduledAt: string;
  pinnedProductIds: string[];
}

export interface FeatureFlag {
  key: string;
  description: string;
  isEnabled: boolean;
}

// ========================================================
// 14. Phase 18: Customer Engagement & Marketing Automation
// ========================================================

export type NotificationChannel = 'push' | 'email' | 'sms' | 'whatsapp' | 'in_app';
export type NotificationCategory = 'transactional' | 'promotional' | 'cart_recovery' | 'order_update' | 'price_drop' | 're_engagement';
export type NotificationPriority = 'critical' | 'high' | 'normal' | 'low';

export interface InAppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  deepLink?: string;
  metadata?: Record<string, unknown>;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface PushSubscriptionKeys {
  p256dh: string;
  auth: string;
}

export interface PushSubscriptionRecord {
  id: string;
  userId: string;
  endpoint: string;
  keys: PushSubscriptionKeys;
  userAgent?: string;
  deviceType?: 'desktop' | 'mobile' | 'tablet';
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerNotificationPreferences {
  userId: string;
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  push: boolean;
  inApp: boolean;
  categories: {
    orderUpdates: boolean;
    promotional: boolean;
    cartReminders: boolean;
    priceDrops: boolean;
    recommendations: boolean;
  };
  quietHours: {
    enabled: boolean;
    startHour: number; // e.g. 22 (10 PM)
    endHour: number;   // e.g. 8 (8 AM)
    timezone: string;  // e.g. 'Asia/Kolkata'
  };
  updatedAt: string;
}

export type CampaignObjective = 'cart_recovery' | 'flash_sale' | 'vip_invitation' | 'seasonal_lookbook' | 're_engagement' | 'welcome_series';
export type CampaignType = 'manual' | 'scheduled' | 'triggered';
export type CampaignStatus = 'draft' | 'scheduled' | 'running' | 'paused' | 'completed' | 'cancelled';

export interface CampaignRecord {
  id: string;
  name: string;
  description?: string;
  objective: CampaignObjective;
  type: CampaignType;
  channels: NotificationChannel[];
  targetSegmentId?: string;
  targetAudienceEstimate: number;
  content: {
    subject?: string;
    pushTitle?: string;
    body: string;
    smsBody?: string;
    whatsappTemplate?: string;
    deepLink?: string;
    couponCode?: string;
    variables?: Record<string, string>;
  };
  scheduledAt?: string;
  status: CampaignStatus;
  stats: {
    totalTargeted: number;
    sentCount: number;
    deliveredCount: number;
    openedCount: number;
    clickedCount: number;
    convertedCount: number;
    failedCount: number;
    recoveredRevenuePaise: number;
  };
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignDeliveryRecord {
  id: string;
  campaignId?: string;
  workflowId?: string;
  userId: string;
  recipientContact: string;
  channel: NotificationChannel;
  category: NotificationCategory;
  status: 'queued' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'converted' | 'failed' | 'suppressed';
  idempotencyKey: string;
  providerResponse?: Record<string, unknown>;
  failureReason?: string;
  sentAt?: string;
  deliveredAt?: string;
  clickedAt?: string;
  convertedAt?: string;
}

// 15. Visual Marketing Automation Workflows
export type WorkflowNodeType = 'trigger' | 'delay' | 'condition' | 'channel_action' | 'exit';

export interface WorkflowNode {
  id: string;
  type: WorkflowNodeType;
  label: string;
  config: {
    triggerEvent?: string; // e.g. 'cart.abandoned', 'user.registered'
    delayDurationMinutes?: number; // e.g. 5, 30, 1440 (24h)
    conditionType?: 'has_purchased' | 'cart_value_gt' | 'is_vip' | 'clicked_previous';
    conditionValue?: unknown;
    channel?: NotificationChannel;
    templateId?: string;
    messageContent?: { title: string; body: string; deepLink?: string; couponCode?: string };
    exitOutcome?: 'converted' | 'expired' | 'unsubscribed';
  };
  position: { x: number; y: number };
}

export interface WorkflowEdge {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  conditionBranch?: 'true' | 'false' | 'always';
}

export interface AutomationWorkflowRecord {
  id: string;
  name: string;
  description?: string;
  triggerEvent: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  status: 'draft' | 'active' | 'paused' | 'archived';
  stats: {
    totalEnrolled: number;
    activeCount: number;
    completedCount: number;
    convertedCount: number;
    recoveredRevenuePaise: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowExecutionRecord {
  id: string;
  workflowId: string;
  userId: string;
  currentNodeId: string;
  state: 'running' | 'waiting' | 'completed' | 'terminated';
  context: Record<string, unknown>;
  history: Array<{ nodeId: string; executedAt: string; status: string; details?: string }>;
  nextRunDueAt?: string;
  createdAt: string;
  updatedAt: string;
}

// 16. Customer Segmentation
export interface SegmentFilterRule {
  field: 'totalSpend' | 'ordersCount' | 'lastOrderDays' | 'categoryInterest' | 'cartAbandoned' | 'membershipTier' | 'location';
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'in';
  value: unknown;
}

export interface CustomerSegmentRecord {
  id: string;
  name: string;
  description?: string;
  isDynamic: boolean;
  matchType: 'ALL' | 'ANY'; // AND vs OR
  rules: SegmentFilterRule[];
  memberCount: number;
  lastCalculatedAt: string;
}

// 17. Abandoned Cart State Machine
export interface AbandonedCartRecord {
  id: string;
  cartId: string;
  userId?: string;
  customerEmail?: string;
  customerPhone?: string;
  itemsCount: number;
  totalValuePaise: number;
  recoveryStage: number; // 0=None, 1=5m, 2=30m, 3=24h, 4=48h, 5=72h
  isRecovered: boolean;
  recoveredAt?: string;
  recoveredOrderId?: string;
  lastReminderSentAt?: string;
  abandonedAt: string;
  updatedAt: string;
}

// 18. Communication Provider Setup
export interface CommunicationProviderConfig {
  id: string;
  channel: NotificationChannel;
  providerName: string; // 'WebPush (VAPID)', 'Resend / Amazon SES', 'Twilio / DLT SMS', 'Meta WhatsApp Business'
  isSandboxed: boolean; // Demo safe simulated adapter
  isConnected: boolean;
  credentialsMasked: Record<string, string>; // e.g. { apiKey: 're_********' }
  senderIdentity: string; // e.g. 'orders@nexus-store.com', 'NEXUSI', '+919900000000'
  lastTestedAt?: string;
  testStatus?: 'success' | 'failed' | 'pending';
}

// 19. Phase 19: Transactions, Refunds, and Returns
export interface TransactionRecord {
  id: string;
  transactionId: string;
  orderId: string;
  orderNumber: string;
  amountPaise: number;
  currency: string;
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'cod' | 'wallet';
  status: 'captured' | 'failed' | 'pending' | 'refunded';
  gateway: 'razorpay' | 'cod_manual';
  gatewayTransactionId?: string;
  gatewayResponse?: Record<string, unknown>;
  errorMessage?: string;
  createdAt: string;
}

export interface RefundRecord {
  id: string;
  refundNumber: string;
  orderId: string;
  orderNumber: string;
  amountPaise: number;
  reason: string;
  status: 'processed' | 'pending' | 'failed';
  gatewayRefundId?: string;
  processedBy?: string;
  processedAt?: string;
  createdAt: string;
}

export interface ReturnRequestRecord {
  id: string;
  returnNumber: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  items: Array<{ sku: string; title: string; quantity: number; reason: string }>;
  status: 'requested' | 'approved' | 'picked_up' | 'inspected' | 'refunded' | 'rejected';
  pickupAwb?: string;
  refundAmountPaise: number;
  createdAt: string;
}

// 20. Phase 20: Enterprise Approval & Workflow Management
export type ApprovalRequestType =
  | 'product_deletion'
  | 'product_price_change'
  | 'large_discount'
  | 'bulk_product_update'
  | 'refund_approval'
  | 'order_cancellation_exception'
  | 'inventory_adjustment'
  | 'campaign_launch'
  | 'user_role_change'
  | 'admin_permission_change'
  | 'sensitive_account_action';

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface ApprovalRequestRecord {
  id: string;
  requestId: string;
  requestedBy: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  requestType: ApprovalRequestType;
  entityReference: {
    entityType: string;
    entityId: string;
    label: string;
  };
  currentValue?: any;
  proposedValue: any;
  reason: string;
  assignedApproverRole: string;
  assignedApproverId?: string;
  status: ApprovalStatus;
  approvalComments?: string;
  reviewedBy?: {
    id: string;
    email: string;
    name: string;
  };
  reviewedAt?: string;
  executionResult?: {
    success: boolean;
    executedAt?: string;
    details?: any;
    error?: string;
  };
  auditHistory: Array<{
    action: string;
    actorId: string;
    actorEmail: string;
    timestamp: string;
    note?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

// 21. Multi-Agent AI Platform & Enterprise Intelligence
export type EnterpriseAgentType =
  | 'bi'
  | 'inventory'
  | 'marketing'
  | 'customer'
  | 'product'
  | 'security'
  | 'operations'
  | 'auto';

export interface EnterpriseAgentAction {
  id: string;
  label: string;
  actionType: string;
  isSensitive: boolean;
  approvalRequired?: boolean;
  requiresMakerChecker?: boolean;
  suggestedPayload: Record<string, any>;
  description: string;
}

export interface EnterpriseAgentExecutionResult {
  agentType: EnterpriseAgentType;
  agentName: string;
  query: string;
  response: string;
  confidence: number;
  toolsUsed: string[];
  executionTimeMs: number;
  groundedData?: Record<string, any>;
  suggestedActions: EnterpriseAgentAction[];
  timestamp: string;
}

export interface InventoryIntelligenceItem {
  id: string;
  productId: string;
  title: string;
  sku: string;
  currentStock: number;
  unitsSold30d: number;
  dailyVelocity: number;
  daysOfInventoryLeft: number;
  stockoutRisk: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'HEALTHY' | 'OVERSTOCKED';
  leadTimeDays: number;
  recommendedReorderQty: number;
  reorderPoint: number;
  deadStock: boolean;
  costPrice: number;
  sellingPrice: number;
}

export interface CustomerIntelligenceItem {
  id: string;
  name: string;
  email: string;
  ordersCount: number;
  totalSpent: number;
  avgOrderValue: number;
  lastOrderDate: string;
  daysSinceLastOrder: number;
  churnRisk: 'HIGH' | 'MEDIUM' | 'LOW';
  rfmSegment: 'CHAMPION' | 'LOYAL' | 'AT_RISK' | 'HIBERNATING' | 'NEW';
  predictedLtv: number;
}

export interface ProductPerformanceItem {
  id: string;
  title: string;
  sku: string;
  price: number;
  unitsSold: number;
  revenue: number;
  viewsEstimated: number;
  conversionRate: number;
  returnRate: number;
  returnCount: number;
  avgRating: number;
  reviewCount: number;
  performanceTier: 'STAR' | 'OPPORTUNITY' | 'PROBLEM_CHILD' | 'STAGNANT';
  issues: string[];
}

// 22. Phase 17: AI Virtual Try-On Studio
export type GarmentCategory =
  | 'tops'
  | 'shirts'
  | 't-shirts'
  | 'polo'
  | 'jackets'
  | 'hoodies'
  | 'sweaters'
  | 'dresses'
  | 'trousers'
  | 'jeans'
  | 'skirts';

export type TryOnGenerationStatus =
  | 'PENDING'
  | 'PREPARING'
  | 'ANALYZING_POSE'
  | 'PROCESSING_GARMENT'
  | 'APPLYING_GARMENT'
  | 'REFINING'
  | 'COMPLETED'
  | 'FAILED'
  | 'FALLBACK_PREVIEW';

export type TryOnProviderType =
  | 'hosted_api'
  | 'replicate_idm_vton'
  | 'cat_vton'
  | 'fashn_ai'
  | 'open_source_flux'
  | 'open_source_idm_vton'
  | 'fallback_visualizer';

export interface TryOnQuotaStatus {
  isPrime: boolean;
  usageCount: number;
  quotaLimit: number;
  remainingCredits: number;
  canGenerate: boolean;
  upgradeMessage?: string;
}

export interface TryOnPose {
  poseId: string;
  poseName: string;
  imageUrl: string;
  angle: string;
  description?: string;
}

export interface VirtualTryOnRecord {
  id: string;
  jobId: string;
  userId?: string;
  sessionId: string;
  productId: string;
  productTitle: string;
  productSku?: string;
  garmentCategory: string;
  selectedSize: string;
  selectedColor?: string;
  uploadedImageReference: string;
  garmentImageReference: string;
  generatedImageReference?: string;
  generatedPoses?: TryOnPose[];
  provider: TryOnProviderType;
  generationStatus: TryOnGenerationStatus;
  stageIndex?: number;
  stageMessage?: string;
  errorCode?: string;
  errorMessage?: string;
  isFallback: boolean;
  processingTimeMs?: number;
  consentGiven: boolean;
  addedToCart?: boolean;
  createdAt: string;
  expiresAt: string;
}

export interface VirtualTryOnAnalytics {
  totalRequests: number;
  completedCount: number;
  failedCount: number;
  fallbackCount: number;
  successRate: number;
  averageProcessingTimeMs: number;
  activeProvider: string;
  topTriedProducts: Array<{
    productId: string;
    title: string;
    count: number;
    image: string;
  }>;
  topCategories: Array<{
    category: string;
    count: number;
  }>;
  tryOnToCartConversionRate: number;
}

export interface VirtualTryOnConfig {
  enabled: boolean;
  primaryProvider: TryOnProviderType;
  secondaryProvider?: TryOnProviderType;
  allowFallbackToPreview: boolean;
  maxImageSizeBytes: number;
  retentionDays: number;
  supportedCategories: string[];
  requireExplicitConsent: boolean;
}

// ========================================================
// 15. Multilingual Localization & Voice AI Types
// ========================================================

export type SupportedLanguageCode =
  | 'en-IN'
  | 'ta-IN'
  | 'hi-IN'
  | 'te-IN'
  | 'ml-IN'
  | 'kn-IN'
  | 'bn-IN'
  | 'mr-IN'
  | 'en-US'
  | 'en-GB'
  | 'ar'
  | 'fr'
  | 'de'
  | 'es'
  | 'ja'
  | 'zh';

export type LanguageDirection = 'ltr' | 'rtl';

export interface LanguageRecord {
  code: SupportedLanguageCode | string;
  name: string;
  nativeName: string;
  direction: LanguageDirection;
  enabled: boolean;
  isDefault: boolean;
  supportedRegions: string[];
  speechLocale: string;
  voiceName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface RegionalSettingsRecord {
  regionCode: string; // 'IN', 'US', 'GB', 'AE', 'EU'
  name: string;
  defaultLanguage: string;
  supportedLanguages: string[];
  currency: string;
  currencySymbol: string;
  dateFormat: string;
  numberFormat: string;
  taxRateDefault: number;
  timeZone: string;
  isActive: boolean;
}

export type TranslationStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'needs_review';

export interface LocalizedContentRecord {
  id?: string;
  resourceType: 'product' | 'category' | 'ui' | 'notification' | 'email';
  resourceId: string;
  languageCode: string;
  translatedFields: Record<string, any>;
  translationStatus: TranslationStatus;
  provider: string;
  originalContentHash?: string;
  version: number;
  updatedAt: string;
  approvedBy?: string;
}

export interface UserLanguagePreferenceRecord {
  userId?: string;
  preferredLanguage: string;
  preferredRegion: string;
  preferredVoice?: string;
  speechLanguage?: string;
  playbackSpeed: number;
  voiceEnabled: boolean;
  updatedAt?: string;
}

export type VoiceOperation =
  | 'speech-to-text'
  | 'text-to-speech'
  | 'voice-assistant'
  | 'voice-translate';

export interface VoiceUsageLogRecord {
  id?: string;
  userId?: string;
  provider: string;
  language: string;
  operation: VoiceOperation;
  queryText?: string;
  responseText?: string;
  durationMs: number;
  status: 'success' | 'failed';
  estimatedCostUsd: number;
  createdAt: string;
}

export interface VoiceAssistantResponse {
  query: string;
  recognizedLanguage: string;
  translatedQuery?: string;
  replyText: string;
  spokenAudioText: string;
  intent: 'search' | 'cart' | 'order_track' | 'wishlist' | 'specs' | 'general';
  actionRequired?: 'confirm_cart' | 'confirm_order' | 'navigate';
  products?: Array<{
    id: string;
    title: string;
    slug: string;
    pricePaise: number;
    priceFormatted: string;
    image: string;
    inStock: boolean;
  }>;
  orderInfo?: {
    orderNumber: string;
    status: string;
    deliveryDate: string;
  };
}

// ========================================================
// 16. Courier Intelligence, Logistics & Approval Types
// ========================================================

export type CourierProviderCode = 'shiprocket' | 'delhivery' | 'bluedart' | 'dtdc' | 'xpressbees';

export type CourierServiceType = 'express' | 'surface' | 'air' | 'same_day';

export type ShipmentStatus =
  | 'manifested'
  | 'picked_up'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'failed_attempt'
  | 'rto_initiated'
  | 'rto_delivered'
  | 'lost'
  | 'damaged'
  | 'cancelled';

export interface CourierRecommendationExplanation {
  primaryCourierCode: string;
  primaryCourierName: string;
  totalScore: number;
  expectedCostPaise: number;
  expectedDeliveryDays: number;
  onTimeDeliveryRate: number;
  deliverySuccessRate: number;
  rtoRate: number;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW' | 'INSUFFICIENT_DATA';
  sampleSize: number;
  selectionReasons: string[];
  alternativeComparisons: Array<{
    courierCode: string;
    courierName: string;
    score: number;
    costPaise: number;
    differenceSummary: string;
  }>;
  riskWarnings: string[];
}

export interface CourierSwitchProposal {
  id?: string;
  requestId: string;
  scope: 'global' | 'region' | 'pincode';
  targetRegion?: string;
  targetPincode?: string;
  currentCourier: {
    code: string;
    name: string;
    score: number;
    costPaise: number;
    onTimeRate: number;
  };
  proposedCourier: {
    code: string;
    name: string;
    score: number;
    costPaise: number;
    onTimeRate: number;
  };
  triggerReason: string;
  financialImpact: string;
  riskAssessment: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ROLLED_BACK';
  requestedBy: {
    id: string;
    email: string;
    name: string;
  };
  approvalDecision?: {
    decidedBy: string;
    decidedAt: string;
    decisionNote: string;
  };
  createdAt: string;
}

export interface AdminAccountApprovalPayload {
  adminId: string;
  email: string;
  firstName: string;
  lastName: string;
  requestedRole: AdminRole;
  requestedPermissions: Permission[];
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  approvedBy?: string;
  approvedAt?: string;
}

// ========================================================
// Multi-Tenant Brand-Wise Commerce Types (Amazon Seller Central)
// ========================================================

export type TenantType = 'PLATFORM_OWNER' | 'BRAND_RETAILER' | 'SELLER' | 'ENTERPRISE';
export type TenantStatus = 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED' | 'REJECTED' | 'ARCHIVED';
export type TenantSubscriptionTier = 'FREE' | 'STARTER' | 'GROWTH' | 'ENTERPRISE' | 'UNLIMITED';

export type TenantRoleType =
  | 'PLATFORM_SUPER_ADMIN'
  | 'TENANT_OWNER'
  | 'TENANT_ADMIN'
  | 'PRODUCT_MANAGER'
  | 'INVENTORY_MANAGER'
  | 'ORDER_MANAGER'
  | 'MARKETING_MANAGER'
  | 'ANALYST'
  | 'PRODUCT_EDITOR'
  | 'VIEWER';

export type TenantPermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'approve'
  | 'export'
  | 'publish'
  | 'manage_users';

export type TenantModule =
  | 'dashboard'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'marketing'
  | 'reports'
  | 'team'
  | 'settings'
  | 'approvals'
  | 'warehouses'
  | 'campaigns'
  | 'tenants'
  | 'billing';

export interface TenantContext {
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
  isPlatformOwner: boolean;
  role: string;
  permissions: string[];
  allowedModules: string[];
}

export interface TenantBranding {
  logoUrl?: string;
  storeName: string;
  brandTagline?: string;
  brandColors: {
    primary: string;
    secondary: string;
    accent: string;
    sidebarBg: string;
    sidebarText: string;
  };
  faviconUrl?: string;
}

export interface TenantSummaryRecord {
  tenantId: string;
  name: string;
  slug: string;
  type: TenantType;
  status: TenantStatus;
  ownerEmail: string;
  ownerName: string;
  subscriptionTier: TenantSubscriptionTier;
  modules: string[];
  productCount: number;
  orderCount: number;
  totalRevenuePaise: number;
  createdAt: string;
}







