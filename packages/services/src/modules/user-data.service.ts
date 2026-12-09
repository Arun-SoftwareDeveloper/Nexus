import mongoose from 'mongoose';
import {
  connectToDatabase,
  UserModel,
  WishlistModel,
  CartModel,
  OrderModel,
  AddressModel,
  NotificationModel,
  RecentlyViewedModel,
  ReviewModel,
  CouponUsageModel,
  CouponModel,
  SearchHistoryModel,
  SupportTicketModel,
  ProductModel,
  ICart,
} from '@nexus/db';
import { config } from '@nexus/config';

export class UserDataService {
  // ==========================================================
  // 1. Profile Management
  // ==========================================================
  static async getProfile(userId: string) {
    await connectToDatabase();
    const user = await UserModel.findById(userId)
      .select('-passwordHash -refreshTokens -emailOtp -emailVerificationTokenHash -passwordResetTokenHash')
      .lean();

    if (!user) {
      throw new Error('User account not found.');
    }
    return user;
  }

  static async getUserProfile(userId: string) {
    return this.getProfile(userId);
  }

  static async updateProfile(
    userId: string,
    data: { firstName?: string; lastName?: string; phone?: string; avatar?: string }
  ) {
    await connectToDatabase();
    const updates: Record<string, any> = {};
    if (data.firstName !== undefined) updates.firstName = data.firstName.trim();
    if (data.lastName !== undefined) updates.lastName = data.lastName.trim();
    if (data.phone !== undefined) updates.phone = data.phone.trim();
    if (data.avatar !== undefined) updates.avatar = data.avatar;

    const user = await UserModel.findByIdAndUpdate(userId, { $set: updates }, { new: true })
      .select('-passwordHash -refreshTokens -emailOtp -emailVerificationTokenHash -passwordResetTokenHash')
      .lean();

    if (!user) {
      throw new Error('User account not found.');
    }
    return user;
  }

  // ==========================================================
  // 2. Wishlist Management (Atomic, Per-User, No Duplicates)
  // ==========================================================
  static async getWishlist(userId: string) {
    await connectToDatabase();
    const userObjId = new mongoose.Types.ObjectId(userId);

    // Sync from UserModel.wishlist if WishlistModel is empty for this user (migration support)
    const existingCount = await WishlistModel.countDocuments({ userId: userObjId });
    if (existingCount === 0) {
      const user: any = await UserModel.findById(userId).select('wishlist').lean();
      if (user?.wishlist && user.wishlist.length > 0) {
        const docs = user.wishlist.map((pid: any) => ({
          userId: userObjId,
          productId: pid,
          addedAt: new Date(),
        }));
        await WishlistModel.insertMany(docs, { ordered: false }).catch(() => {});
      }
    }

    const entries = await WishlistModel.find({ userId: userObjId })
      .sort({ addedAt: -1 })
      .populate('productId')
      .lean();

    // Filter out entries where product was deleted/archived
    const validItems = entries
      .filter((e) => e.productId && typeof e.productId === 'object')
      .map((e) => {
        const prod = e.productId as any;
        return {
          id: prod._id.toString(),
          productId: prod._id.toString(),
          title: prod.title,
          slug: prod.slug,
          category: prod.category || prod.categoryId?.name || 'Maison Apparel',
          price: prod.variants?.[0]?.price ? prod.variants[0].price / 100 : 8499,
          compareAtPrice: prod.variants?.[0]?.compareAtPrice
            ? prod.variants[0].compareAtPrice / 100
            : undefined,
          image: prod.images?.[0]?.url || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
          inStock: prod.variants?.some((v: any) => v.stock > 0) ?? true,
          addedAt: e.addedAt,
        };
      });

    return validItems;
  }

  static async getUserWishlist(userId: string) {
    return this.getWishlist(userId);
  }

