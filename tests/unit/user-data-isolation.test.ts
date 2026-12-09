import { describe, it, expect, vi, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import { UserDataService } from '../../packages/services/src/modules/user-data.service';
import { AuthUtils } from '../../packages/auth-utils/src/index';
import {
  WishlistModel,
  AddressModel,
  NotificationModel,
  CartModel,
  OrderModel,
  ProductModel,
  UserModel,
} from '../../packages/db/src/index';

describe('User-Wise Data Management & Absolute Data Isolation Suite', () => {
  const userA_Id = new mongoose.Types.ObjectId().toString();
  const userB_Id = new mongoose.Types.ObjectId().toString();

  const product1_Id = new mongoose.Types.ObjectId().toString();
  const product2_Id = new mongoose.Types.ObjectId().toString();

  const mockProductCatalog: Record<string, any> = {
    [product1_Id]: {
      _id: new mongoose.Types.ObjectId(product1_Id),
      title: 'Bespoke Double-Breasted Wool Blazer',
      status: 'active',
      images: [{ url: 'https://images.unsplash.com/photo-blazer' }],
      variants: [
        {
          _id: new mongoose.Types.ObjectId(),
          sku: 'NX-BLAZER-40',
          price: 849900, // ₹8,499 in paise
          stock: 15,
          attributeCombination: { Size: '40', Color: 'Navy' },
        },
      ],
    },
    [product2_Id]: {
      _id: new mongoose.Types.ObjectId(product2_Id),
      title: 'Silk Slip Evening Gown',
      status: 'active',
      images: [{ url: 'https://images.unsplash.com/photo-dress' }],
      variants: [
        {
          _id: new mongoose.Types.ObjectId(),
          sku: 'NX-SILK-M',
          price: 1299900, // ₹12,999 in paise
          stock: 8,
          attributeCombination: { Size: 'M', Color: 'Emerald' },
        },
      ],
    },
  };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  // =========================================================================
  // SCENARIO A: Demo Account Functionality & Isolation
  // =========================================================================
  describe('Scenario A: Demo Account (Preconfigured & Isolated)', () => {
    it('should retrieve demo account profile and data using its specific database userId', async () => {
      const demoUserId = new mongoose.Types.ObjectId().toString();

      vi.spyOn(UserModel, 'findById').mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({
            _id: new mongoose.Types.ObjectId(demoUserId),
            firstName: 'Rahul',
            lastName: 'Verma',
            email: 'customer@demo.com',
            role: 'customer',
          }),
        }),
      } as any);

      const profile = await UserDataService.getUserProfile(demoUserId);
      expect(profile).toBeDefined();
      expect(profile.email).toBe('customer@demo.com');
      expect(profile.firstName).toBe('Rahul');
    });

    it('should persist wishlist additions specifically to the demo account ID', async () => {
      const demoUserId = new mongoose.Types.ObjectId().toString();

      vi.spyOn(ProductModel, 'findById').mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockProductCatalog[product1_Id]),
      } as any);

      const mockWishlistDoc = {
        _id: new mongoose.Types.ObjectId(),
        userId: new mongoose.Types.ObjectId(demoUserId),
        productId: new mongoose.Types.ObjectId(product1_Id),
        addedAt: new Date(),
      };

      vi.spyOn(WishlistModel, 'findOneAndUpdate').mockResolvedValue(mockWishlistDoc as any);
      vi.spyOn(WishlistModel, 'countDocuments').mockResolvedValue(1 as any);
      vi.spyOn(UserModel, 'findByIdAndUpdate').mockResolvedValue({} as any);

      const res = await UserDataService.addToWishlist(demoUserId, product1_Id);
      expect(res.success).toBe(true);
      expect(res.inWishlist).toBe(true);
      expect(WishlistModel.findOneAndUpdate).toHaveBeenCalledWith(
        {
          userId: new mongoose.Types.ObjectId(demoUserId),
          productId: new mongoose.Types.ObjectId(product1_Id),
        },
        expect.any(Object),
        expect.objectContaining({ upsert: true })
      );
    });
  });

  // =========================================================================
  // SCENARIO B: Fresh New User Must Start Completely Empty
  // =========================================================================
  describe('Scenario B: Freshly Registered User Starts with Completely Empty State', () => {
    it('must have an empty wishlist (length === 0) with zero static mock leakage', async () => {
      vi.spyOn(WishlistModel, 'countDocuments').mockResolvedValue(0 as any);
      vi.spyOn(UserModel, 'findById').mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({ wishlist: [] }),
        }),
      } as any);
      vi.spyOn(WishlistModel, 'find').mockReturnValue({
        sort: vi.fn().mockReturnValue({
          populate: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue([]),
          }),
        }),
      } as any);

      const wishlist = await UserDataService.getUserWishlist(userB_Id);
      expect(wishlist).toBeDefined();
      expect(Array.isArray(wishlist)).toBe(true);
      expect(wishlist.length).toBe(0);
    });

    it('must have an empty shopping bag (items.length === 0, total === 0)', async () => {
      const emptyCartDoc = {
        _id: new mongoose.Types.ObjectId(),
        userId: new mongoose.Types.ObjectId(userB_Id),
        items: [],
        subtotal: 0,
        discountAmount: 0,
        taxAmount: 0,
        total: 0,
        save: vi.fn().mockResolvedValue(true),
      };

      vi.spyOn(CartModel, 'findOne').mockResolvedValue(null as any);
      vi.spyOn(CartModel, 'create').mockResolvedValue(emptyCartDoc as any);

      const cart = await UserDataService.getOrCreateUserCart(userB_Id);
      expect(cart.items).toHaveLength(0);
      expect(cart.total).toBe(0);
      expect(cart.subtotal).toBe(0);
    });

    it('must have empty order history (length === 0)', async () => {
      vi.spyOn(OrderModel, 'find').mockReturnValue({
        sort: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue([]),
        }),
      } as any);

      const orders = await UserDataService.getUserOrders(userB_Id);
      expect(orders).toBeDefined();
      expect(orders.length).toBe(0);
    });

    it('must have empty addresses and zero notifications', async () => {
      vi.spyOn(AddressModel, 'countDocuments').mockResolvedValue(0 as any);
      vi.spyOn(UserModel, 'findById').mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({ addresses: [] }),
        }),
      } as any);
      vi.spyOn(AddressModel, 'find').mockReturnValue({
        sort: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue([]),
        }),
      } as any);
      vi.spyOn(NotificationModel, 'find').mockReturnValue({
        sort: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue([]),
          }),
        }),
      } as any);
      vi.spyOn(NotificationModel, 'countDocuments').mockResolvedValue(0 as any);

      const addresses = await UserDataService.getUserAddresses(userB_Id);
      const notifications = await UserDataService.getUserNotifications(userB_Id);

      expect(addresses.length).toBe(0);
      expect(notifications.notifications.length).toBe(0);
      expect(notifications.unreadCount).toBe(0);
    });
  });

  // =========================================================================
  // SCENARIO C: Strict Cross-User Isolation (User A vs User B)
  // =========================================================================
  describe('Scenario C: Strict Cross-User Isolation (No Data Bleed)', () => {
    it("ensures User A's wishlist items are completely invisible to User B", async () => {
      vi.spyOn(WishlistModel, 'countDocuments').mockImplementation((query: any) => {
        const queryUserId = query.userId.toString();
        return Promise.resolve(queryUserId === userA_Id ? 1 : 0) as any;
      });

      vi.spyOn(UserModel, 'findById').mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({ wishlist: [] }),
        }),
      } as any);

      vi.spyOn(WishlistModel, 'find').mockImplementation((query: any) => {
        const queryUserId = query.userId.toString();
        return {
          sort: vi.fn().mockReturnValue({
            populate: vi.fn().mockReturnValue({
              lean: vi.fn().mockResolvedValue(
                queryUserId === userA_Id
                  ? [{ _id: 'w1', userId: userA_Id, productId: mockProductCatalog[product1_Id] }]
                  : []
              ),
            }),
          }),
        } as any;
      });

      const userAWishlist = await UserDataService.getUserWishlist(userA_Id);
      const userBWishlist = await UserDataService.getUserWishlist(userB_Id);

      expect(userAWishlist).toHaveLength(1);
      expect(userAWishlist[0].title).toContain('Double-Breasted Wool Blazer');

      expect(userBWishlist).toHaveLength(0);
      expect(userBWishlist.some((item: any) => item.id === 'w1')).toBe(false);
    });

    it("ensures User A's cart items are strictly isolated from User B", async () => {
      const cartA = {
        _id: new mongoose.Types.ObjectId(),
        userId: new mongoose.Types.ObjectId(userA_Id),
        items: [
          {
            productId: new mongoose.Types.ObjectId(product1_Id),
            sku: 'NX-BLAZER-40',
            title: 'Bespoke Double-Breasted Wool Blazer',
            quantity: 1,
            price: 849900,
            subtotal: 849900,
          },
        ],
        subtotal: 849900,
        discountAmount: 0,
        taxAmount: 0,
        total: 849900,
        save: vi.fn().mockResolvedValue(true),
      };

      const cartB = {
        _id: new mongoose.Types.ObjectId(),
        userId: new mongoose.Types.ObjectId(userB_Id),
        items: [],
        subtotal: 0,
        discountAmount: 0,
        taxAmount: 0,
        total: 0,
        save: vi.fn().mockResolvedValue(true),
      };

      vi.spyOn(CartModel, 'findOne').mockImplementation((query: any) => {
        const queryUserId = query.userId.toString();
        return Promise.resolve(queryUserId === userA_Id ? cartA : cartB) as any;
      });

      const resA = await UserDataService.getOrCreateUserCart(userA_Id);
      const resB = await UserDataService.getOrCreateUserCart(userB_Id);

      expect(resA.items).toHaveLength(1);
      expect(resA.items[0].title).toBe('Bespoke Double-Breasted Wool Blazer');

      expect(resB.items).toHaveLength(0);
      expect(resB.total).toBe(0);
    });
  });

  // =========================================================================
  // SCENARIO D: Session Persistence & Re-Authentication
  // =========================================================================
  describe('Scenario D: Data Persistence Across Logout and Re-Login', () => {
    it('persists cart and wishlist items for User B when logging in with a new JWT', async () => {
      const userBWishlistDoc = {
        _id: new mongoose.Types.ObjectId(),
        userId: new mongoose.Types.ObjectId(userB_Id),
        productId: mockProductCatalog[product2_Id],
      };

      vi.spyOn(WishlistModel, 'countDocuments').mockResolvedValue(1 as any);
      vi.spyOn(WishlistModel, 'find').mockReturnValue({
        sort: vi.fn().mockReturnValue({
          populate: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue([userBWishlistDoc]),
          }),
        }),
      } as any);

      // 1. User B logs out -> Old session expired
      const expiredSessionToken = AuthUtils.generateAccessToken({
        sub: userB_Id,
        email: 'userb@example.com',
        role: 'customer',
      });
      expect(expiredSessionToken).toBeDefined();

      // 2. User B logs in again -> Fresh new JWT issued
      const freshSessionToken = AuthUtils.generateAccessToken({
        sub: userB_Id,
        email: 'userb@example.com',
        role: 'customer',
      });
      const decoded = AuthUtils.verifyAccessToken(freshSessionToken);
      expect(decoded?.sub).toBe(userB_Id);

      // 3. Fetching wishlist with decoded userId retrieves the exact saved item
      const persistedWishlist = await UserDataService.getUserWishlist(decoded!.sub);
      expect(persistedWishlist).toHaveLength(1);
      expect(persistedWishlist[0].title).toContain('Silk Slip Evening Gown');
    });
  });

  // =========================================================================
  // SCENARIO E: Authorization Enforcement & Privilege Escalation Prevention
  // =========================================================================
  describe('Scenario E: Authorization Enforcement & Tampering Protection', () => {
    it("rejects User B's attempt to view User A's order with Access Denied (403)", async () => {
      const orderA = {
        _id: new mongoose.Types.ObjectId(),
        orderNumber: 'NX-2026-99001',
        userId: new mongoose.Types.ObjectId(userA_Id),
        grandTotal: 849900,
      };

      vi.spyOn(OrderModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue(orderA),
      } as any);

      // User A can access their own order
      const selfOrder = await UserDataService.getUserOrderById(userA_Id, orderA.orderNumber);
      expect(selfOrder.orderNumber).toBe('NX-2026-99001');

      // User B attempting to inspect User A's order throws an authorization error
      await expect(
        UserDataService.getUserOrderById(userB_Id, orderA.orderNumber)
      ).rejects.toThrow(/Access denied: You are not authorized to inspect this order/i);
    });

    it("rejects User B's attempt to delete User A's address with Access Denied (403)", async () => {
      const addressA_Id = new mongoose.Types.ObjectId().toString();

      vi.spyOn(AddressModel, 'findById').mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          _id: new mongoose.Types.ObjectId(addressA_Id),
          userId: new mongoose.Types.ObjectId(userA_Id), // belongs to User A
        }),
      } as any);

      await expect(UserDataService.deleteAddress(userB_Id, addressA_Id)).rejects.toThrow(
        /Access denied: You do not own this address/i
      );
    });

    it('rejects client-supplied price manipulation in shopping cart additions', async () => {
      const cartDoc = {
        _id: new mongoose.Types.ObjectId(),
        userId: new mongoose.Types.ObjectId(userB_Id),
        items: [],
        subtotal: 0,
        discountAmount: 0,
        taxAmount: 0,
        total: 0,
        save: vi.fn().mockResolvedValue(true),
      };

      vi.spyOn(CartModel, 'findOne').mockResolvedValue(cartDoc as any);
      vi.spyOn(ProductModel, 'findById').mockResolvedValue(mockProductCatalog[product1_Id] as any);

      // Attacker attempts to add product with malicious price of ₹1 (100 paise)
      const attackerPayload = {
        productId: product1_Id,
        variantId: mockProductCatalog[product1_Id].variants[0]._id.toString(),
        quantity: 1,
        price: 100, // MALICIOUS CLIENT PRICE
      };

      const updatedCart = await UserDataService.addItemToCart(userB_Id, attackerPayload);

      // Server must override and use catalog variant price (₹8,499 = 849900 paise)
      expect(updatedCart.items[0].price).toBe(849900);
      expect(updatedCart.items[0].price).not.toBe(100);
      expect(updatedCart.total).toBe(849900);
    });

    it('derives userId strictly from server-side verified JWT session cookie or header', async () => {
      const validToken = AuthUtils.generateAccessToken({
        sub: userA_Id,
        email: 'legit@example.com',
        role: 'customer',
      });

      // Valid Bearer request
      const req = {
        headers: new Headers({
          authorization: `Bearer ${validToken}`,
        }),
        cookies: {
          get: () => undefined,
        },
      } as any;

      const user = await AuthUtils.getAuthenticatedUser(req);
      expect(user).not.toBeNull();
      expect(user?.userId).toBe(userA_Id);
      expect(user?.sub).toBe(userA_Id);
      expect(user?.email).toBe('legit@example.com');

      // Forged / tampered token request
      const tamperedReq = {
        headers: new Headers({
          authorization: `Bearer forged.token.payload`,
        }),
        cookies: {
          get: () => undefined,
        },
      } as any;

      const tamperedUser = await AuthUtils.getAuthenticatedUser(tamperedReq);
      expect(tamperedUser).toBeNull();
    });
  });
});
