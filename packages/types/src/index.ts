// ========================================================
// @nexus/types — Shared Domain Types and Enums
// ========================================================

// 1. Roles & Permissions
export type CustomerRole = 'customer' | 'guest_customer';

export type AdminRole =
  | 'superadmin'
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
  | 'users:read' | 'users:write';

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