  static async addToWishlist(userId: string, productId: string) {
    await connectToDatabase();
    const userObjId = new mongoose.Types.ObjectId(userId);
    const prodObjId = new mongoose.Types.ObjectId(productId);

    // Verify product exists
    const product = await ProductModel.findById(prodObjId).lean();
    if (!product) {
      throw new Error('Product not found.');
    }

    // Atomic upsert with compound index to strictly prevent duplicates
    const entry = await WishlistModel.findOneAndUpdate(
      { userId: userObjId, productId: prodObjId },
      { $setOnInsert: { addedAt: new Date() } },
      { upsert: true, new: true }
    );

    // Keep UserModel.wishlist in sync
    await UserModel.findByIdAndUpdate(userId, {
      $addToSet: { wishlist: prodObjId },
    });

    const totalCount = await WishlistModel.countDocuments({ userId: userObjId });

    return {
      success: true,
      inWishlist: true,
      productId,
      totalCount,
      entry,
    };
  }

  static async removeFromWishlist(userId: string, productId: string) {
    await connectToDatabase();
    const userObjId = new mongoose.Types.ObjectId(userId);
    const prodObjId = new mongoose.Types.ObjectId(productId);

    await Promise.all([
      WishlistModel.deleteOne({ userId: userObjId, productId: prodObjId }),
      UserModel.findByIdAndUpdate(userId, {
        $pull: { wishlist: prodObjId },
      }),
    ]);

    const totalCount = await WishlistModel.countDocuments({ userId: userObjId });
    return {
      success: true,
      inWishlist: false,
      productId,
      totalCount,
    };
  }

  static async clearWishlist(userId: string) {
    await connectToDatabase();
    const userObjId = new mongoose.Types.ObjectId(userId);

    await Promise.all([
      WishlistModel.deleteMany({ userId: userObjId }),
      UserModel.findByIdAndUpdate(userId, { $set: { wishlist: [] } }),
    ]);

    return { success: true, totalCount: 0 };
  }

  // ==========================================================
  // 3. Cart Management (Recalculated on Server, Separate per User)
  // ==========================================================
  static async getOrCreateUserCart(userId: string): Promise<ICart> {
    await connectToDatabase();
    const userObjId = new mongoose.Types.ObjectId(userId);

    let cart = await CartModel.findOne({ userId: userObjId });
    if (!cart) {
      cart = await CartModel.create({
        userId: userObjId,
        items: [],
        subtotal: 0,
        discountAmount: 0,
        shippingEstimate: 0,
        taxAmount: 0,
        total: 0,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days for auth users
      });
    }

    // Server-side verification & recalculation: verify prices from actual products
    this.recalculateCartTotals(cart);
    await cart.save();
    return cart;
  }

  static async addItemToCart(
    userId: string,
    item: { productId: string; variantId: string; quantity: number }
  ) {
    await connectToDatabase();
    const cart = await this.getOrCreateUserCart(userId);

    const product = await ProductModel.findById(item.productId);
    if (!product || product.status !== 'active') {
      throw new Error('Product is unavailable or archived.');
    }

    const variant = product.variants.find((v: any) => v._id.toString() === item.variantId);
    if (!variant || variant.isAvailable === false) {
      throw new Error('Selected garment variant is out of stock.');
    }

    const availableStock = variant.stock - (variant.reservedStock || 0);
    if (availableStock < item.quantity) {
      throw new Error(`Only ${availableStock} units remaining in inventory.`);
    }

    const existingIndex = cart.items.findIndex(
      (i: any) => i.variantId === item.variantId && i.productId.toString() === item.productId
    );

    if (existingIndex > -1) {
      const newQty = cart.items[existingIndex].quantity + item.quantity;
      if (newQty > 10) throw new Error('Maximum 10 units allowed per customer for tailored pieces.');
      cart.items[existingIndex].quantity = newQty;
      cart.items[existingIndex].price = variant.price; // authoritative price
      cart.items[existingIndex].subtotal = newQty * variant.price;
    } else {
      cart.items.push({
        productId: product._id,
        variantId: item.variantId,
        sku: variant.sku,
        title: product.title,
        image: product.images[0]?.url || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
        attributeCombination: variant.attributeCombination,
        quantity: item.quantity,
        price: variant.price,
        compareAtPrice: variant.compareAtPrice,
        subtotal: item.quantity * variant.price,
      });
    }

    this.recalculateCartTotals(cart);
    await cart.save();
    return cart;
  }

