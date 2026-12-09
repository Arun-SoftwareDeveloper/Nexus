export interface TourStep {
  step: number;
  id: string;
  title: string;
  targetElement: string;
  description: string;
  actionHint: string;
  placement: 'bottom' | 'top' | 'left' | 'right' | 'center';
  route: string;
  videoChapterId?: string;
}

export const STOREFRONT_10_STEPS: TourStep[] = [
  {
    step: 1,
    id: 'auth_access',
    title: '1. Register & Secure Login',
    targetElement: '[data-tour="auth-button"]',
    description: 'Sign up with verified email or login to access personalized recommendations, wishlists, and order tracking.',
    actionHint: 'Click Account in header to log in or create an account.',
    placement: 'bottom',
    route: '/auth/login',
  },
  {
    step: 2,
    id: 'homepage_nav',
    title: '2. Homepage Navigation & Banners',
    targetElement: '[data-tour="hero-banner"]',
    description: 'Explore active seasonal campaigns, Prime member deals, and curated trending collections.',
    actionHint: 'Scroll through hero showcases to spot flash discounts.',
    placement: 'bottom',
    route: '/',
  },
  {
    step: 3,
    id: 'category_browse',
    title: '3. Browse Product Categories',
    targetElement: '[data-tour="category-nav"]',
    description: 'Shop 7 premier departments: Fashion, Electronics, Home & Kitchen, Beauty, Sports, Books, and Daily Essentials.',
    actionHint: 'Click any department pill to filter the 20,000+ catalog.',
    placement: 'bottom',
    route: '/products',
  },
  {
    step: 4,
    id: 'search_filter',
    title: '4. Search & Amazon-Style Filters',
    targetElement: '[data-tour="search-input"]',
    description: 'Filter instantly by price range, brand checkbox, minimum 4+ star ratings, color, and size combinations.',
    actionHint: 'Type keywords or refine with sidebar facets.',
    placement: 'bottom',
    route: '/products',
  },
  {
    step: 5,
    id: 'product_details',
    title: '5. View Product & AI Fit Studio',
    targetElement: '[data-tour="product-card"]',
    description: 'Review high-resolution imagery, GST breakdown, customer reviews, and open AI Virtual Fit Studio to try clothes on yourself.',
    actionHint: 'Click on any product card to open details.',
    placement: 'top',
    route: '/products',
  },
  {
    step: 6,
    id: 'add_to_cart',
    title: '6. Size Selection & Add to Bag',
    targetElement: '[data-tour="add-to-bag"]',
    description: 'Select your tailored size (S, M, L, XL or custom) and add to bag with real-time stock reservation.',
    actionHint: 'Click Add to Bag to reserve inventory.',
    placement: 'top',
    route: '/cart',
  },
  {
    step: 7,
    id: 'manage_cart',
    title: '7. Shopping Bag & Coupon Engine',
    targetElement: '[data-tour="cart-summary"]',
    description: 'Review items, modify quantities, apply coupon codes (e.g. SAVE10), and view Free Delivery progress.',
    actionHint: 'Review cart totals and tax invoices.',
    placement: 'left',
    route: '/cart',
  },
  {
    step: 8,
    id: 'checkout_payment',
    title: '8. Checkout & Razorpay Payments',
    targetElement: '[data-tour="checkout-btn"]',
    description: 'Select saved delivery address or add new pin code. Complete payments securely with UPI, Cards, or Cash on Delivery.',
    actionHint: 'Proceed to Checkout to finalize purchase.',
    placement: 'top',
    route: '/checkout',
  },
  {
    step: 9,
    id: 'track_orders',
    title: '9. Live Order & Courier Tracking',
    targetElement: '[data-tour="orders-nav"]',
    description: 'Monitor real-time shipment dispatch, BlueDart/Delhivery tracking IDs, estimated delivery dates, and return requests.',
    actionHint: 'Click Returns & Orders in top header.',
    placement: 'bottom',
    route: '/account/orders',
  },
  {
    step: 10,
    id: 'customer_profile',
    title: '10. Customer Profile & Preferences',
    targetElement: '[data-tour="profile-nav"]',
    description: 'Manage communication preferences (Email, WhatsApp, SMS), saved addresses, and Prime membership tier.',
    actionHint: 'Visit Account settings anytime.',
    placement: 'bottom',
    route: '/account',
  },
];

export interface HelpArticle {
  category: string;
  question: string;
  answer: string;
  tags: string[];
  relatedVideoUrl?: string;
}

export const HELP_ARTICLES: HelpArticle[] = [
  {
    category: 'Ordering & Checkout',
    question: 'How do I place an order on Nexus?',
    answer: 'Browse products via categories or search, select your size, and click Add to Bag. Open your bag, click Proceed to Checkout, enter your delivery address, and complete payment with UPI, cards, or Cash on Delivery.',
    tags: ['order', 'checkout', 'buy', 'payment'],
    relatedVideoUrl: '/videos/customer-walkthrough.webm',
  },
  {
    category: 'Virtual Try-On',
    question: 'How does AI Virtual Try-On work?',
    answer: 'Open any wearable apparel product (T-shirt, blazer, shirt) and click "Virtual Try-On". Upload a front-facing photo. Our open-source FLUX neural engine drapes the selected clothing onto your torso across 3 to 5 distinct poses while preserving your natural facial identity, neck, and hair without square box cutouts.',
    tags: ['try-on', 'ai', 'fit studio', 'size', 'poses'],
    relatedVideoUrl: '/videos/customer-walkthrough.webm',
  },
  {
    category: 'Shipping & Delivery',
    question: 'How do I track my shipment?',
    answer: 'Navigate to Account → Orders and select your order number. You will see real-time BlueDart, Delhivery, or DTDC transit milestones, expected delivery date, and courier tracking link.',
    tags: ['tracking', 'shipping', 'courier', 'delivery'],
    relatedVideoUrl: '/videos/customer-walkthrough.webm',
  },
  {
    category: 'Returns & Refunds',
    question: 'What is the return policy?',
    answer: 'Eligible clothing and footwear can be returned within 7 days of delivery. Open your order details, click Request Return, choose your pickup address, and refunds are credited to your original payment method within 24–48 hours post pickup.',
    tags: ['return', 'refund', 'exchange'],
  },
  {
    category: 'Account & Security',
    question: 'How do I manage my communication preferences?',
    answer: 'Go to Profile → Notification Preferences. You can toggle Email, WhatsApp, and SMS notifications individually or opt-out of marketing communications anytime.',
    tags: ['profile', 'notifications', 'whatsapp', 'email', 'privacy'],
  },
];
