import { connectToDatabase, ProductModel, CategoryModel } from '@nexus/db';
import { CacheService } from '@nexus/cache';

export interface ProductFilterQuery {
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  inStock?: boolean;
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'rating';
  page?: number;
  limit?: number;
}

export class ProductService {
  // 1. Get Categories Tree
  static async getCategories() {
    return CacheService.getOrSet('categories:tree', 3600, async () => {
      await connectToDatabase();
      return CategoryModel.find({ isActive: true }).sort({ sortOrder: 1 }).lean();
    });
  }

  // 2. Faceted Product Listing
  static async getProducts(filters: ProductFilterQuery = {}) {
    await connectToDatabase();
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, Math.max(1, filters.limit || 12));
    const skip = (page - 1) * limit;

    // Build Mongoose Query
    const query: Record<string, unknown> = {
      status: 'active',
      isAvailable: true,
    };

    if (filters.categorySlug) {
      const category = await CategoryModel.findOne({ slug: filters.categorySlug });
      if (category) {
        query.categoryId = category._id;
      }
    }

    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};
      if (filters.minPrice !== undefined) priceFilter.$gte = filters.minPrice * 100; // to paise
      if (filters.maxPrice !== undefined) priceFilter.$lte = filters.maxPrice * 100;
      query['variants.price'] = priceFilter;
    }

    // Sort order
    let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
    if (filters.sort === 'price_asc') sortObj = { 'variants.price': 1 };
    if (filters.sort === 'price_desc') sortObj = { 'variants.price': -1 };
    if (filters.sort === 'rating') sortObj = { averageRating: -1 };

    const [products, total] = await Promise.all([
      ProductModel.find(query).sort(sortObj).skip(skip).limit(limit).lean(),
      ProductModel.countDocuments(query),
    ]);

    return {
      products,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    };
  }

  // 3. Product Detail by Slug
  static async getProductBySlug(slug: string) {
    return CacheService.getOrSet(`product:slug:${slug}`, 300, async () => {
      await connectToDatabase();
      const product = await ProductModel.findOne({ slug, status: 'active' })
        .populate('categoryId', 'name slug')
        .lean();
      return product;
    });
  }
}