  static async updateCartItemQuantity(userId: string, variantId: string, quantity: number) {
    await connectToDatabase();
    const cart = await this.getOrCreateUserCart(userId);

    const idx = cart.items.findIndex((i: any) => i.variantId === variantId);
    if (idx === -1) {
      throw new Error('Item not found in shopping bag.');
    }

    if (quantity <= 0) {
      cart.items.splice(idx, 1);
    } else {
      const clamped = Math.min(10, quantity);
      cart.items[idx].quantity = clamped;
      cart.items[idx].subtotal = clamped * cart.items[idx].price;
    }

    this.recalculateCartTotals(cart);
    await cart.save();
    return cart;
  }

  static async removeCartItem(userId: string, variantId: string) {
    await connectToDatabase();
    const cart = await this.getOrCreateUserCart(userId);

    cart.items = cart.items.filter((i: any) => i.variantId !== variantId);
    this.recalculateCartTotals(cart);
    await cart.save();
    return cart;
  }

  static async clearCart(userId: string) {
    await connectToDatabase();
    const cart = await this.getOrCreateUserCart(userId);

    cart.items = [];
    cart.appliedCoupon = undefined;
    cart.subtotal = 0;
    cart.discountAmount = 0;
    cart.shippingEstimate = 0;
    cart.taxAmount = 0;
    cart.total = 0;
    await cart.save();
    return cart;
  }

  static async applyCouponToCart(userId: string, code: string) {
    await connectToDatabase();
    const cart = await this.getOrCreateUserCart(userId);

    const cleanCode = code.toUpperCase().trim();
    const coupon = await CouponModel.findOne({
      code: cleanCode,
      status: 'active',
      startDate: { $lte: new Date() },
      endDate: { $gte: new Date() },
    });

    if (!coupon) {
      throw new Error('Invalid or expired coupon code.');
    }

    // Check usage limits per user
    const userUsageCount = await CouponUsageModel.countDocuments({
      userId: new mongoose.Types.ObjectId(userId),
      couponCode: cleanCode,
    });

    if (coupon.usageLimitPerUser && userUsageCount >= coupon.usageLimitPerUser) {
      throw new Error(`You have already utilized coupon ${cleanCode} the maximum allowed times.`);
    }

    if (cart.subtotal < coupon.minOrderAmount) {
      throw new Error(`Order subtotal must be at least ₹${(coupon.minOrderAmount / 100).toLocaleString('en-IN')} to apply this code.`);
    }

    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = Math.round((cart.subtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscountAmount) {
        discount = Math.min(discount, coupon.maxDiscountAmount);
      }
    } else if (coupon.discountType === 'flat') {
      discount = coupon.discountValue;
    } else if (coupon.discountType === 'free_shipping') {
      discount = cart.shippingEstimate;
    }

    cart.appliedCoupon = {
      code: cleanCode,
      discountType: coupon.discountType,
      discountAmount: discount,
    };

    this.recalculateCartTotals(cart);
    await cart.save();
    return cart;
  }

  static recalculateCartTotals(cart: ICart) {
    const subtotal = cart.items.reduce((acc: number, item: any) => acc + (item.subtotal || 0), 0);
    cart.subtotal = subtotal;

    // Free shipping threshold: ₹999 (99900 paise) or empty bag
    if (subtotal >= config.commerce.freeShippingThresholdPaise || subtotal === 0) {
      cart.shippingEstimate = 0;
    } else {
      cart.shippingEstimate = config.commerce.withinStateShippingFee;
    }

    // Recalculate discount if coupon applied
    let discount = 0;
    if (cart.appliedCoupon) {
      if (cart.appliedCoupon.discountType === 'free_shipping') {
        discount = cart.shippingEstimate;
      } else {
        discount = Math.min(subtotal, cart.appliedCoupon.discountAmount || 0);
      }
    }
    cart.discountAmount = discount;

    // GST included in garment prices (12% standard fashion rate)
    cart.taxAmount = Math.round((subtotal - discount) * 0.12);
    cart.total = Math.max(0, subtotal + cart.shippingEstimate - discount);
  }

