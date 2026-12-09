import {
  connectToDatabase,
  OnboardingTutorialModel,
  CustomerTourProgressModel,
  IOnboardingTutorial,
  ICustomerTourProgress,
  OnboardingAudience,
  OnboardingModule,
} from '@nexus/db';
import mongoose from 'mongoose';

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
    actionHint: 'Click any department to explore subcategories.',
    placement: 'bottom',
    route: '/categories',
  },
  {
    step: 4,
    id: 'search_filters',
    title: '4. Amazon-Style Search & Filters',
    targetElement: '[data-tour="search-bar"]',
    description: 'Filter across 20,000+ items using brand checkboxes, INR price sliders, customer ratings, and instant text search.',
    actionHint: 'Use the left-side sticky filter sidebar on desktop or drawer on mobile.',
    placement: 'bottom',
    route: '/products',
  },
  {
    step: 5,
    id: 'product_details',
    title: '5. Detailed Product Specifications',
    targetElement: '[data-tour="product-grid"]',
    description: 'Review high-resolution imagery, MRP savings, verified customer reviews, HSN tax breakdowns, and stock availability.',
    actionHint: 'Click on any product card to view comprehensive specifications.',
    placement: 'top',
    route: '/products',
  },
  {
    step: 6,
    id: 'cart_addition',
    title: '6. Add to Bag & Size Selection',
    targetElement: '[data-tour="add-to-cart"]',
    description: 'Select your preferred size (S, M, L, XL, 40, 42) and add items directly to your shopping bag with one click.',
    actionHint: 'Choose your size before clicking Add to Bag.',
    placement: 'top',
    route: '/products',
  },
  {
    step: 7,
    id: 'cart_management',
    title: '7. Shopping Bag Management',
    targetElement: '[data-tour="cart-icon"]',
    description: 'Review items, update quantities, apply discount coupon codes, and see free shipping eligibility thresholds.',
    actionHint: 'Access your bag anytime via the top right bag icon.',
    placement: 'bottom',
    route: '/cart',
  },
  {
    step: 8,
    id: 'checkout_payment',
    title: '8. Checkout & Secure Payment',
    targetElement: '[data-tour="checkout-btn"]',
    description: 'Complete checkout using UPI, NetBanking, Credit/Debit Cards, or Cash on Delivery with full encryption.',
    actionHint: 'Confirm your delivery address and choose your payment method.',
    placement: 'top',
    route: '/checkout',
  },
  {
    step: 9,
    id: 'order_tracking',
    title: '9. Live Order & Courier Tracking',
    targetElement: '[data-tour="orders-link"]',
    description: 'Monitor dispatch milestones with real-time BlueDart, Delhivery, or DTDC live tracking and status updates.',
    actionHint: 'Check order status under Account → Orders.',
    placement: 'bottom',
    route: '/account/orders',
  },
  {
    step: 10,
    id: 'profile_management',
    title: '10. Customer Profile & Preferences',
    targetElement: '[data-tour="profile-link"]',
    description: 'Manage saved addresses, communication channels (Email/WhatsApp), currency, and language settings.',
    actionHint: 'Update your personal preferences anytime in Profile.',
    placement: 'bottom',
    route: '/account',
  },
];

export class OnboardingService {
  /**
   * Retrieves active tutorials filtered by audience and module
   */
  static async getTutorials(filters?: {
    audience?: OnboardingAudience;
    module?: OnboardingModule;
    isActiveOnly?: boolean;
  }): Promise<IOnboardingTutorial[]> {
    await connectToDatabase();
    const query: Record<string, any> = {};

    if (filters?.isActiveOnly !== false) {
      query.isActive = true;
    }

    if (filters?.audience && filters.audience !== 'ALL') {
      query.$or = [{ audience: filters.audience }, { audience: 'ALL' }];
    }

    if (filters?.module) {
      query.module = filters.module;
    }

    const count = await OnboardingTutorialModel.countDocuments();
    if (count === 0) {
      await this.seedInitialTutorials();
    }

    return OnboardingTutorialModel.find(query).sort({ createdAt: -1 });
  }

