import { connectToDatabase } from './index';
import { CategoryModel } from './models/Category';
import { ProductModel } from './models/Product';
import mongoose from 'mongoose';

const CATEGORIES_DATA = [
  {
    name: "Men's Clothing",
    slug: 'mens-clothing',
    description: 'Bespoke tailoring, structured overcoats, fine merino knitwear, and Italian cotton shirts.',
  },
  {
    name: "Women's Clothing",
    slug: 'womens-clothing',
    description: 'Effortless silk silhouettes, tailored outerwear, cashmere layers, and evening dresses.',
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Full-grain Italian leather bags, vegetable-tanned belts, and Mulberry silk scarves.',
  },
  {
    name: 'Footwear',
    slug: 'footwear',
    description: 'Goodyear welted Oxford shoes, handcrafted leather Chelsea boots, and minimalist calfskin sneakers.',
  },
  {
    name: 'Luxury Living',
    slug: 'luxury-living',
    description: 'Artisanal homeware, pure linen bedding, hand-poured botanical candles, and cashmere throws.',
  },
];

const FABRICS = [
  'Italian Wool',
  'Cashmere Blend',
  'Egyptian Cotton',
  'Mulberry Silk',
  'Irish Linen',
  'Fine Merino',
  'Calfskin Leather',
  'Velvet Corduroy',
  'Twill Weave',
  'Seersucker',
  'Double-Faced Wool',
  'Organic Supima Cotton',
];

const SILHOUETTES = {
  "Men's Clothing": [
    'Tailored Blazer',
    'Slim-Fit Oxford Shirt',
    'Pleated Wool Trousers',
    'Double-Breasted Overcoat',
    'Merino Crewneck Sweater',
    'Sartorial Tuxedo Jacket',
    'Camp Collar Linen Shirt',
    'Chino Trousers',
    'Bomber Jacket',
    'Grandad Collar Shirt',
  ],
  "Women's Clothing": [
    'Bias-Cut Silk Slip Dress',
    'Belted Trench Coat',
    'Cashmere Turtleneck',
    'High-Rise Pleated Trousers',
    'Double-Breasted Wool Coat',
    'Structured Linen Blazer',
    'Ribbed Knit Midi Skirt',
    'Poplin Wrap Blouse',
    'A-Line Evening Gown',
    'Relaxed Wide-Leg Pants',
  ],
  Accessories: [
    'Full-Grain Leather Briefcase',
    'Vegetable-Tanned Bifold Wallet',
    'Woven Silk Jacquard Tie',
    'Classic Leather Dress Belt',
    'Cashmere Fringe Scarf',
    'Brass Buckle Weekender Bag',
    'Structured Tote Bag',
    'Leather Passport Holder',
    'Cardholder Wallet',
    'Minimalist Sunglasses',
  ],
  Footwear: [
    'Goodyear Welted Oxford Shoes',
    'Handcrafted Chelsea Boots',
    'Minimalist White Leather Sneakers',
    'Classic Suede Penny Loafers',
    'Monk Strap Leather Shoes',
    'Suede Chukka Boots',
    'Leather Derby Shoes',
    'Formal Dress Loafers',
  ],
  'Luxury Living': [
    'Botanical Scented Candle',
    'Fringed Cashmere Throw',
    'Stone Washed Linen Duvet Set',
    'Ceramic Pour-Over Coffee Dripper',
    'Handmade Marble Catchall Tray',
    'Woven Wool Area Rug',
  ],
};

const BRANDS = [
  'NEXUS Sartorial',
  'Milano Studio',
  'Savile Tailors',
  'Atelier V',
  'Heritage Leatherworks',
  'Tuscan Craft',
  'Nordic Minimal',
  'Couture Privé',
];

const COLORS = [
  'Midnight Navy',
  'Charcoal Grey',
  'Oatmeal Beige',
  'Cognac Brown',
  'Burgundy Crimson',
  'Forest Olive',
  'Classic Black',
  'Ivory White',
  'Camel Tan',
  'Slate Blue',
];

const IMAGES_BY_CATEGORY: Record<string, string[]> = {
  "Men's Clothing": [
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&q=80&w=800',
  ],
  "Women's Clothing": [
    'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
  ],
  Accessories: [
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800',
  ],
  Footwear: [
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&q=80&w=800',
  ],
  'Luxury Living': [
    'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b8?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=800',
  ],
};

