const mongoose = require('mongoose');

async function fixSkus() {
  await mongoose.connect('mongodb://127.0.0.1:27017/nexus_ecommerce');
  const db = mongoose.connection.db;
  const productsCol = db.collection('products');

  console.log('Validating and ensuring 100% unique root SKUs for all products...');

  const cursor = productsCol.find({}, { projection: { _id: 1, sku: 1, variants: 1, tags: 1 } });
  const seenSkus = new Set();
  const bulkOps = [];
  let seq = 1;

  while (await cursor.hasNext()) {
    const doc = await cursor.next();
    let currentSku = doc.sku || doc.variants?.[0]?.sku;

    if (!currentSku || seenSkus.has(currentSku)) {
      const tag = doc.tags?.[0] ? doc.tags[0].substring(0, 3).toUpperCase() : 'GEN';
      currentSku = `NX-${tag}-${seq.toString().padStart(7, '0')}`;
    }

    seenSkus.add(currentSku);

    bulkOps.push({
      updateOne: {
        filter: { _id: doc._id },
        update: {
          $set: {
            sku: currentSku,
            'variants.0.sku': `${currentSku}-STD`,
          },
        },
      },
    });

    seq++;

    if (bulkOps.length >= 2000) {
      await productsCol.bulkWrite(bulkOps, { ordered: false });
      bulkOps.length = 0;
    }
  }

  if (bulkOps.length > 0) {
    await productsCol.bulkWrite(bulkOps, { ordered: false });
  }

  const total = await productsCol.countDocuments();
  const distinctSkus = await productsCol.distinct('sku');
  const distinctSlugs = await productsCol.distinct('slug');

  console.log(`\nVerification:`);
  console.log(`Total Products: ${total}`);
  console.log(`Unique SKUs:    ${distinctSkus.length}`);
  console.log(`Unique Slugs:   ${distinctSlugs.length}`);
  console.log(`100% Unique SKU & Identity Constraint: ${distinctSkus.length === total ? 'VERIFIED PASSED' : 'FAILED'}`);

  await mongoose.disconnect();
}

fixSkus().catch(console.error);
