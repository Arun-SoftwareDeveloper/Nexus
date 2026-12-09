const mongoose = require('mongoose');

async function check() {
  await mongoose.connect('mongodb://127.0.0.1:27017/nexus_ecommerce');
  const db = mongoose.connection.db;

  const total = await db.collection('products').countDocuments();
  const distinctSkus = await db.collection('products').distinct('sku');
  const distinctSlugs = await db.collection('products').distinct('slug');
  console.log('Total Products: ', total);
  console.log('Unique SKUs:    ', distinctSkus.length);
  console.log('Unique Slugs:   ', distinctSlugs.length);

  // Price distribution
  const under199 = await db.collection('products').countDocuments({ price: { $lt: 19900 } });
  const p199_499 = await db.collection('products').countDocuments({ price: { $gte: 19900, $lte: 49900 } });
  const p500_999 = await db.collection('products').countDocuments({ price: { $gt: 49900, $lte: 99900 } });
  const p1000_1999 = await db.collection('products').countDocuments({ price: { $gt: 99900, $lte: 199900 } });
  const p2000_4999 = await db.collection('products').countDocuments({ price: { $gt: 199900, $lte: 499900 } });
  const pAbove5000 = await db.collection('products').countDocuments({ price: { $gt: 499900 } });

  console.log('\n--- Price Brackets (INR) ---');
  console.log('Under ₹199:     ', under199.toLocaleString('en-IN'));
  console.log('₹199 - ₹499:    ', p199_499.toLocaleString('en-IN'));
  console.log('₹500 - ₹999:    ', p500_999.toLocaleString('en-IN'));
  console.log('₹1,000 - ₹1,999:', p1000_1999.toLocaleString('en-IN'));
  console.log('₹2,000 - ₹4,999:', p2000_4999.toLocaleString('en-IN'));
  console.log('₹5,000 & Above: ', pAbove5000.toLocaleString('en-IN'));

  // Department breakdown
  const deptAgg = await db.collection('products').aggregate([
    { $unwind: '$tags' },
    { $match: { tags: { $in: ['fashion', 'electronics', 'home-and-kitchen', 'beauty-and-personal-care', 'sports-and-fitness', 'books-and-stationery', 'daily-essentials'] } } },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]).toArray();

  console.log('\n--- Department Distribution ---');
  deptAgg.forEach(d => console.log(`${d._id.padEnd(26)}: ${d.count.toLocaleString('en-IN')}`));

  await mongoose.disconnect();
}

check().catch(console.error);