export async function seed10kProducts(targetCount = 10000) {
  console.log(`=== STARTING HIGH-PERFORMANCE SEEDING OF ${targetCount} PRODUCTS ===`);
  await connectToDatabase();

  // 1. Ensure categories exist or create them
  const categoryDocs: Record<string, any> = {};
  for (const cat of CATEGORIES_DATA) {
    let doc = await CategoryModel.findOne({ slug: cat.slug });
    if (!doc) {
      doc = await CategoryModel.create({
        ...cat,
        sortOrder: 1,
        isActive: true,
        ancestors: [],
      });
    }
    categoryDocs[cat.name] = doc;
  }
  console.log('✓ Verified master catalog categories');

  // 2. High-speed chunked generation
  const BATCH_SIZE = 500;
  const totalBatches = Math.ceil(targetCount / BATCH_SIZE);

  let insertedTotal = 0;
  const categoryKeys = Object.keys(categoryDocs);

  for (let batchIdx = 0; batchIdx < totalBatches; batchIdx++) {
    const productsBatch = [];
    const currentBatchSize = Math.min(BATCH_SIZE, targetCount - insertedTotal);

    for (let i = 0; i < currentBatchSize; i++) {
      const globalIndex = insertedTotal + i + 1;
      const catName = categoryKeys[globalIndex % categoryKeys.length];
      const catDoc = categoryDocs[catName];
      const silhouettes = SILHOUETTES[catName as keyof typeof SILHOUETTES] || SILHOUETTES["Men's Clothing"];
      const silhouette = silhouettes[globalIndex % silhouettes.length];
      const fabric = FABRICS[globalIndex % FABRICS.length];
      const brand = BRANDS[globalIndex % BRANDS.length];
      const color = COLORS[globalIndex % COLORS.length];

      const title = `${fabric} ${silhouette} in ${color}`;
      const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${globalIndex}`;

      // Prices between ₹1,299.00 and ₹34,999.00 (in paise)
      const basePriceInINR = 1299 + ((globalIndex * 17) % 28700);
      const discount = (globalIndex % 4 === 0) ? Math.floor(basePriceInINR * 0.15) : 0;
      const finalPriceInINR = basePriceInINR - discount;

      const basePriceInPaise = finalPriceInINR * 100;
      const compareAtPriceInPaise = discount > 0 ? basePriceInINR * 100 : undefined;

      const imgPool = IMAGES_BY_CATEGORY[catName] || IMAGES_BY_CATEGORY["Men's Clothing"];
      const primaryImg = imgPool[globalIndex % imgPool.length];
      const secondaryImg = imgPool[(globalIndex + 1) % imgPool.length];
      const tertiaryImg = imgPool[(globalIndex + 2) % imgPool.length];

      // Realistic sizes based on category
      const sizeOptions =
        catName === 'Footwear'
          ? ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11']
          : catName === 'Accessories' || catName === 'Luxury Living'
            ? ['One Size']
            : ['S', 'M', 'L', 'XL'];

      const variants = sizeOptions.map((sz, vIdx) => ({
        sku: `NX-${catName.slice(0, 3).toUpperCase()}-${globalIndex}-${sz.replace(/\s+/g, '')}`,
        attributeCombination: { Size: sz, Color: color },
        price: basePriceInPaise,
        compareAtPrice: compareAtPriceInPaise,
        costPrice: Math.floor(basePriceInPaise * 0.45),
        stock: 5 + ((globalIndex + vIdx) % 35),
        reservedStock: 0,
        isAvailable: true,
      }));

      productsBatch.push({
        title,
        slug,
        shortDescription: `Artisanal ${fabric} crafted with precision for lasting luxury and timeless elegance.`,
        description: `Experience the exceptional touch of pure ${fabric}. Sourced responsibly and designed with immaculate attention to silhouette, durability, and comfort. Features signature ${brand} detailing.`,
        status: 'active',
        categoryId: catDoc._id,
        tags: [catName.toLowerCase(), fabric.toLowerCase(), color.toLowerCase(), brand.toLowerCase()],
        images: [
          {
            url: primaryImg,
            altText: `${title} - Front View`,
            sortOrder: 0,
            isPrimary: true,
          },
          {
            url: secondaryImg,
            altText: `${title} - Perspective Angle`,
            sortOrder: 1,
            isPrimary: false,
          },
          {
            url: tertiaryImg,
            altText: `${title} - Detail View`,
            sortOrder: 2,
            isPrimary: false,
          },
        ],
        variants,
        attributes: [
          { name: 'Size', values: sizeOptions },
          { name: 'Color', values: [color] },
        ],
        isFeatured: globalIndex % 20 === 0,
        isAvailable: true,
        averageRating: Number((4.0 + ((globalIndex % 10) * 0.1)).toFixed(1)),
        reviewCount: 5 + (globalIndex % 180),
        totalSold: (globalIndex * 3) % 450,
        gstRate: 12,
        brand,
      });
    }

    await ProductModel.insertMany(productsBatch, { ordered: false });
    insertedTotal += currentBatchSize;
    console.log(`[Batch ${batchIdx + 1}/${totalBatches}] Inserted ${insertedTotal} / ${targetCount} products...`);
  }

  console.log(`=== SUCCESSFULLY SEEDED ${insertedTotal} PRODUCTS INTO ATLAS MONGODB ===`);
}

// Allow direct CLI invocation
if (require.main === module) {
  seed10kProducts(10000)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('10k Seeding error:', err);
      process.exit(1);
    });
}