  /**
   * Create new tutorial video (Admin only)
   */
  static async createTutorial(data: Partial<IOnboardingTutorial>): Promise<IOnboardingTutorial> {
    await connectToDatabase();
    const slug = data.slug || data.title?.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-') || `tut-${Date.now()}`;
    return OnboardingTutorialModel.create({
      ...data,
      slug,
      isActive: data.isActive !== undefined ? data.isActive : true,
    });
  }

  /**
   * Update existing tutorial video (Admin only)
   */
  static async updateTutorial(id: string, updates: Partial<IOnboardingTutorial>): Promise<IOnboardingTutorial | null> {
    await connectToDatabase();
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return OnboardingTutorialModel.findByIdAndUpdate(id, { $set: updates }, { new: true });
  }

  /**
   * Delete tutorial video (Admin only)
   */
  static async deleteTutorial(id: string): Promise<boolean> {
    await connectToDatabase();
    if (!mongoose.Types.ObjectId.isValid(id)) return false;
    const res = await OnboardingTutorialModel.findByIdAndDelete(id);
    return Boolean(res);
  }

  /**
   * Record video view
   */
  static async recordVideoView(id: string, isCompleted = false): Promise<void> {
    await connectToDatabase();
    if (!mongoose.Types.ObjectId.isValid(id)) return;
    const inc: Record<string, number> = { viewCount: 1 };
    if (isCompleted) inc.completionCount = 1;
    await OnboardingTutorialModel.findByIdAndUpdate(id, { $inc: inc });
  }

  /**
   * Get or initialize customer tour progress
   */
  static async getTourProgress(sessionId: string, userId?: string, tourId = 'storefront_main_tour'): Promise<ICustomerTourProgress> {
    await connectToDatabase();
    let record = await CustomerTourProgressModel.findOne({ sessionId, tourId });

    if (!record && userId && mongoose.Types.ObjectId.isValid(userId)) {
      record = await CustomerTourProgressModel.findOne({ userId, tourId });
    }

    if (!record) {
      record = await CustomerTourProgressModel.create({
        sessionId,
        userId: userId && mongoose.Types.ObjectId.isValid(userId) ? new mongoose.Types.ObjectId(userId) : undefined,
        tourId,
        completedSteps: [],
        currentStep: 1,
        totalSteps: 10,
        isCompleted: false,
        isSkipped: false,
        lastActiveAt: new Date(),
      });
    }

    return record;
  }

  /**
   * Update customer tour progress step
   */
  static async updateTourStep(
    sessionId: string,
    step: number,
    action: 'NEXT' | 'PREV' | 'SKIP' | 'COMPLETE' | 'RESET',
    feedback?: { rating: number; comment?: string }
  ): Promise<ICustomerTourProgress | null> {
    await connectToDatabase();
    const record = await this.getTourProgress(sessionId);
    if (!record) return null;

    if (action === 'SKIP') {
      record.isSkipped = true;
      record.lastActiveAt = new Date();
      await record.save();
      return record;
    }

    if (action === 'RESET') {
      record.isSkipped = false;
      record.isCompleted = false;
      record.currentStep = 1;
      record.completedSteps = [];
      record.lastActiveAt = new Date();
      await record.save();
      return record;
    }

    if (action === 'COMPLETE') {
      record.isCompleted = true;
      record.currentStep = 10;
      if (!record.completedSteps.includes(10)) {
        record.completedSteps.push(10);
      }
      record.completedAt = new Date();
      if (feedback) {
        record.feedbackRating = feedback.rating;
        record.feedbackComment = feedback.comment;
      }
      record.lastActiveAt = new Date();
      await record.save();
      return record;
    }

    if (action === 'NEXT') {
      if (!record.completedSteps.includes(step)) {
        record.completedSteps.push(step);
      }
      const nextStep = Math.min(10, step + 1);
      record.currentStep = nextStep;
      if (nextStep === 10 && record.completedSteps.length >= 9) {
        record.isCompleted = true;
        record.completedAt = new Date();
      }
    } else if (action === 'PREV') {
      record.currentStep = Math.max(1, step - 1);
    }

    record.lastActiveAt = new Date();
    await record.save();
    return record;
  }

