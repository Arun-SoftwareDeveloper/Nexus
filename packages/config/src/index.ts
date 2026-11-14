// ========================================================
// @nexus/config — Environment and System Constants
// ========================================================

export const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  brandName: process.env.APP_BRAND_NAME || 'NEXUS',
  currency: process.env.APP_DEFAULT_CURRENCY || 'INR',
  urls: {
    storefront: process.env.APP_STOREFRONT_URL || 'http://localhost:3000',
    admin: process.env.APP_ADMIN_URL || 'http://localhost:3001',
    allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000,http://localhost:3001').split(','),
  },
  db: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/nexus_ecommerce',
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  auth: {
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret-32-chars-long-minimum-fallback',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-32-chars-long-minimum-fallback',
    jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    cookieSecret: process.env.COOKIE_SECRET || 'dev-cookie-secret-32-chars-fallback',
  },
  commerce: {
    freeShippingThreshold: Number(process.env.FREE_SHIPPING_THRESHOLD) || 999, // in Rupees
    freeShippingThresholdPaise: (Number(process.env.FREE_SHIPPING_THRESHOLD) || 999) * 100,
    withinStateShippingFee: (Number(process.env.WITHIN_STATE_SHIPPING_FEE) || 49) * 100,
    otherStateShippingFee: (Number(process.env.OTHER_STATE_SHIPPING_FEE) || 99) * 100,
    codMaxLimitPaise: (Number(process.env.COD_MAX_LIMIT) || 5000) * 100,
    returnWindowDays: Number(process.env.RETURN_WINDOW_DAYS) || 7,
    homeState: 'Karnataka', // Default within-state reference
  },
  payments: {
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
    razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  },
  shiprocket: {
    apiUrl: process.env.SHIPROCKET_API_URL || 'https://apiv2.shiprocket.in/v1/external',
    email: process.env.SHIPROCKET_EMAIL || '',
    password: process.env.SHIPROCKET_PASSWORD || '',
  },
};
