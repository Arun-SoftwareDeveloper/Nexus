const mongoose = require('mongoose');

async function backfill() {
  await mongoose.connect('mongodb://127.0.0.1:27017/nexus_ecommerce');
  const db = mongoose.connection.db;
  const col = db.collection('products');
  
  // Update documents missing regionalPricing
  const res1 = await col.updateMany(
    { $or: [{ regionalPricing: { $exists: false } }, { regionalPricing: { $size: 0 } }] },
    [{
      $set: {
        regionalPricing: [
          { region: 'Karnataka', price: '$price', currency: 'INR' },
          { region: 'Maharashtra', price: '$price', currency: 'INR' },
          { region: 'Tamil Nadu', price: '$price', currency: 'INR' },
          { region: 'Delhi NCR', price: '$price', currency: 'INR' }
        ]
      }
    }]
  );
  console.log('Updated regionalPricing on docs:', res1.modifiedCount);
  
  // Update documents missing gstRate
  const res2 = await col.updateMany(
    { $or: [{ gstRate: { $exists: false } }, { gstRate: { $nin: [5, 12, 18, 28] } }] },
    { $set: { gstRate: 18 } }
  );
  console.log('Updated gstRate on docs:', res2.modifiedCount);
  
  await mongoose.disconnect();
}

backfill().catch(console.error);
