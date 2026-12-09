import { connectToDatabase } from './index';
import { CategoryModel } from './models/Category';
import { ProductModel } from './models/Product';
import { AdminUserModel } from './models/AdminUser';
import { UserModel } from './models/User';
import { OrderModel } from './models/Order';
import { TransactionModel } from './models/Transaction';
import { RefundModel } from './models/Refund';
import { ReturnRequestModel } from './models/ReturnRequest';
import { CouponModel } from './models/Coupon';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

// 8 Major Indian States & Cities
const REGIONS = [
  { state: 'Maharashtra', cities: ['Mumbai', 'Pune', 'Nagpur'], pinCodes: ['400001', '411001', '440001'] },
  { state: 'Karnataka', cities: ['Bengaluru', 'Mysuru', 'Mangaluru'], pinCodes: ['560001', '570001', '575001'] },
  { state: 'Delhi NCR', cities: ['New Delhi', 'Gurugram', 'Noida'], pinCodes: ['110001', '122001', '201301'] },
  { state: 'Tamil Nadu', cities: ['Chennai', 'Coimbatore', 'Madurai'], pinCodes: ['600001', '641001', '625001'] },
  { state: 'Telangana', cities: ['Hyderabad', 'Warangal', 'Nizamabad'], pinCodes: ['500001', '506001', '503001'] },
  { state: 'Gujarat', cities: ['Ahmedabad', 'Surat', 'Vadodara'], pinCodes: ['380001', '395001', '390001'] },
  { state: 'West Bengal', cities: ['Kolkata', 'Howrah', 'Siliguri'], pinCodes: ['700001', '711101', '734001'] },
  { state: 'Kerala', cities: ['Kochi', 'Thiruvananthapuram', 'Kozhikode'], pinCodes: ['682001', '695001', '673001'] },
];

const FIRST_NAMES = [
  'Aarav', 'Ananya', 'Rohan', 'Pooja', 'Vikram', 'Aditi', 'Siddharth', 'Neha',
  'Kabir', 'Rhea', 'Arjun', 'Meera', 'Dev', 'Sneha', 'Karan', 'Tanvi',
  'Aditya', 'Ishaan', 'Diya', 'Varun', 'Shreya', 'Manish', 'Kavya', 'Gaurav',
  'Swati', 'Alok', 'Priyanka', 'Nikhil', 'Simran', 'Harsh', 'Anushka', 'Vivek',
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Patel', 'Reddy', 'Nair', 'Iyer', 'Mehta', 'Gupta',
  'Chopra', 'Malhotra', 'Deshmukh', 'Kulkarni', 'Mukherjee', 'Banerjee', 'Bhattacharya',
  'Joshi', 'Menon', 'Pillai', 'Rao', 'Singhania', 'Kapoor', 'Bhatia', 'Saxena',
];

const CATEGORIES_DATA = [
  { name: "Men's Clothing", slug: 'mens-clothing', description: 'Bespoke tailoring, structured overcoats, and shirts.' },
  { name: "Women's Clothing", slug: 'womens-clothing', description: 'Silk silhouettes, cashmere knitwear, and dresses.' },
  { name: 'Accessories', slug: 'accessories', description: 'Full-grain Italian leather bags, belts, and silk scarves.' },
  { name: 'Footwear', slug: 'footwear', description: 'Goodyear welted shoes, handcrafted Chelsea boots, and sneakers.' },
  { name: 'Luxury Living', slug: 'luxury-living', description: 'Artisanal homeware, pure linen bedding, and throws.' },
];

const FABRICS = [
  'Italian Wool', 'Cashmere Blend', 'Egyptian Cotton', 'Mulberry Silk',
  'Irish Linen', 'Fine Merino', 'Calfskin Leather', 'Velvet Corduroy',
  'Twill Weave', 'Seersucker', 'Double-Faced Wool', 'Organic Supima Cotton'
];

