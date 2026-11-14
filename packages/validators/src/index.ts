import { z } from 'zod';

// 1. Authentication Schemas
export const registerSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  firstName: z.string().min(1, 'First name is required').max(50).trim(),
  lastName: z.string().min(1, 'Last name is required').max(50).trim(),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number')
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export const verifyOtpSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
  otp: z.string().length(6, 'OTP must be 6 digits').regex(/^\d+$/, 'OTP must be numeric'),
});

export const adminLoginSchema = z.object({
  email: z.string().email().toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
  mfaCode: z.string().length(6).optional(),
});

// 2. Address & Delivery Validation
export const addressSchema = z.object({
  label: z.enum(['Home', 'Work', 'Other']).default('Home'),
  fullName: z.string().min(2, 'Full name is required').max(100).trim(),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Valid 10-digit mobile number required'),
  addressLine1: z.string().min(5, 'Address line 1 is required').max(200).trim(),
  addressLine2: z.string().max(200).optional(),
  city: z.string().min(2, 'City is required').max(100).trim(),
  state: z.string().min(2, 'State is required').max(100).trim(),
  country: z.string().default('India'),
  pinCode: z.string().regex(/^[1-9][0-9]{5}$/, 'Valid 6-digit Indian PIN code required'),
  isDefault: z.boolean().default(false),
});

// 3. Cart & Checkout Schemas
export const addToCartSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  variantId: z.string().min(1, 'Variant ID is required'),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').max(10, 'Maximum 10 units per order'),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0, 'Quantity cannot be negative').max(10),
});

export const applyCouponSchema = z.object({
  code: z.string().min(3).max(20).toUpperCase().trim(),
});

export const checkoutInitiateSchema = z.object({
  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional(),
  paymentMethod: z.enum(['razorpay', 'cod']),
  guestEmail: z.string().email().optional(),
});

export const paymentVerifySchema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

// 4. Product Management (Admin)
export const productVariantSchema = z.object({
  sku: z.string().min(3).max(50).toUpperCase().trim(),
  attributeCombination: z.record(z.string()),
  price: z.number().int().positive('Price must be greater than zero in paise'),
  compareAtPrice: z.number().int().positive().optional(),
  costPrice: z.number().int().positive().optional(),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  weight: z.number().positive().optional(),
  images: z.array(z.string().url()).optional(),
  isAvailable: z.boolean().default(true),
});

export const createProductSchema = z.object({
  title: z.string().min(3, 'Title is required').max(200).trim(),
  slug: z.string().min(3).max(200).optional(),
  shortDescription: z.string().max(500).optional(),
  description: z.string().min(10, 'Full description is required'),
  status: z.enum(['draft', 'active', 'archived']).default('draft'),
  categoryId: z.string().min(1, 'Category is required'),
  tags: z.array(z.string()).default([]),
  variants: z.array(productVariantSchema).min(1, 'At least one variant is required'),
  hsn: z.string().regex(/^\d{4,8}$/, 'Valid 4 to 8 digit HSN code').optional(),
  gstRate: z.union([z.literal(5), z.literal(12), z.literal(18), z.literal(28)]).default(12),
  brand: z.string().default('NEXUS'),
  isFeatured: z.boolean().default(false),
});