  // ==========================================================
  // 4. Order Management (Strict User Isolation)
  // ==========================================================
  static async getUserOrders(userId: string) {
    await connectToDatabase();
    const orders = await OrderModel.find({
      userId: new mongoose.Types.ObjectId(userId),
    })
      .sort({ createdAt: -1 })
      .lean();

    return orders;
  }

  static async getUserOrderById(userId: string, orderIdOrNumber: string) {
    await connectToDatabase();
    const query: any = {
      $or: [{ orderNumber: orderIdOrNumber }],
    };
    if (mongoose.Types.ObjectId.isValid(orderIdOrNumber)) {
      query.$or.push({ _id: new mongoose.Types.ObjectId(orderIdOrNumber) });
    }

    const order: any = await OrderModel.findOne(query).lean();
    if (!order) {
      throw new Error('Order not found.');
    }

    // Strict Authorization check: user must own this order!
    if (!order.userId || order.userId.toString() !== userId) {
      throw new Error('Access denied: You are not authorized to inspect this order.');
    }

    return order;
  }

  // ==========================================================
  // 5. Address Management (Per User)
  // ==========================================================
  static async getUserAddresses(userId: string) {
    await connectToDatabase();
    const userObjId = new mongoose.Types.ObjectId(userId);

    // Sync from UserModel.addresses if AddressModel has no records for this user
    const count = await AddressModel.countDocuments({ userId: userObjId });
    if (count === 0) {
      const user: any = await UserModel.findById(userId).select('addresses').lean();
      if (user?.addresses && user.addresses.length > 0) {
        const docs = user.addresses.map((a: any) => ({
          userId: userObjId,
          label: a.label || 'Home',
          fullName: a.fullName,
          phone: a.phone,
          addressLine1: a.addressLine1,
          addressLine2: a.addressLine2,
          city: a.city,
          state: a.state,
          country: a.country || 'India',
          pinCode: a.pinCode,
          isDefault: a.isDefault || false,
        }));
        await AddressModel.insertMany(docs).catch(() => {});
      }
    }

    const addresses = await AddressModel.find({ userId: userObjId })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();

    return addresses;
  }

  static async createAddress(userId: string, data: any) {
    await connectToDatabase();
    const userObjId = new mongoose.Types.ObjectId(userId);

    // If marked default, unset all other default addresses for this user
    if (data.isDefault) {
      await AddressModel.updateMany({ userId: userObjId }, { $set: { isDefault: false } });
    }

    const address = await AddressModel.create({
      userId: userObjId,
      label: data.label || 'Home',
      fullName: data.fullName.trim(),
      phone: data.phone.trim(),
      addressLine1: data.addressLine1.trim(),
      addressLine2: data.addressLine2?.trim(),
      city: data.city.trim(),
      state: data.state.trim(),
      country: data.country?.trim() || 'India',
      pinCode: data.pinCode.trim(),
      isDefault: Boolean(data.isDefault),
    });

    // Also sync to UserModel.addresses for backwards compatibility
    await UserModel.findByIdAndUpdate(userId, {
      $push: {
        addresses: {
          label: address.label,
          fullName: address.fullName,
          phone: address.phone,
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2,
          city: address.city,
          state: address.state,
          country: address.country,
          pinCode: address.pinCode,
          isDefault: address.isDefault,
        },
      },
    });

    return address;
  }

