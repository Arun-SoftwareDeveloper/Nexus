import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, ProductModel, CategoryModel } from '@nexus/db';

export const dynamic = 'force-dynamic';

interface SourceProduct {
  title: string;
  description: string;
  category: string;
  brand: string;
  priceINR: number;
  compareAtINR: number;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  tags: string[];
}

const EDITIONS = [
  'Classic Edition',
  'Signature Series',
  'Atelier Select',
  'Studio Line',
  'Pro Edition',
  'Essential Pack',
  'Heritage Cut',
  'Prime Reserve',
  'Urban Fit',
  'Deluxe Variant',
  'Limited Run',
  'Craftsman Series',
  'Modern Fit',
  'Executive Grade',
  'Everyday Edition',
];

const FINISHES = [
  'Midnight Black',
  'Ivory White',
  'Slate Grey',
  'Deep Navy',
  'Olive Sage',
  'Espresso Brown',
  'Sandstone',
  'Burgundy',
  'Cobalt Blue',
  'Charcoal',
];

function mapCategoryToDepartment(cat: string): { department: string; displayCategory: string } {
  const c = cat.toLowerCase();
  if (
    c.includes('shirt') ||
    c.includes('dress') ||
    c.includes('top') ||
    c.includes('clothing') ||
    c.includes('shoe') ||
    c.includes('watch') ||
    c.includes('bag') ||
    c.includes('jewel') ||
    c.includes('sunglass')
  ) {
    return { department: 'Fashion', displayCategory: cat.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) };
  }
  if (
    c.includes('phone') ||
    c.includes('laptop') ||
    c.includes('tablet') ||
    c.includes('electronic') ||
    c.includes('mobile')
  ) {
    return { department: 'Electronics', displayCategory: cat.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) };
  }
  if (c.includes('furniture') || c.includes('home') || c.includes('kitchen')) {
    return { department: 'Home & Kitchen', displayCategory: cat.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) };
  }
  if (c.includes('beauty') || c.includes('skin') || c.includes('fragrance')) {
    return { department: 'Beauty & Personal Care', displayCategory: cat.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) };
  }
  if (c.includes('sport')) {
    return { department: 'Sports & Fitness', displayCategory: cat.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) };
  }
  if (c.includes('grocer')) {
    return { department: 'Grocery & Essentials', displayCategory: 'Grocery & Essentials' };
  }
  return { department: 'Lifestyle & More', displayCategory: cat.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()) };
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function fetchOpenSourceProducts(): Promise<SourceProduct[]> {
  const results: SourceProduct[] = [];
  const seenTitles = new Set<string>();

  // 1. DummyJSON (~194 real products with exact matched thumbnails & images)
  try {
    const res = await fetch('https://dummyjson.com/products?limit=0', {
      signal: AbortSignal.timeout(15000),
    });
    if (res.ok) {
      const json = await res.json();
      const list = Array.isArray(json.products) ? json.products : [];
      for (const p of list) {
        const title = String(p.title || '').trim();
        const key = title.toLowerCase();
        if (!title || seenTitles.has(key)) continue;

        const imgs = Array.isArray(p.images) && p.images.length > 0
          ? p.images.filter((u: any) => typeof u === 'string' && u.startsWith('http'))
          : p.thumbnail
            ? [p.thumbnail]
            : [];

        if (imgs.length === 0) continue;
        seenTitles.add(key);

        const priceUSD = Number(p.price) || 29;
        const priceINR = Math.max(199, Math.round(priceUSD * 84));
        const discountPct = Number(p.discountPercentage) || 10;
        const compareAtINR = Math.round(priceINR / (1 - Math.min(discountPct, 60) / 100));

        results.push({
          title,
          description: String(p.description || title),
          category: String(p.category || 'general'),
          brand: String(p.brand || 'NEXUS Select'),
          priceINR,
          compareAtINR,
          images: imgs,
          rating: Number(p.rating) || 4.4,
          reviewCount: Array.isArray(p.reviews) ? p.reviews.length * 12 + 18 : 36,
          stock: Number(p.stock) > 0 ? Number(p.stock) : 25,
          tags: Array.isArray(p.tags) ? p.tags : [String(p.category || 'featured')],
        });
      }
    }
  } catch (err: any) {
    console.warn('[OpenSource Import] DummyJSON fetch warning:', err.message);
  }

  // 2. FakeStoreAPI (20 real products with exact matched images)
  try {
    const res = await fetch('https://fakestoreapi.com/products', {
      signal: AbortSignal.timeout(12000),
    });
    if (res.ok) {
      const list = await res.json();
      if (Array.isArray(list)) {
        for (const p of list) {
          const title = String(p.title || '').trim();
          const key = title.toLowerCase();
          if (!title || seenTitles.has(key) || !p.image) continue;
          seenTitles.add(key);

          const priceINR = Math.max(249, Math.round((Number(p.price) || 25) * 84));
          results.push({
            title,
            description: String(p.description || title),
            category: String(p.category || 'fashion'),
            brand: 'NEXUS Curated',
            priceINR,
            compareAtINR: Math.round(priceINR * 1.25),
            images: [String(p.image)],
            rating: Number(p.rating?.rate) || 4.3,
            reviewCount: Number(p.rating?.count) || 45,
            stock: 30,
            tags: [String(p.category || 'curated')],
          });
        }
      }
    }
  } catch (err: any) {
    console.warn('[OpenSource Import] FakeStoreAPI fetch warning:', err.message);
  }

  return results;
}

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  try {
    const body = await req.json().catch(() => ({}));
    const targetCount = Math.min(Math.max(Number(body.targetCount) || 30000, 100), 30000);
    const clearExisting = body.clearExisting !== false;

    await connectToDatabase();

    // 1. Fetch verified open-source product JSONs
    const sourceProducts = await fetchOpenSourceProducts();
    if (sourceProducts.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Could not reach open-source product APIs (DummyJSON / FakeStoreAPI). Check internet access.',
        },
        { status: 502 }
      );
    }

    // 2. Clear old mismatched/duplicate database collections if requested
    if (clearExisting) {
      await Promise.all([ProductModel.deleteMany({}), CategoryModel.deleteMany({})]);
    }

    // 3. Create clean Category documents mapped from the real open-source categories
    const categoryIdMap = new Map<string, any>();
    const uniqueCats = Array.from(new Set(sourceProducts.map((p) => p.category)));

    for (const rawCat of uniqueCats) {
      const { displayCategory } = mapCategoryToDepartment(rawCat);
      const catSlug = slugify(rawCat);
      const catDoc = await CategoryModel.findOneAndUpdate(
        { slug: catSlug },
        {
          name: displayCategory,
          slug: catSlug,
          description: `Curated ${displayCategory} collection`,
          isActive: true,
        },
        { upsert: true, new: true }
      );
      categoryIdMap.set(rawCat, catDoc._id);
    }

    // 4. Generate up to 30,000 products interleaving across all unique source items
    // Every derived item strictly preserves the exact matching images + category of its source template
    const BATCH_SIZE = 1000;
    let totalInserted = 0;
    const totalTemplates = sourceProducts.length;

    for (let offset = 0; offset < targetCount; offset += BATCH_SIZE) {
      const batchEnd = Math.min(offset + BATCH_SIZE, targetCount);
      const docs: any[] = [];

      for (let idx = offset; idx < batchEnd; idx++) {
        const src = sourceProducts[idx % totalTemplates];
        const cycle = Math.floor(idx / totalTemplates);

        // First cycle = exact pure open-source products; subsequent cycles = distinct edition/finish variants
        const edition = EDITIONS[cycle % EDITIONS.length];
        const finish = FINISHES[(cycle + idx) % FINISHES.length];
        const title =
          cycle === 0
            ? src.title
            : `${src.title} — ${finish} (${edition} #${cycle})`;

        const slug = `${slugify(src.title)}-${idx + 1}`;
        const sku = `NX-${slugify(src.category).slice(0, 4).toUpperCase()}-${String(idx + 1).padStart(5, '0')}`;

        // Slight realistic price variation for editions while preserving base pricing
        const priceFactor = cycle === 0 ? 1 : 0.94 + ((idx % 13) * 0.01);
        const priceINR = Math.round(src.priceINR * priceFactor);
        const compareAtINR = Math.round(src.compareAtINR * priceFactor);
        const pricePaise = priceINR * 100;
        const compareAtPaise = compareAtINR * 100;

        const isFashion = mapCategoryToDepartment(src.category).department === 'Fashion';
        const sizes = isFashion ? ['S', 'M', 'L', 'XL'] : ['Standard'];

        docs.push({
          title,
          slug,
          shortDescription: src.description.slice(0, 140),
          description: src.description,
          categoryId: categoryIdMap.get(src.category),
          brand: src.brand,
          tags: src.tags,
          images: src.images.map((url, imgIdx) => ({
            url,
            alt: title,
            isPrimary: imgIdx === 0,
            sortOrder: imgIdx,
          })),
          variants: sizes.map((sz, sIdx) => ({
            sku: sIdx === 0 ? sku : `${sku}-${sz}`,
            size: sz,
            color: finish,
            price: pricePaise,
            compareAtPrice: compareAtPaise,
            stock: Math.max(5, (src.stock + idx) % 60),
            images: src.images.slice(0, 2),
          })),
          averageRating: Number(Math.min(5, Math.max(3.8, src.rating)).toFixed(1)),
          reviewCount: src.reviewCount + (idx % 25),
          totalSold: cycle === 0 ? 85 + (idx % 40) : (idx % 75),
          isFeatured: cycle === 0 && idx < 24,
          isActive: true,
          status: 'active',
        });
      }

      const inserted = await ProductModel.insertMany(docs, { ordered: false }).catch((e: any) => {
        return e.insertedDocs || [];
      });
      totalInserted += Array.isArray(inserted) ? inserted.length : docs.length;
    }

    // Ensure indexes are built for fast server-side pagination & search
    await ProductModel.syncIndexes().catch(() => {});

    return NextResponse.json({
      success: true,
      data: {
        sourceTemplatesFetched: sourceProducts.length,
        totalInserted,
        categoriesCreated: uniqueCats.length,
        durationMs: Date.now() - startTime,
      },
    });
  } catch (err: any) {
    console.error('[OpenSource 30k Import Error]:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to import open-source catalogue' },
      { status: 500 }
    );
  }
}
