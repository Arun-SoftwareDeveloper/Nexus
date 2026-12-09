import { connectToDatabase, CartModel, ProductModel, CouponModel, ICart } from '@nexus/db';
import { config } from '@nexus/config';
import mongoose from 'mongoose';

export class CartService {
  // 0. Resilient Cart Lookup (Handles both ObjectId and sessionId like cart_demo_session)
  static async findCartByIdOrSession(cartId: string): Promise<ICart | null> {
    await connectToDatabase();
    if (mongoose.isValidObjectId(cartId)) {
      const byId = await CartModel.findById(cartId);
      if (byId) return byId;
    }
    return CartModel.findOne({ sessionId: cartId });
  }

  // 1. Get or Create Cart
  static async getOrCreateCart(userId?: string, sessionId?: string): Promise<ICart> {
    await connectToDatabase();
    let cart: ICart | null = null;

    if (userId) {
      cart = await CartModel.findOne({ userId });
    } else if (sessionId) {
      cart = await CartModel.findOne({ sessionId });
    }

    if (!cart) {
      cart = await CartModel.create({
        userId: userId ? new mongoose.Types.ObjectId(userId) : undefined,
        sessionId,
        items: [],
        subtotal: 0,
        discountAmount: 0,
        shippingEstimate: config.commerce.withinStateShippingFee,
        taxAmount: 0,
        total: 0,
      });
    }

    if (!cart) {
      throw new Error('Failed to initialize cart session.');
    }

    return cart;
  }

  // 2. Add Item to Cart with Stock Validation
  static async addItem(
    cartId: string,
    item: { productId: string; variantId: string; quantity: number }
  ) {
    await connectToDatabase();
    const [cart, product] = await Promise.all([
      this.findCartByIdOrSession(cartId),
      ProductModel.findById(item.productId),
    ]);

    if (!cart) throw new Error('Cart not found.');
    if (!product || product.status !== 'active') throw new Error('Product not available.');

    const variant =
      (item.variantId
        ? product.variants.find(
            (v: any) => v._id?.toString() === item.variantId || v.sku === item.variantId
          )
        : undefined) || product.variants[0];
    if (!variant || variant.isAvailable === false) throw new Error('Selected variant is out of stock.');

    const resolvedVariantId = variant._id?.toString() || item.variantId || variant.sku;
    const availableStock = Math.max(0, (variant.stock ?? 10) - (variant.reservedStock || 0));
    if (availableStock < item.quantity) {
      throw new Error(`Only ${availableStock} units available in stock.`);
    }

    const existingIndex = cart.items.findIndex(
      (i: { variantId: string }) => i.variantId === resolvedVariantId
    );

    if (existingIndex > -1) {
      const newQty = cart.items[existingIndex].quantity + item.quantity;
      if (newQty > 10) throw new Error('Maximum 10 units allowed per item.');
      cart.items[existingIndex].quantity = newQty;
      cart.items[existingIndex].subtotal = newQty * variant.price;
    } else {
      cart.items.push({
        productId: product._id,
        variantId: resolvedVariantId,
        sku: variant.sku,
        title: product.title,
        image: product.images[0]?.url || '/placeholder.png',
        attributeCombination: variant.attributeCombination || { size: variant.size || 'M', color: variant.color || 'Default' },
        quantity: item.quantity,
        price: variant.price,
        compareAtPrice: variant.compareAtPrice,
        subtotal: item.quantity * variant.price,
      });
    }

    // Recalculate Cart Totals
    this.recalculateTotals(cart);
    await cart.save();
    return cart;
  }

  // 3. Recalculate Totals (Subtotal, GST, Free Shipping threshold)
  static recalculateTotals(cart: ICart) {
    const subtotal = cart.items.reduce((acc: number, item: { subtotal: number }) => acc + item.subtotal, 0);
    cart.subtotal = subtotal;

    // Shipping calculation
    if (subtotal >= config.commerce.freeShippingThresholdPaise || subtotal === 0) {
      cart.shippingEstimate = 0;
    } else {
      cart.shippingEstimate = config.commerce.withinStateShippingFee;
    }

    // Taxes (12% average included in retail gross)
    cart.taxAmount = Math.round(subtotal * 0.12);

    const totalBeforeDiscount = subtotal + cart.shippingEstimate;
    cart.total = Math.max(0, totalBeforeDiscount - (cart.discountAmount || 0));
  }

  // 4. Apply Coupon
  static async applyCoupon(cartId: string, code: string) {
    await connectToDatabase();
    const [cart, coupon] = await Promise.all([
      this.findCartByIdOrSession(cartId),
      CouponModel.findOne({ code: code.toUpperCase(), isActive: true }),
    ]);

    if (!cart) throw new Error('Cart not found.');
    if (!coupon) throw new Error('Invalid or expired coupon code.');

    if (new Date() > coupon.endDate || new Date() < coupon.startDate) {
      throw new Error('This coupon has expired.');
    }

    if (cart.subtotal < coupon.minCartValue) {
      throw new Error(`Minimum order value of ₹${coupon.minCartValue / 100} required for this coupon.`);
    }

    let discount = 0;
    if (coupon.type === 'percentage') {
      discount = Math.round((cart.subtotal * coupon.value) / 100);
      if (coupon.maxDiscountAmount) {
        discount = Math.min(discount, coupon.maxDiscountAmount);
      }
    } else if (coupon.type === 'flat') {
      discount = coupon.value;
    } else if (coupon.type === 'free_shipping') {
      discount = cart.shippingEstimate;
    }

    cart.appliedCoupon = {
      code: coupon.code,
      discountType: coupon.type,
      discountAmount: discount,
    };
    cart.discountAmount = discount;

    this.recalculateTotals(cart);
    await cart.save();
    return cart;
  }

  static async updateItemQuantity(cartId: string, variantId: string, quantity: number) {
    await connectToDatabase();
    const cart = await this.findCartByIdOrSession(cartId);
    if (!cart) throw new Error('Cart not found.');

    const idx = cart.items.findIndex((i: any) => i.variantId === variantId);
    if (idx === -1) throw new Error('Item not found in cart.');

    if (quantity <= 0) {
      cart.items.splice(idx, 1);
    } else {
      cart.items[idx].quantity = Math.min(10, quantity);
      cart.items[idx].subtotal = cart.items[idx].quantity * cart.items[idx].price;
    }

    this.recalculateTotals(cart);
    await cart.save();
    return cart;
  }

  static async removeItem(cartId: string, variantId: string) {
    await connectToDatabase();
    const cart = await this.findCartByIdOrSession(cartId);
    if (!cart) throw new Error('Cart not found.');

    cart.items = cart.items.filter((i: any) => i.variantId !== variantId);
    this.recalculateTotals(cart);
    await cart.save();
    return cart;
  }
}