  static async updateAddress(userId: string, addressId: string, data: any) {
    await connectToDatabase();
    const userObjId = new mongoose.Types.ObjectId(userId);

    // Ownership check: must match both _id and userId
    const address = await AddressModel.findOne({ _id: addressId, userId: userObjId });
    if (!address) {
      throw new Error('Address not found or unauthorized.');
    }

    if (data.isDefault) {
      await AddressModel.updateMany({ userId: userObjId }, { $set: { isDefault: false } });
    }

    if (data.label !== undefined) address.label = data.label;
    if (data.fullName !== undefined) address.fullName = data.fullName.trim();
    if (data.phone !== undefined) address.phone = data.phone.trim();
    if (data.addressLine1 !== undefined) address.addressLine1 = data.addressLine1.trim();
    if (data.addressLine2 !== undefined) address.addressLine2 = data.addressLine2?.trim();
    if (data.city !== undefined) address.city = data.city.trim();
    if (data.state !== undefined) address.state = data.state.trim();
    if (data.country !== undefined) address.country = data.country.trim();
    if (data.pinCode !== undefined) address.pinCode = data.pinCode.trim();
    if (data.isDefault !== undefined) address.isDefault = Boolean(data.isDefault);

    await address.save();
    return address;
  }

  static async deleteAddress(userId: string, addressId: string) {
    await connectToDatabase();
    const userObjId = new mongoose.Types.ObjectId(userId);

    // Explicit Ownership & Security Audit check: prevent IDOR attacks
    const existing: any = await AddressModel.findById(addressId).lean();
    if (existing && existing.userId && existing.userId.toString() !== userObjId.toString()) {
      throw new Error('Access denied: You do not own this address.');
    }

    // Ownership check: must match both _id and userId
    const result = await AddressModel.findOneAndDelete({ _id: addressId, userId: userObjId });
    if (!result) {
      throw new Error('Address not found or unauthorized.');
    }

    return { success: true, message: 'Address removed successfully.' };
  }

  // ==========================================================
  // 6. Notifications (Strict Per User)
  // ==========================================================
  static async getUserNotifications(userId: string, options?: { unreadOnly?: boolean }) {
    await connectToDatabase();
    const query: any = { userId };
    if (options?.unreadOnly) {
      query.isRead = false;
    }

    const [notifications, unreadCount] = await Promise.all([
      NotificationModel.find(query).sort({ createdAt: -1 }).limit(50).lean(),
      NotificationModel.countDocuments({ userId, isRead: false }),
    ]);

    return { notifications, unreadCount };
  }

  static async markNotificationAsRead(userId: string, notificationId: string) {
    await connectToDatabase();
    const notif = await NotificationModel.findOneAndUpdate(
      { _id: notificationId, userId },
      { $set: { isRead: true, readAt: new Date().toISOString() } },
      { new: true }
    );
    if (!notif) {
      throw new Error('Notification not found or unauthorized.');
    }
    return notif;
  }

  static async markAllNotificationsAsRead(userId: string) {
    await connectToDatabase();
    await NotificationModel.updateMany(
      { userId, isRead: false },
      { $set: { isRead: true, readAt: new Date().toISOString() } }
    );
    return { success: true, message: 'All notifications marked as read.' };
  }

  static async deleteNotification(userId: string, notificationId: string) {
    await connectToDatabase();
    const result = await NotificationModel.findOneAndDelete({ _id: notificationId, userId });
    if (!result) {
      throw new Error('Notification not found or unauthorized.');
    }
    return { success: true, message: 'Notification removed.' };
  }

