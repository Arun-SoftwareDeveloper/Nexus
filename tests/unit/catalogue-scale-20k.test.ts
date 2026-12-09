import { describe, it, expect, beforeAll } from 'vitest';
import mongoose from 'mongoose';
import { connectToDatabase, ProductModel, CategoryModel } from '@nexus/db';
import { ProductService, CatalogueImportService } from '@nexus/services';

describe('Phase 20: 20,000+ Unique Products Catalogue, Amazon-Style Discovery & Performance Suite', () => {
  beforeAll(async () => {
    await connectToDatabase();
  });

  describe('1. 20,000+ Unique Products & Identity Integrity', () => {
    it('should verify MongoDB contains at least 20,000 unique product records', async () => {
      const totalCount = await ProductModel.countDocuments();
      expect(totalCount).toBeGreaterThanOrEqual(20000);
    });

    it('should verify 100% unique root SKUs across all products (no duplicates)', async () => {
      const totalCount = await ProductModel.countDocuments();
      const distinctSkus = await ProductModel.distinct('sku');
      expect(distinctSkus.length).toBe(totalCount);
    });

    it('should verify 100% unique slugs across all products', async () => {
      const totalCount = await ProductModel.countDocuments();
      const distinctSlugs = await ProductModel.distinct('slug');
      expect(distinctSlugs.length).toBe(totalCount);
    });
  });

  describe('2. Scalable Category & Department Distribution', () => {
    it('should cover all 7 required shopping departments and 39+ subcategories', async () => {
      const categories = await CategoryModel.find().lean();
      expect(categories.length).toBeGreaterThanOrEqual(39);

      const requiredDepts = [
        'fashion',
        'electronics',
        'home-and-kitchen',
        'beauty-and-personal-care',
        'sports-and-fitness',
        'books-and-stationery',
        'daily-essentials',
      ];

      for (const deptSlug of requiredDepts) {
        const found = categories.some((c: any) => c.slug === deptSlug || c.ancestors?.some((a: any) => a.slug === deptSlug));
        expect(found).toBe(true);
      }
    });

    it('should have products populated across every major department', async () => {
      const requiredDepts = [
        'fashion',
        'electronics',
        'home-and-kitchen',
        'beauty-and-personal-care',
        'sports-and-fitness',
        'books-and-stationery',
        'daily-essentials',
      ];

      for (const deptSlug of requiredDepts) {
        const count = await ProductModel.countDocuments({ tags: deptSlug });
        expect(count).toBeGreaterThan(500);
      }
    });
  });

  describe('3. Affordable and Realistic Indian Pricing & Tax Rules', () => {
    it('should distribute products across all 6 affordable Indian price brackets', async () => {
      const [under199, p199_499, p500_999, p1000_1999, p2000_4999, above5000] = await Promise.all([
        ProductModel.countDocuments({ price: { $lt: 19900 } }),
        ProductModel.countDocuments({ price: { $gte: 19900, $lte: 49900 } }),
        ProductModel.countDocuments({ price: { $gt: 49900, $lte: 99900 } }),
        ProductModel.countDocuments({ price: { $gt: 99900, $lte: 199900 } }),
        ProductModel.countDocuments({ price: { $gt: 199900, $lte: 499900 } }),
        ProductModel.countDocuments({ price: { $gt: 499900 } }),
      ]);

      expect(under199).toBeGreaterThan(0);
      expect(p199_499).toBeGreaterThan(0);
      expect(p500_999).toBeGreaterThan(0);
      expect(p1000_1999).toBeGreaterThan(0);
      expect(p2000_4999).toBeGreaterThan(0);
      expect(above5000).toBeGreaterThan(0);
    });

    it('should verify genuine GST tax rates and MRP comparisons', async () => {
      const sample = await ProductModel.find().limit(25).lean();
      for (const p of sample as any[]) {
        expect([5, 12, 18, 28]).toContain(p.gstRate);
        if (p.compareAtPrice && p.price) {
          expect(p.compareAtPrice).toBeGreaterThanOrEqual(p.price);
        }
        expect(p.regionalPricing?.length).toBeGreaterThanOrEqual(1);
      }
    });
  });

  describe('4. Server-Side Pagination & Faceted Performance', () => {
    it('should paginate exactly requested page size without loading entire collection', async () => {
      const page1_24 = await ProductService.getProducts({ page: 1, limit: 24 });
      expect(page1_24.products.length).toBe(24);
      expect(page1_24.meta.total).toBeGreaterThanOrEqual(20000);
      expect(page1_24.meta.totalPages).toBeGreaterThanOrEqual(800);

      const page1_12 = await ProductService.getProducts({ page: 1, limit: 12 });
      expect(page1_12.products.length).toBe(12);

      const page1_48 = await ProductService.getProducts({ page: 1, limit: 48 });
      expect(page1_48.products.length).toBe(48);

      const page1_60 = await ProductService.getProducts({ page: 1, limit: 60 });
      expect(page1_60.products.length).toBe(60);
    });

    it('should filter by brand and price range combined with indexed speed', async () => {
      const start = Date.now();
      const filtered = await ProductService.getProducts({
        brand: 'Samsung',
        minPrice: 5000,
        maxPrice: 45000,
        sort: 'price_asc',
        limit: 24,
      });
      const duration = Date.now() - start;

      expect(filtered.products.length).toBeGreaterThan(0);
      for (const p of filtered.products) {
        expect(p.brand.toLowerCase()).toBe('samsung');
        expect(p.price).toBeGreaterThanOrEqual(5000);
        expect(p.price).toBeLessThanOrEqual(45000);
      }
      expect(duration).toBeLessThan(1000); // Sub-second indexed response
    });

    it('should sort correctly by price ascending and descending', async () => {
      const asc = await ProductService.getProducts({ sort: 'price_asc', limit: 12 });
      for (let i = 1; i < asc.products.length; i++) {
        expect(asc.products[i].price).toBeGreaterThanOrEqual(asc.products[i - 1].price);
      }

      const desc = await ProductService.getProducts({ sort: 'price_desc', limit: 12 });
      for (let i = 1; i < desc.products.length; i++) {
        expect(desc.products[i].price).toBeLessThanOrEqual(desc.products[i - 1].price);
      }
    });

    it('should execute full-catalogue search across 20,000+ products with relevance matching', async () => {
      const searchRes = await ProductService.getProducts({ search: 'Cotton Shirt', limit: 10 });
      expect(searchRes.products.length).toBeGreaterThan(0);
      const first = searchRes.products[0];
      const titleLower = first.title.toLowerCase();
      expect(titleLower.includes('shirt') || titleLower.includes('cotton')).toBe(true);
    });
  });

  describe('5. Admin Catalogue Summary & Governance', () => {
    it('should generate comprehensive catalog summary report with 20,000+ verification', async () => {
      const summary = await CatalogueImportService.getCatalogSummary();
      expect(summary.totalProducts).toBeGreaterThanOrEqual(20000);
      expect(summary.activeProducts).toBeGreaterThanOrEqual(20000);
      expect(summary.brandsCount).toBeGreaterThan(50);
      expect(summary.hasTwentyThousand).toBe(true);
      expect(summary.categoryBreakdown.length).toBeGreaterThan(5);
    });
  });
});
