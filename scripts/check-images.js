const mongoose = require('mongoose');

async function run() {
  await mongoose.connect('mongodb://127.0.0.1:27017/nexus_ecommerce');
  const Product = mongoose.model('Product', new mongoose.Schema({}, { strict: false }));
  
  const sample = await Product.find().limit(5).lean();
  sample.forEach((p, i) => {
    console.log(`Product ${i}: ${p.title} | Images count: ${p.images ? p.images.length : 0}`);
    if (p.images) {
      console.log('  Image URLs:', p.images.map(img => img.url));
    }
  });

  const singleImageCount = await Product.countDocuments({ 'images.1': { $exists: false } });
  const multiImageCount = await Product.countDocuments({ 'images.1': { $exists: true } });
  console.log('Products with <= 1 image:', singleImageCount);
  console.log('Products with >= 2 carousel images:', multiImageCount);

  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