const SILHOUETTES: Record<string, string[]> = {
  "Men's Clothing": [
    'Tailored Blazer', 'Slim-Fit Oxford Shirt', 'Pleated Wool Trousers',
    'Double-Breasted Overcoat', 'Merino Crewneck Sweater', 'Sartorial Tuxedo Jacket',
    'Camp Collar Linen Shirt', 'Chino Trousers', 'Bomber Jacket', 'Grandad Collar Shirt'
  ],
  "Women's Clothing": [
    'Bias-Cut Silk Slip Dress', 'Belted Trench Coat', 'Cashmere Turtleneck',
    'High-Rise Pleated Trousers', 'Double-Breasted Wool Coat', 'Structured Linen Blazer',
    'Ribbed Knit Midi Skirt', 'Poplin Wrap Blouse', 'A-Line Evening Gown', 'Relaxed Wide-Leg Pants'
  ],
  Accessories: [
    'Full-Grain Leather Briefcase', 'Vegetable-Tanned Bifold Wallet', 'Woven Silk Jacquard Tie',
    'Classic Leather Dress Belt', 'Cashmere Fringe Scarf', 'Brass Buckle Weekender Bag'
  ],
  Footwear: [
    'Hand-Burnished Oxford Shoes', 'Calfskin Chelsea Boots', 'Minimalist Suede Loafers',
    'Leather Derby Shoes', 'Monk Strap Dress Shoes', 'Classic Court Sneakers'
  ],
  'Luxury Living': [
    'Pure Washed Linen Duvet Set', 'Hand-Poured Soy Wax Candle', 'Cashmere Cable Throw Blanket',
    'Egyptian Cotton Bath Robe', 'Scented Room Diffuser', 'Velvet Accent Pillow'
  ],
};

const COLORS = [
  'Midnight Navy', 'Charcoal Melange', 'Oatmeal Beige', 'Espresso Brown',
  'Forest Emerald', 'Burgundy Wine', 'Optic White', 'Sable Black',
  'Camel Tan', 'Sage Slate', 'Dusty Rose', 'Cobalt Royal'
];

const BRANDS = ['NEXUS Sartorial', 'Aurelia Cashmere', 'Vanguard Atelier', 'Equinox Heritage', 'Atelier Biella'];

const IMAGES_BY_CATEGORY: Record<string, string[]> = {
  "Men's Clothing": [
    'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=800',
  ],
  "Women's Clothing": [
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=800',
  ],
  Accessories: [
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=800',
  ],
  Footwear: [
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1560343090-f0409e92791a?auto=format&fit=crop&q=80&w=800',
  ],
  'Luxury Living': [
    'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800',
  ],
};