  /**
   * Searchable customer Help Center & FAQ Articles
   */
  static getHelpArticles(): Array<{
    category: string;
    question: string;
    answer: string;
    tags: string[];
    relatedVideoUrl?: string;
  }> {
    return [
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
        answer: 'Open any wearable apparel product (T-shirt, blazer, shirt) and click "Virtual Try-On". Upload a front-facing photo. Our open-source FLUX neural engine drapes the selected clothing onto your torso while preserving your natural facial identity, neck, and hair without square box cutouts.',
        tags: ['try-on', 'ai', 'fit studio', 'size'],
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
  }

  /**
   * Seed Initial Authentic Tutorial Videos
   */
  static async seedInitialTutorials(): Promise<void> {
    await connectToDatabase();
    const tutorials = [
      {
        title: 'Customer Onboarding: Storefront Discovery & Shopping Guide',
        slug: 'customer-storefront-guide',
        description: 'Complete 10-step guide for customers: browsing 20,000+ products, Amazon-style filters, AI Virtual Try-On, bag management, checkout, and live courier tracking.',
        audience: 'CUSTOMER' as OnboardingAudience,
        module: 'STOREFRONT' as OnboardingModule,
        videoUrl: '/videos/customer-walkthrough.webm',
        durationSeconds: 165,
        thumbnailUrl: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=800&q=80',
        chapters: [
          { title: 'Welcome & Homepage Discovery', timestampSeconds: 0, description: 'Navigating departments & trending collections.' },
          { title: 'Faceted Filtering & Search', timestampSeconds: 35, description: 'Brand checkboxes and INR price sliders.' },
          { title: 'AI Virtual Try-On Studio', timestampSeconds: 70, description: 'Photo upload and neural fit drape.' },
          { title: 'Checkout & Courier Tracking', timestampSeconds: 120, description: 'Completing payment and order tracking.' },
        ],
        stepGuide: STOREFRONT_10_STEPS.map((s) => s.title),
        isActive: true,
        tags: ['customer', 'storefront', 'tryon', 'checkout'],
      },
      {
        title: 'Admin Operations: Seller Central & Multi-Tenant Hub',
        slug: 'admin-operations-guide',
        description: 'Comprehensive operational walkthrough for platform owners: brand onboarding, tenant isolation, RBAC governance, and marketplace approvals.',
        audience: 'CLIENT_ADMIN' as OnboardingAudience,
        module: 'ADMIN_CONSOLE' as OnboardingModule,
        videoUrl: '/videos/admin-walkthrough.webm',
        durationSeconds: 210,
        thumbnailUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
        chapters: [
          { title: 'Admin Command Center Overview', timestampSeconds: 0, description: 'Executive metrics and operations desk.' },
          { title: 'Multi-Tenant Brand Onboarding', timestampSeconds: 45, description: 'Registering brands and provisioning workspaces.' },
          { title: 'Catalogue & Approval Governance', timestampSeconds: 105, description: 'Maker-checker approval desk for products.' },
          { title: 'Campaign Automation & Analytics', timestampSeconds: 160, description: 'Dynamic customer segmentation and performance.' },
        ],
        stepGuide: [
          'Platform Overview',
          'Multi-Tenant Onboarding',
          'Catalogue Governance',
          'Campaign Automation',
        ],
        isActive: true,
        tags: ['admin', 'seller-central', 'tenants', 'approvals'],
      },
    ];

    for (const tut of tutorials) {
      await OnboardingTutorialModel.findOneAndUpdate({ slug: tut.slug }, { $set: tut }, { upsert: true });
    }
  }
}
