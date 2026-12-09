const mongoose = require('mongoose');

// Curated high-resolution Unsplash image pools for luxury e-commerce by category and angle
const IMAGE_POOLS = {
  "Men's Clothing": {
    front: [
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1598808503746-f34c53b9323e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&q=80&w=800',
    ],
    angle: [
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1534030347209-467a5b0ad3e6?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=800',
    ],
    detail: [
      'https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1520006403909-838d6b92c22e?auto=format&fit=crop&q=80&w=800',
    ],
    lifestyle: [
      'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1480455624313-e29b44bbfde1?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1506634572416-48cdfe530110?auto=format&fit=crop&q=80&w=800',
    ],
  },
  "Women's Clothing": {
    front: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&q=80&w=800',
    ],
    angle: [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&q=80&w=800',
    ],
    detail: [
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=800',
    ],
    lifestyle: [
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800',
    ],
  },
  Accessories: {
    front: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800',
    ],
    angle: [
      'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=800',
    ],
    detail: [
      'https://images.unsplash.com/photo-1622434641406-a158123450f9?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800',
    ],
    lifestyle: [
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=800',
    ],
  },
  Footwear: {
    front: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800',
    ],
    angle: [
      'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=800',
    ],
    detail: [
      'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?auto=format&fit=crop&q=80&w=800',
    ],
    lifestyle: [
      'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&q=80&w=800',
    ],
  },
  'Luxury Living': {
    front: [
      'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&q=80&w=800',
    ],
    angle: [
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=800',
    ],
    detail: [
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800',
    ],
    lifestyle: [
      'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=800',
    ],
  },
};

// Generic fallback pool for electronics, books, home etc.
const GENERIC_POOL = {
  front: [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&q=80&w=800',
  ],
  angle: [
    'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=800',
  ],
  detail: [
    'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&q=80&w=800',
  ],
  lifestyle: [
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&q=80&w=800',
  ],
};

function getCategoryName(product, categoryMap) {
  const catIdStr = product.categoryId ? product.categoryId.toString() : '';
  if (categoryMap.has(catIdStr)) {
    return categoryMap.get(catIdStr);
  }
  const tagsStr = (product.tags || []).join(' ').toLowerCase();
  if (tagsStr.includes("women") || tagsStr.includes("silk") || tagsStr.includes("dress")) return "Women's Clothing";
  if (tagsStr.includes("men") || tagsStr.includes("suit") || tagsStr.includes("blazer")) return "Men's Clothing";
  if (tagsStr.includes("footwear") || tagsStr.includes("shoe") || tagsStr.includes("boot")) return "Footwear";
  if (tagsStr.includes("accessories") || tagsStr.includes("bag") || tagsStr.includes("wallet")) return "Accessories";
  if (tagsStr.includes("living") || tagsStr.includes("home") || tagsStr.includes("bedding")) return "Luxury Living";
  return "Men's Clothing";
}

async function run() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect('mongodb://127.0.0.1:27017/nexus_ecommerce');
  console.log('Connected.');

  const Category = mongoose.model('Category', new mongoose.Schema({ name: String, slug: String }, { strict: false }));
  const Product = mongoose.model('Product', new mongoose.Schema({}, { strict: false }));

  const categories = await Category.find().lean();
  const categoryMap = new Map();
  for (const c of categories) {
    categoryMap.set(c._id.toString(), c.name);
  }
  console.log(`Loaded ${categories.length} categories.`);

  const totalProducts = await Product.countDocuments();
  console.log(`Total products to backfill: ${totalProducts}`);

  const batchSize = 1000;
  let processed = 0;

  const cursor = Product.find({}, { _id: 1, title: 1, categoryId: 1, tags: 1, images: 1 }).lean().cursor({ batchSize });

  let bulkOps = [];

  for await (const product of cursor) {
    processed++;
    const catName = getCategoryName(product, categoryMap);
    const pool = IMAGE_POOLS[catName] || GENERIC_POOL;

    // Existing primary image or pool primary
    const existingPrimary = product.images?.[0]?.url;
    const frontUrl = existingPrimary || pool.front[processed % pool.front.length];
    const angleUrl = pool.angle[(processed * 3) % pool.angle.length];
    const detailUrl = pool.detail[(processed * 5) % pool.detail.length];
    const lifestyleUrl = pool.lifestyle[(processed * 7) % pool.lifestyle.length];

    const newImages = [
      {
        url: frontUrl,
        altText: `${product.title} - Front View`,
        sortOrder: 0,
        isPrimary: true,
      },
      {
        url: angleUrl,
        altText: `${product.title} - 45° Perspective Angle`,
        sortOrder: 1,
        isPrimary: false,
      },
      {
        url: detailUrl,
        altText: `${product.title} - Fabric & Craftsmanship Detail`,
        sortOrder: 2,
        isPrimary: false,
      },
      {
        url: lifestyleUrl,
        altText: `${product.title} - Editorial Lifestyle View`,
        sortOrder: 3,
        isPrimary: false,
      },
    ];

    bulkOps.push({
      updateOne: {
        filter: { _id: product._id },
        update: { $set: { images: newImages } },
      },
    });

    if (bulkOps.length >= batchSize) {
      await Product.bulkWrite(bulkOps, { ordered: false });
      console.log(`Updated ${processed} / ${totalProducts} products with unique carousel galleries...`);
      bulkOps = [];
    }
  }

  if (bulkOps.length > 0) {
    await Product.bulkWrite(bulkOps, { ordered: false });
    console.log(`Updated ${processed} / ${totalProducts} products.`);
  }

  console.log('\n--- VERIFICATION ---');
  const sample = await Product.find().limit(3).lean();
  sample.forEach((p, idx) => {
    console.log(`Sample ${idx + 1}: ${p.title}`);
    console.log(`  Carousel Images (${p.images?.length}):`);
    p.images?.forEach((img, i) => console.log(`    [${i + 1}] ${img.altText} -> ${img.url.substring(0, 60)}...`));
  });

  const singleImageCount = await Product.countDocuments({ 'images.1': { $exists: false } });
  const multiImageCount = await Product.countDocuments({ 'images.3': { $exists: true } });
  console.log(`\nProducts with <= 1 image: ${singleImageCount}`);
  console.log(`Products with 4 full carousel images: ${multiImageCount}`);

  await mongoose.disconnect();
  console.log('Done!');
  process.exit(0);
}

run().catch((err) => {
  console.error('Backfill error:', err);
  process.exit(1);
});