export async function seedDemoPhase19() {
  console.log('================================================================');
  console.log('   NEXUS COMMERCE: PHASE 19 ENTERPRISE DATABASE SEED & RESET   ');
  console.log('================================================================');

  await connectToDatabase();

  // 1. CLEAR COLLECTIONS
  console.log('Step 1: Clearing existing collections for clean seeding...');
  await Promise.all([
    AdminUserModel.deleteMany({}),
    UserModel.deleteMany({}),
    OrderModel.deleteMany({}),
    TransactionModel.deleteMany({}),
    RefundModel.deleteMany({}),
    ReturnRequestModel.deleteMany({}),
    CouponModel.deleteMany({}),
  ]);
  console.log('✓ Cleared Users, AdminUsers, Orders, Transactions, Refunds, Returns, Coupons');

  // Check if categories exist, otherwise seed them
  let categories = await CategoryModel.find({}).lean();
  if (categories.length === 0) {
    console.log('Seeding root categories...');
    const catDocs = await CategoryModel.insertMany(
      CATEGORIES_DATA.map((c, i) => ({
        ...c,
        sortOrder: i + 1,
        isActive: true,
        ancestors: [],
        productCount: 2000,
      }))
    );
    categories = catDocs as any;
  }
  console.log(`✓ Categories available: ${categories.length}`);

  // 2. PRECONFIGURED DEMO ACCOUNTS
  console.log('\nStep 2: Creating Preconfigured Demo Accounts...');

  // A. Customer Demo Account: customer@demo.com / Customer@123
  const customerPasswordHash = await bcrypt.hash('Customer@123', 10);
  const demoCustomer = await UserModel.create({
    email: 'customer@demo.com',
    passwordHash: customerPasswordHash,
    firstName: 'Rahul',
    lastName: 'Verma',
    phone: '9876500001',
    role: 'customer',
    isEmailVerified: true,
    addresses: [
      {
        label: 'Home (Default)',
        fullName: 'Rahul Verma',
        phone: '9876500001',
        addressLine1: '#108, 12th Main Road, HAL 2nd Stage',
        addressLine2: 'Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        pinCode: '560038',
        isDefault: true,
      },
      {
        label: 'Office',
        fullName: 'Rahul Verma',
        phone: '9876500001',
        addressLine1: 'Prestige Tech Park, 4th Floor',
        addressLine2: 'Marathahalli-Sarjapur Outer Ring Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        pinCode: '560103',
        isDefault: false,
      },
    ],
    wishlist: [],
    isActive: true,
    isBlocked: false,
  });
  console.log('✓ Demo Customer seeded: customer@demo.com / Customer@123');

  // B. Admin Demo Account: admin@demo.com / Admin@123
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  await AdminUserModel.create({
    email: 'admin@demo.com',
    passwordHash: adminPasswordHash,
    firstName: 'Aditi',
    lastName: 'Nair',
    role: 'admin',
    permissions: [
      'products:read', 'products:write',
      'inventory:read', 'inventory:write',
      'orders:read', 'orders:write', 'orders:refund',
      'customers:read', 'customers:write',
      'finance:read', 'finance:export',
      'promotions:read', 'promotions:write',
      'analytics:read', 'settings:read',
    ],
    isActive: true,
    isMfaEnabled: false,
  });
  console.log('✓ Demo Admin seeded: admin@demo.com / Admin@123');

  // C. Super Admin Demo Account: superadmin@demo.com / SuperAdmin@123
  const superAdminPasswordHash = await bcrypt.hash('SuperAdmin@123', 10);
  await AdminUserModel.create({
    email: 'superadmin@demo.com',
    passwordHash: superAdminPasswordHash,
    firstName: 'Vikram',
    lastName: 'Sengupta',
    role: 'superadmin',
    permissions: [
      'products:read', 'products:write', 'products:delete',
      'inventory:read', 'inventory:write',
      'orders:read', 'orders:write', 'orders:refund',
      'customers:read', 'customers:write',
      'finance:read', 'finance:export',
      'promotions:read', 'promotions:write',
      'settings:read', 'settings:write',
      'audit:read', 'analytics:read', 'admin:manage',
    ],
    isActive: true,
    isMfaEnabled: false,
  });
  console.log('✓ Demo Super Admin seeded: superadmin@demo.com / SuperAdmin@123');

  // 3. SEED 100+ REALISTIC DEMO CUSTOMERS
  console.log('\nStep 3: Seeding 120 realistic customers across 8 Indian regions...');
  const customerDocs = [];
  const defaultCustomerPassword = await bcrypt.hash('Pass@123', 10);

  for (let i = 1; i <= 120; i++) {
    const fName = FIRST_NAMES[i % FIRST_NAMES.length];
    const lName = LAST_NAMES[(i * 3) % LAST_NAMES.length];
    const region = REGIONS[i % REGIONS.length];
    const city = region.cities[i % region.cities.length];
    const pin = region.pinCodes[i % region.pinCodes.length];

    customerDocs.push({
      email: `customer${i}@nexus-shopper.in`,
      phone: `98${String(10000000 + i).slice(0, 8)}`,
      passwordHash: defaultCustomerPassword,
      firstName: fName,
      lastName: lName,
      role: 'customer',
      isEmailVerified: true,
      addresses: [
        {
          label: 'Home',
          fullName: `${fName} ${lName}`,
          phone: `98${String(10000000 + i).slice(0, 8)}`,
          addressLine1: `#${10 + (i % 90)}, Sector ${1 + (i % 20)}, Heritage Enclave`,
          addressLine2: `Near Central Park, ${city}`,
          city,
          state: region.state,
          country: 'India',
          pinCode: pin,
          isDefault: true,
        },
      ],
      wishlist: [],
      isActive: true,
      isBlocked: false,
      createdAt: new Date(Date.now() - (120 - i) * 24 * 60 * 60 * 1000),
    });
  }
  const insertedCustomers = await UserModel.insertMany(customerDocs);
  console.log(`✓ Seeded ${insertedCustomers.length} realistic customer accounts`);

  // All eligible customer documents for orders (including Rahul Verma)
  const allCustomerPool = [demoCustomer, ...insertedCustomers];

  // 4. VERIFY / SEED 10,000 PRODUCTS
  console.log('\nStep 4: Checking product catalog count...');
  const currentProductCount = await ProductModel.countDocuments();
  if (currentProductCount < 10000) {
    console.log(`Current products: ${currentProductCount}. Seeding catalog to 10,000 with realistic pricing & stock levels...`);
    await ProductModel.deleteMany({});

    const targetCount = 10000;
    const batchSize = 1000;
    const totalBatches = Math.ceil(targetCount / batchSize);
    let insertedTotal = 0;

    for (let batchIdx = 0; batchIdx < totalBatches; batchIdx++) {
      const currentBatchSize = Math.min(batchSize, targetCount - insertedTotal);
      const productsBatch = [];

      for (let i = 0; i < currentBatchSize; i++) {
        const globalIndex = insertedTotal + i + 1;
        const catDoc = categories[globalIndex % categories.length];
        const catName = catDoc.name;

        const fabric = FABRICS[globalIndex % FABRICS.length];
        const silhouettes = SILHOUETTES[catName] || SILHOUETTES["Men's Clothing"];
        const silhouette = silhouettes[(globalIndex * 2) % silhouettes.length];
        const color = COLORS[(globalIndex * 3) % COLORS.length];
        const brand = BRANDS[globalIndex % BRANDS.length];

        const title = `${fabric} ${silhouette} in ${color}`;
        const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${globalIndex}`;

        // Prices between ₹1,499.00 and ₹34,999.00
        const basePriceInINR = 1499 + ((globalIndex * 23) % 28500);
        const discount = (globalIndex % 4 === 0) ? Math.floor(basePriceInINR * 0.15) : 0;
        const finalPriceInINR = basePriceInINR - discount;

        const basePriceInPaise = finalPriceInINR * 100;
        const compareAtPriceInPaise = discount > 0 ? basePriceInINR * 100 : undefined;
        const costPriceInPaise = Math.floor(basePriceInPaise * (0.45 + (globalIndex % 10) * 0.01)); // COGS 45-54%

        const imgPool = IMAGES_BY_CATEGORY[catName] || IMAGES_BY_CATEGORY["Men's Clothing"];
        const primaryImg = imgPool[globalIndex % imgPool.length];
        const secondaryImg = imgPool[(globalIndex + 1) % imgPool.length];
        const tertiaryImg = imgPool[(globalIndex + 2) % imgPool.length];

        const sizeOptions =
          catName === 'Footwear'
            ? ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11']
            : catName === 'Accessories' || catName === 'Luxury Living'
              ? ['One Size']
              : ['S', 'M', 'L', 'XL'];

        // Determine stock levels:
        // ~1% out-of-stock (0 units) for alerts
        // ~3% low-stock (1-4 units) for low-stock warnings
        // Rest healthy stock (10-50 units)
        const variants = sizeOptions.map((sz, vIdx) => {
          let stock = 12 + ((globalIndex + vIdx * 3) % 40);
          if (globalIndex % 100 === 0) {
            stock = 0; // Out of stock
          } else if (globalIndex % 33 === 0) {
            stock = 1 + ((globalIndex + vIdx) % 4); // Low stock (1-4)
          }

          return {
            sku: `NX-${catName.slice(0, 3).toUpperCase()}-${globalIndex}-${sz.replace(/\s+/g, '')}`,
            attributeCombination: { Size: sz, Color: color },
            price: basePriceInPaise,
            compareAtPrice: compareAtPriceInPaise,
            costPrice: costPriceInPaise,
            stock,
            reservedStock: 0,
            isAvailable: stock > 0,
          };
        });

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
          isFeatured: globalIndex % 25 === 0,
          isAvailable: true,
          averageRating: Number((4.1 + ((globalIndex % 9) * 0.1)).toFixed(1)),
          reviewCount: 8 + (globalIndex % 150),
          totalSold: 5 + (globalIndex % 300),
          gstRate: 12,
          brand,
        });
      }

      await ProductModel.insertMany(productsBatch, { ordered: false });
      insertedTotal += currentBatchSize;
      console.log(`Inserted ${insertedTotal} / ${targetCount} products...`);
    }
  }
  const totalCatalogProducts = await ProductModel.countDocuments();
  console.log(`✓ Product catalog verified: ${totalCatalogProducts} products`);

  // Grab a pool of 50 products for order generation
  const sampledProducts = await ProductModel.find({}).limit(60).lean();

  // 5. SEED 500+ REALISTIC ORDERS OVER LAST 90 DAYS
  console.log('\nStep 5: Seeding 550 realistic orders over the last 90 days with linked Transactions, Refunds, and Returns...');
  const orderDocs = [];
  const transactionDocs = [];
  const refundDocs = [];
  const returnDocs = [];

  const now = Date.now();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  // Status distributions:
  // 65% delivered, 15% shipped, 8% processing, 4% pending, 4% cancelled, 4% returned
  const statuses = [
    ...Array(65).fill('delivered'),
    ...Array(15).fill('shipped'),
    ...Array(8).fill('processing'),
    ...Array(4).fill('pending'),
    ...Array(4).fill('cancelled'),
    ...Array(4).fill('returned'),
  ];

  const paymentMethods: Array<'upi' | 'card' | 'netbanking' | 'cod'> = [
    ...Array(48).fill('upi'),
    ...Array(32).fill('card'),
    ...Array(12).fill('netbanking'),
    ...Array(8).fill('cod'),
  ];

  for (let i = 1; i <= 550; i++) {
    const orderNumber = `NX-${String(100000 + i)}`;

    // Order date distribution: more dense recently
    // ~40% in last 30 days, 35% in 31-60 days, 25% in 61-90 days
    let daysAgo: number;
    const bucket = i % 100;
    if (bucket < 45) {
      daysAgo = Math.floor(Math.random() * 30); // Last 30 days
    } else if (bucket < 75) {
      daysAgo = 30 + Math.floor(Math.random() * 30); // 30-60 days ago
    } else {
      daysAgo = 60 + Math.floor(Math.random() * 30); // 60-90 days ago
    }
    const orderDate = new Date(now - daysAgo * ONE_DAY_MS - Math.floor(Math.random() * 86400000));

    // Assign customer: Rahul Verma gets 15 orders scattered across dates
    const customer = (i <= 15) ? demoCustomer : allCustomerPool[i % allCustomerPool.length];
    const customerAddress = customer.addresses[0];

    const orderStatus = statuses[i % statuses.length];
    const pMethod = paymentMethods[i % paymentMethods.length];

    // Pick 1 to 3 items
    const itemCount = 1 + (i % 3);
    const items = [];
    let subtotal = 0;

    for (let j = 0; j < itemCount; j++) {
      const prod = sampledProducts[(i + j * 7) % sampledProducts.length];
      const variant = prod.variants[0];
      const qty = 1 + ((i + j) % 2);
      const unitPrice = variant.price;
      const totalPrice = unitPrice * qty;
      const gstRate = 12;
      const gstAmount = Math.round((totalPrice * gstRate) / (100 + gstRate));

      subtotal += totalPrice;
      items.push({
        productId: prod._id,
        variantId: variant.sku,
        sku: variant.sku,
        title: prod.title,
        image: prod.images[0]?.url || '',
        attributeCombination: variant.attributeCombination,
        quantity: qty,
        unitPrice,
        totalPrice,
        gstRate,
        gstAmount,
        hsnCode: '6203.42',
      });
    }

    const discountAmount = (i % 5 === 0) ? Math.min(Math.round(subtotal * 0.1), 100000) : 0;
    const shippingCharge = subtotal > 99900 ? 0 : 4900;
    const taxTotal = Math.round(subtotal * 0.12);
    const grandTotal = subtotal - discountAmount + shippingCharge;

    let paymentStatus: 'paid' | 'pending' | 'failed' | 'refunded' = 'paid';
    if (orderStatus === 'pending') {
      paymentStatus = 'pending';
    } else if (orderStatus === 'cancelled') {
      paymentStatus = pMethod === 'cod' ? 'pending' : 'refunded';
    } else if (orderStatus === 'returned') {
      paymentStatus = 'refunded';
    }

    // Razorpay IDs
    const razorpayOrderId = pMethod !== 'cod' ? `order_rzp_${orderNumber}` : undefined;
    const razorpayPaymentId = (pMethod !== 'cod' && paymentStatus !== 'pending') ? `pay_rzp_${orderNumber}` : undefined;

    orderDocs.push({
      orderNumber,
      userId: customer._id,
      status: orderStatus,
      items,
      shippingAddress: customerAddress,
      billingAddress: customerAddress,
      couponApplied: discountAmount > 0 ? { code: 'SAVE10', discountAmount } : undefined,
      subtotal,
      discountAmount,
      shippingCharge,
      taxTotal,
      grandTotal,
      paymentMethod: pMethod === 'cod' ? 'cod' : 'razorpay',
      paymentStatus,
      razorpayOrderId,
      razorpayPaymentId,
      awbCode: ['shipped', 'delivered', 'returned'].includes(orderStatus) ? `AWB${88000000 + i}` : undefined,
      courierName: 'BlueDart Express',
      trackingUrl: `https://track.nexus.internal/awb/AWB${88000000 + i}`,
      deliveredAt: orderStatus === 'delivered' ? new Date(orderDate.getTime() + 3 * ONE_DAY_MS) : undefined,
      cancelledAt: orderStatus === 'cancelled' ? new Date(orderDate.getTime() + 6 * 3600000) : undefined,
      cancellationReason: orderStatus === 'cancelled' ? 'Customer requested cancellation prior to dispatch' : undefined,
      createdAt: orderDate,
      updatedAt: orderDate,
    });

    // Linked Transaction Record
    transactionDocs.push({
      transactionId: `TXN-${orderNumber}`,
      orderId: orderNumber,
      orderNumber,
      amountPaise: grandTotal,
      currency: 'INR',
      paymentMethod: pMethod,
      status: paymentStatus === 'paid' ? 'captured' : paymentStatus === 'refunded' ? 'refunded' : paymentStatus === 'pending' ? 'pending' : 'failed',
      gateway: pMethod === 'cod' ? 'cod_manual' : 'razorpay',
      gatewayTransactionId: razorpayPaymentId || `COD-${orderNumber}`,
      createdAt: orderDate,
    });

    // Linked Refund & Return Request records for Returned / Refunded orders
    if (orderStatus === 'returned') {
      refundDocs.push({
        refundNumber: `REF-${orderNumber}`,
        orderId: orderNumber,
        orderNumber,
        amountPaise: grandTotal,
        reason: 'Customer initiated return - Size mismatch after trial',
        status: 'processed',
        gatewayRefundId: `rfnd_${orderNumber}`,
        processedBy: 'SYSTEM_AUTOREFUND',
        processedAt: new Date(orderDate.getTime() + 5 * ONE_DAY_MS),
        createdAt: new Date(orderDate.getTime() + 5 * ONE_DAY_MS),
      });

      returnDocs.push({
        returnNumber: `RET-${orderNumber}`,
        orderId: orderNumber,
        orderNumber,
        userId: customer._id.toString(),
        customerName: `${customer.firstName} ${customer.lastName}`,
        items: items.map((it) => ({
          sku: it.sku,
          title: it.title,
          quantity: it.quantity,
          reason: 'Size too large compared to standard chart',
        })),
        status: 'refunded',
        pickupAwb: `PU-AWB-${orderNumber}`,
        refundAmountPaise: grandTotal,
        createdAt: new Date(orderDate.getTime() + 4 * ONE_DAY_MS),
      });
    } else if (orderStatus === 'cancelled' && paymentStatus === 'refunded') {
      refundDocs.push({
        refundNumber: `REF-CAN-${orderNumber}`,
        orderId: orderNumber,
        orderNumber,
        amountPaise: grandTotal,
        reason: 'Order cancelled by customer before dispatch',
        status: 'processed',
        gatewayRefundId: `rfnd_can_${orderNumber}`,
        processedBy: 'SYSTEM_PRE_DISPATCH',
        processedAt: new Date(orderDate.getTime() + 2 * 3600000),
        createdAt: new Date(orderDate.getTime() + 2 * 3600000),
      });
    }
  }

  await OrderModel.insertMany(orderDocs);
  await TransactionModel.insertMany(transactionDocs);
  await RefundModel.insertMany(refundDocs);
  await ReturnRequestModel.insertMany(returnDocs);

  console.log(`✓ Seeded ${orderDocs.length} realistic orders across 90 days`);
  console.log(`✓ Seeded ${transactionDocs.length} linked transactions`);
  console.log(`✓ Seeded ${refundDocs.length} linked refunds`);
  console.log(`✓ Seeded ${returnDocs.length} linked customer return requests`);

  // 6. PROMOTIONAL COUPONS
  console.log('\nStep 6: Seeding active promotional coupons...');
  await CouponModel.create([
    {
      code: 'SAVE10',
      type: 'percentage',
      value: 10,
      maxDiscountAmount: 100000,
      minCartValue: 99900,
      maxUsage: 5000,
      usedCount: 142,
      startDate: new Date(Date.now() - 60 * ONE_DAY_MS),
      endDate: new Date(Date.now() + 90 * ONE_DAY_MS),
      isActive: true,
    },
    {
      code: 'FIRST500',
      type: 'flat',
      value: 50000,
      minCartValue: 249900,
      maxUsage: 2000,
      usedCount: 84,
      startDate: new Date(Date.now() - 30 * ONE_DAY_MS),
      endDate: new Date(Date.now() + 60 * ONE_DAY_MS),
      isActive: true,
    },
    {
      code: 'NEXUSVIP',
      type: 'percentage',
      value: 20,
      maxDiscountAmount: 300000,
      minCartValue: 499900,
      maxUsage: 1000,
      usedCount: 39,
      startDate: new Date(),
      endDate: new Date(Date.now() + 120 * ONE_DAY_MS),
      isActive: true,
    },
  ]);
  console.log('✓ Coupons seeded: SAVE10 (10%), FIRST500 (₹500 flat), NEXUSVIP (20%)');

  console.log('\n================================================================');
  console.log('   PHASE 19 DATABASE SEEDING COMPLETED SUCCESSFULLY!           ');
  console.log('================================================================');
  console.log('DEMO ACCOUNTS READY:');
  console.log('1. Customer: customer@demo.com    / Customer@123   (Role: customer)');
  console.log('2. Admin:    admin@demo.com       / Admin@123      (Role: admin)');
  console.log('3. Super:    superadmin@demo.com  / SuperAdmin@123 (Role: superadmin)');
  console.log('================================================================');
}

// Allow CLI invocation
if (require.main === module) {
  seedDemoPhase19()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Phase 19 Seed Error:', err);
      process.exit(1);
    });
}