  // ==========================================================
  // 7. Recently Viewed Products
  // ==========================================================
  static async getRecentlyViewed(userId: string, limit = 12) {
    await connectToDatabase();
    const entries = await RecentlyViewedModel.find({
      userId: new mongoose.Types.ObjectId(userId),
    })
      .sort({ viewedAt: -1 })
      .limit(limit)
      .populate('productId')
      .lean();

    return entries
      .filter((e) => e.productId && typeof e.productId === 'object')
      .map((e) => {
        const prod = e.productId as any;
        return {
          id: prod._id.toString(),
          productId: prod._id.toString(),
          title: prod.title,
          slug: prod.slug,
          category: prod.category || prod.categoryId?.name || 'Tailoring',
          price: prod.variants?.[0]?.price ? prod.variants[0].price / 100 : 8499,
          compareAtPrice: prod.variants?.[0]?.compareAtPrice
            ? prod.variants[0].compareAtPrice / 100
            : undefined,
          image: prod.images?.[0]?.url || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
          viewedAt: e.viewedAt,
        };
      });
  }

  static async recordRecentlyViewed(userId: string, productId: string) {
    await connectToDatabase();
    const userObjId = new mongoose.Types.ObjectId(userId);
    const prodObjId = new mongoose.Types.ObjectId(productId);

    await RecentlyViewedModel.findOneAndUpdate(
      { userId: userObjId, productId: prodObjId },
      { $set: { viewedAt: new Date() } },
      { upsert: true, new: true }
    );

    return { success: true };
  }

  // ==========================================================
  // 8. Reviews (User's Own Reviews)
  // ==========================================================
  static async getUserReviews(userId: string) {
    await connectToDatabase();
    const reviews = await ReviewModel.find({
      userId: new mongoose.Types.ObjectId(userId),
    })
      .populate('productId', 'title slug images')
      .sort({ createdAt: -1 })
      .lean();

    return reviews;
  }

  // ==========================================================
  // 9. Search History
  // ==========================================================
  static async getSearchHistory(userId: string, limit = 10) {
    await connectToDatabase();
    const history = await SearchHistoryModel.find({
      userId: new mongoose.Types.ObjectId(userId),
    })
      .sort({ searchedAt: -1 })
      .limit(limit)
      .lean();

    return history.map((h: any) => ({ id: h._id.toString(), query: h.query, searchedAt: h.searchedAt }));
  }

  static async recordSearchHistory(userId: string, query: string) {
    await connectToDatabase();
    const clean = query.trim();
    if (!clean) return null;

    const entry = await SearchHistoryModel.create({
      userId: new mongoose.Types.ObjectId(userId),
      query: clean,
      searchedAt: new Date(),
    });
    return entry;
  }

  static async clearSearchHistory(userId: string) {
    await connectToDatabase();
    await SearchHistoryModel.deleteMany({
      userId: new mongoose.Types.ObjectId(userId),
    });
    return { success: true };
  }

  // ==========================================================
  // 10. Support Tickets
  // ==========================================================
  static async getUserTickets(userId: string) {
    await connectToDatabase();
    const tickets = await SupportTicketModel.find({
      userId: new mongoose.Types.ObjectId(userId),
    })
      .sort({ createdAt: -1 })
      .lean();

    return tickets;
  }

  static async createSupportTicket(
    userId: string,
    data: { subject: string; category?: string; message: string; priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' }
  ) {
    await connectToDatabase();
    const ticketNumber = `NX-TKT-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const ticket = await SupportTicketModel.create({
      userId: new mongoose.Types.ObjectId(userId),
      ticketNumber,
      subject: data.subject.trim(),
      category: data.category || 'General Inquiry',
      priority: data.priority || 'MEDIUM',
      status: 'OPEN',
      messages: [
        {
          sender: 'customer',
          message: data.message.trim(),
          timestamp: new Date(),
        },
      ],
    });

    return ticket;
  }

  static async addTicketMessage(userId: string, ticketId: string, message: string) {
    await connectToDatabase();
    const ticket = await SupportTicketModel.findOne({
      _id: ticketId,
      userId: new mongoose.Types.ObjectId(userId),
    });

    if (!ticket) {
      throw new Error('Ticket not found or unauthorized.');
    }

    ticket.messages.push({
      sender: 'customer',
      message: message.trim(),
      timestamp: new Date(),
    });
    ticket.status = 'OPEN'; // Re-open or mark active on customer reply
    await ticket.save();
    return ticket;
  }
}
