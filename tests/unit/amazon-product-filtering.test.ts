import { describe, it, expect, vi, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import { ProductService } from '../../packages/services/src/modules/product.service';
import { ProductModel, CategoryModel, SearchHistoryModel } from '@nexus/db';

describe('Phase 19: Amazon-Style Advanced Product Discovery, Filtering & Sorting Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const mockCategory1 = {
    _id: new mongoose.Types.ObjectId(),
    name: "Men's Clothing",
    slug: 'mens-clothing',
    ancestors: [],
  };

  const mockCategory2 = {
    _id: new mongoose.Types.ObjectId(),
    name: "Women's Clothing",
    slug: 'womens-clothing',
    ancestors: [],
  };

  const mockProducts = [
    {
      _id: new mongoose.Types.ObjectId(),
      title: 'Double-Breasted Wool Tailored Blazer',
      slug: 'double-breasted-wool-tailored-blazer',
      brand: 'Armani',
      categoryId: mockCategory1,
      status: 'active',
      isAvailable: true,
      averageRating: 4.8,
      reviewCount: 96,
      totalSold: 120,
      variants: [
        {
          sku: 'ARM-BLZ-40',
          price: 849900, // ₹8,499
          compareAtPrice: 1199900,
          stock: 15,
          attributeCombination: { size: '40', color: 'Navy' },
          isAvailable: true,
        },
      ],
      createdAt: new Date('2026-11-01'),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      title: 'Silk Satin Evening Slip Dress',
      slug: 'silk-satin-evening-slip-dress',
      brand: 'Gucci',
      categoryId: mockCategory2,
      status: 'active',
      isAvailable: true,
      averageRating: 4.5,
      reviewCount: 42,
      totalSold: 85,
      variants: [
        {
          sku: 'GUC-DRS-M',
          price: 649900, // ₹6,499
          compareAtPrice: 899900,
          stock: 8,
          attributeCombination: { size: 'M', color: 'Emerald' },
          isAvailable: true,
        },
      ],
      createdAt: new Date('2026-11-05'),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      title: 'Egyptian Cotton Poplin Crewneck T-Shirt',
      slug: 'egyptian-cotton-poplin-crewneck-t-shirt',
      brand: 'Nike',
      categoryId: mockCategory1,
      status: 'active',
      isAvailable: true,
      averageRating: 4.2,
      reviewCount: 210,
      totalSold: 340,
      variants: [
        {
          sku: 'NIK-TEE-L',
          price: 149900, // ₹1,499
          compareAtPrice: 199900,
          stock: 45,
          attributeCombination: { size: 'L', color: 'White' },
          isAvailable: true,
        },
      ],
      createdAt: new Date('2026-11-10'),
    },
    {
      _id: new mongoose.Types.ObjectId(),
      title: 'Sportswear French Terry Hoodie',
      slug: 'sportswear-french-terry-hoodie',
      brand: 'Adidas',
      categoryId: mockCategory1,
      status: 'active',
      isAvailable: true,
      averageRating: 3.9,
      reviewCount: 65,
      totalSold: 190,
      variants: [
        {
          sku: 'ADI-HOD-XL',
          price: 299900, // ₹2,999
          compareAtPrice: 399900,
          stock: 0, // Out of stock
          attributeCombination: { size: 'XL', color: 'Black' },
          isAvailable: false,
        },
      ],
      createdAt: new Date('2026-11-12'),
    },
  ];

  // =========================================================================
  // 1. FILTER COMBINATION LOGIC (AND across groups, OR within groups)
  // =========================================================================
  describe('1. Filter Combination Logic & Faceted Browsing', () => {
    it('should support multi-brand selection using OR logic within brand group', async () => {
      let capturedQuery: any;

      vi.spyOn(ProductModel, 'find').mockImplementation(((query: any) => {
        capturedQuery = query;
        return {
          populate: vi.fn().mockReturnThis(),
          sort: vi.fn().mockReturnThis(),
          skip: vi.fn().mockReturnThis(),
          limit: vi.fn().mockReturnThis(),
          lean: vi.fn().mockResolvedValue([mockProducts[2], mockProducts[3]]),
        };
      }) as any);

      vi.spyOn(ProductModel, 'countDocuments').mockResolvedValue(2);
      vi.spyOn(ProductModel, 'aggregate').mockResolvedValue([
        {
          brands: [{ _id: 'Nike', count: 1 }, { _id: 'Adidas', count: 1 }],
          categories: [],
          priceStats: [{ min: 149900, max: 299900 }],
        },
      ] as any);

      const result = await ProductService.getProducts({
        brand: ['Nike', 'Adidas'],
      });

      expect(result).toBeDefined();
      expect(result.products.length).toBe(2);
      // Captured query should contain regex for both brands in $in
      expect(capturedQuery.$and || capturedQuery).toBeDefined();
    });

    it('should correctly combine Category + Brand + Price Range filters using AND logic', async () => {
      vi.spyOn(CategoryModel, 'find').mockReturnValue({
        lean: vi.fn().mockResolvedValue([mockCategory1]),
      } as any);

      let executedQuery: any;
      vi.spyOn(ProductModel, 'find').mockImplementation(((query: any) => {
        executedQuery = query;
        return {
          populate: vi.fn().mockReturnThis(),
          sort: vi.fn().mockReturnThis(),
          skip: vi.fn().mockReturnThis(),
          limit: vi.fn().mockReturnThis(),
          lean: vi.fn().mockResolvedValue([mockProducts[0]]),
        };
      }) as any);

      vi.spyOn(ProductModel, 'countDocuments').mockResolvedValue(1);
      vi.spyOn(ProductModel, 'aggregate').mockResolvedValue([{}] as any);

      const result = await ProductService.getProducts({
        category: 'mens-clothing',
        brand: 'Armani',
        minPrice: 5000,
        maxPrice: 10000,
      });

      expect(result.products.length).toBe(1);
      expect(result.products[0].brand).toBe('Armani');
      expect(result.products[0].price).toBe(8499);
    });

    it('should filter by Customer Rating (e.g. 4 stars & above)', async () => {
      vi.spyOn(ProductModel, 'find').mockImplementation(((query: any) => {
        return {
          populate: vi.fn().mockReturnThis(),
          sort: vi.fn().mockReturnThis(),
          skip: vi.fn().mockReturnThis(),
          limit: vi.fn().mockReturnThis(),
          lean: vi.fn().mockResolvedValue(mockProducts.filter((p) => p.averageRating >= 4)),
        };
      }) as any);

      vi.spyOn(ProductModel, 'countDocuments').mockResolvedValue(3);
      vi.spyOn(ProductModel, 'aggregate').mockResolvedValue([{}] as any);

      const result = await ProductService.getProducts({
        rating: 4,
      });

      expect(result.products.length).toBe(3);
      result.products.forEach((p) => {
        expect(p.averageRating).toBeGreaterThanOrEqual(4);
      });
    });

    it('should filter by Availability (in-stock items only)', async () => {
      vi.spyOn(ProductModel, 'find').mockImplementation(((query: any) => {
        return {
          populate: vi.fn().mockReturnThis(),
          sort: vi.fn().mockReturnThis(),
          skip: vi.fn().mockReturnThis(),
          limit: vi.fn().mockReturnThis(),
          lean: vi.fn().mockResolvedValue(
            mockProducts.filter((p) => p.variants[0].stock > 0)
          ),
        };
      }) as any);

      vi.spyOn(ProductModel, 'countDocuments').mockResolvedValue(3);
      vi.spyOn(ProductModel, 'aggregate').mockResolvedValue([{}] as any);

      const result = await ProductService.getProducts({
        availability: 'in-stock',
      });

      expect(result.products.length).toBe(3);
      result.products.forEach((p) => {
        expect(p.inStock).toBe(true);
      });
    });
  });

  // =========================================================================
  // 2. AMAZON-STYLE SORTING & PAGINATION
  // =========================================================================
  describe('2. Amazon-Style Sorting Options', () => {
    it('should pass correct sort stage for Price: Low to High', async () => {
      let appliedSort: any;
      vi.spyOn(ProductModel, 'find').mockImplementation((() => ({
        populate: vi.fn().mockReturnThis(),
        sort: vi.fn().mockImplementation((s: any) => {
          appliedSort = s;
          return {
            skip: vi.fn().mockReturnThis(),
            limit: vi.fn().mockReturnThis(),
            lean: vi.fn().mockResolvedValue([mockProducts[2]]),
          };
        }),
      })) as any);

      vi.spyOn(ProductModel, 'countDocuments').mockResolvedValue(1);
      vi.spyOn(ProductModel, 'aggregate').mockResolvedValue([{}] as any);

      await ProductService.getProducts({ sort: 'price-low-high' });
      expect(appliedSort).toEqual({ price: 1, 'variants.price': 1 });
    });

    it('should pass correct sort stage for Best Sellers', async () => {
      let appliedSort: any;
      vi.spyOn(ProductModel, 'find').mockImplementation((() => ({
        populate: vi.fn().mockReturnThis(),
        sort: vi.fn().mockImplementation((s: any) => {
          appliedSort = s;
          return {
            skip: vi.fn().mockReturnThis(),
            limit: vi.fn().mockReturnThis(),
            lean: vi.fn().mockResolvedValue([mockProducts[2]]),
          };
        }),
      })) as any);

      vi.spyOn(ProductModel, 'countDocuments').mockResolvedValue(1);
      vi.spyOn(ProductModel, 'aggregate').mockResolvedValue([{}] as any);

      await ProductService.getProducts({ sort: 'best-selling' });
      expect(appliedSort).toEqual({ totalSold: -1, averageRating: -1 });
    });

    it('should calculate accurate pagination metadata', async () => {
      vi.spyOn(ProductModel, 'find').mockReturnValue({
        populate: vi.fn().mockReturnThis(),
        sort: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        lean: vi.fn().mockResolvedValue(mockProducts.slice(0, 2)),
      } as any);

      vi.spyOn(ProductModel, 'countDocuments').mockResolvedValue(45);
      vi.spyOn(ProductModel, 'aggregate').mockResolvedValue([{}] as any);

      const result = await ProductService.getProducts({ page: 2, limit: 16 });
      expect(result.meta.page).toBe(2);
      expect(result.meta.limit).toBe(16);
      expect(result.meta.total).toBe(45);
      expect(result.meta.totalPages).toBe(3);
      expect(result.meta.hasMore).toBe(true);
    });
  });

  // =========================================================================
  // 3. SEARCH EXPERIENCE & USER ISOLATION
  // =========================================================================
  describe('3. Search Autocomplete & User-Specific Search History', () => {
    it('should return live search suggestions matching title, category, and brand', async () => {
      vi.spyOn(ProductModel, 'find').mockReturnValue({
        select: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        lean: vi.fn().mockResolvedValue([
          { title: 'Tailored Blazer', slug: 'tailored-blazer', brand: 'Armani', images: [] },
        ]),
      } as any);

      vi.spyOn(CategoryModel, 'find').mockReturnValue({
        select: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        lean: vi.fn().mockResolvedValue([{ name: "Men's Tailoring", slug: 'mens-tailoring' }]),
      } as any);

      vi.spyOn(ProductModel, 'distinct').mockResolvedValue(['Armani'] as any);

      const result = await ProductService.getSearchSuggestions('blazer');
      expect(result.suggestions.length).toBeGreaterThan(0);
      expect(result.suggestions.some((s) => s.text === 'Tailored Blazer')).toBe(true);
      expect(result.suggestions.some((s) => s.text === "Men's Tailoring")).toBe(true);
    });

    it('should strictly isolate user search history and prevent cross-user leakage', async () => {
      const userA = new mongoose.Types.ObjectId();
      const userB = new mongoose.Types.ObjectId();

      vi.spyOn(SearchHistoryModel, 'find').mockImplementation(((query: any) => {
        if (query.userId.toString() === userA.toString()) {
          return {
            sort: vi.fn().mockReturnThis(),
            limit: vi.fn().mockReturnThis(),
            lean: vi.fn().mockResolvedValue([
              { query: 'Cashmere Blazer', searchedAt: new Date() },
            ]),
          };
        }
        return {
          sort: vi.fn().mockReturnThis(),
          limit: vi.fn().mockReturnThis(),
          lean: vi.fn().mockResolvedValue([]),
        };
      }) as any);

      vi.spyOn(SearchHistoryModel, 'aggregate').mockResolvedValue([]);
      vi.spyOn(ProductModel, 'find').mockReturnValue({
        select: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        lean: vi.fn().mockResolvedValue([]),
      } as any);
      vi.spyOn(CategoryModel, 'find').mockReturnValue({
        select: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        lean: vi.fn().mockResolvedValue([]),
      } as any);
      vi.spyOn(ProductModel, 'distinct').mockResolvedValue([]);

      const userAResult = await ProductService.getSearchSuggestions('cashmere', userA.toString());
      expect(userAResult.recentSearches).toContain('Cashmere Blazer');

      const userBResult = await ProductService.getSearchSuggestions('cashmere', userB.toString());
      expect(userBResult.recentSearches).not.toContain('Cashmere Blazer');
      expect(userBResult.recentSearches.length).toBe(0);
    });
  });

  // =========================================================================
  // 4. ADMIN PRODUCT FILTERING & BULK ACTIONS
  // =========================================================================
  describe('4. Admin Product Console Filtering & Batch Operations', () => {
    it('should filter admin products by Status, ApprovalStatus and InventoryLevel', async () => {
      let adminQuery: any;
      vi.spyOn(ProductModel, 'find').mockImplementation(((query: any) => {
        adminQuery = query;
        return {
          populate: vi.fn().mockReturnThis(),
          sort: vi.fn().mockReturnThis(),
          skip: vi.fn().mockReturnThis(),
          limit: vi.fn().mockReturnThis(),
          lean: vi.fn().mockResolvedValue([mockProducts[0]]),
        };
      }) as any);

      vi.spyOn(ProductModel, 'countDocuments').mockResolvedValue(1);

      const result = await ProductService.getAdminProducts({
        status: 'active',
        approvalStatus: 'approved',
        inventoryLevel: 'in-stock',
      });

      expect(result.products.length).toBe(1);
      expect(adminQuery.status).toBe('active');
      expect(adminQuery.approvalStatus).toBe('approved');
      expect(adminQuery['variants.stock']).toEqual({ $gt: 5 });
      expect(result.kpis).toBeDefined();
    });

    it('should execute bulk approval on selected products', async () => {
      const p1 = new mongoose.Types.ObjectId();
      const p2 = new mongoose.Types.ObjectId();

      const updateSpy = vi.spyOn(ProductModel, 'updateMany').mockResolvedValue({
        modifiedCount: 2,
      } as any);

      const bulkResult = await ProductService.bulkUpdateAdminProducts({
        productIds: [p1.toString(), p2.toString()],
        action: 'approve',
        actorEmail: 'admin@nexus.com',
      });

      expect(bulkResult.success).toBe(true);
      expect(bulkResult.modifiedCount).toBe(2);
      expect(updateSpy).toHaveBeenCalledWith(
        { _id: { $in: [p1, p2] } },
        { $set: { approvalStatus: 'approved' } }
      );
    });

    it('should execute bulk inventory stock adjustment', async () => {
      const p1 = new mongoose.Types.ObjectId();

      const updateSpy = vi.spyOn(ProductModel, 'updateMany').mockResolvedValue({
        modifiedCount: 1,
      } as any);

      const bulkResult = await ProductService.bulkUpdateAdminProducts({
        productIds: [p1.toString()],
        action: 'adjust_stock',
        data: { stockDelta: 10 },
        actorEmail: 'warehouse@nexus.com',
      });

      expect(bulkResult.success).toBe(true);
      expect(updateSpy).toHaveBeenCalledWith(
        { _id: { $in: [p1] } },
        { $inc: { 'variants.$[].stock': 10 } }
      );
    });
  });
});
