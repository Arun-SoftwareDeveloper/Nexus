import { connectToDatabase } from './index';
import { CategoryModel } from './models/Category';
import { ProductModel } from './models/Product';
import { AdminUserModel } from './models/AdminUser';
import { UserModel } from './models/User';
import { CouponModel } from './models/Coupon';
import { OrderModel } from './models/Order';
import bcrypt from 'bcryptjs';

export async function seedDatabase() {
  console.log('--- Connecting to database for seeding ---');
  await connectToDatabase();

  // 1. Clear existing seed collections
  await Promise.all([
    CategoryModel.deleteMany({}),
    ProductModel.deleteMany({}),
    AdminUserModel.deleteMany({}),
    UserModel.deleteMany({}),
    CouponModel.deleteMany({}),
    OrderModel.deleteMany({}),
  ]);
  console.log('✓ Cleared previous collections');

  // 2. Seed Categories
  const mensCategory = await CategoryModel.create({
    name: "Men's Clothing",
    slug: 'mens-clothing',
    description: 'Precision tailored suits, unstructured blazers, oxford shirts, and trousers.',
    sortOrder: 1,
    isActive: true,
    ancestors: [],
    productCount: 2,
  });

  const womensCategory = await CategoryModel.create({
    name: "Women's Clothing",
    slug: 'womens-clothing',
    description: 'Bespoke cashmere knitwear, silk blouses, tailored outerwear, and trousers.',
    sortOrder: 2,
    isActive: true,
    ancestors: [],
    productCount: 1,
  });

  const accessoriesCategory = await CategoryModel.create({
    name: 'Accessories',
    slug: 'accessories',
    description: 'Full-grain Italian leather bags, belts, silk pocket squares, and footwear.',
    sortOrder: 3,
    isActive: true,
    ancestors: [],
    productCount: 1,
  });
  console.log('✓ Categories seeded (Men, Women, Accessories)');

  // 3. Seed Products with Configurable Variants
  await ProductModel.create([
    {
      title: 'Double-Breasted Wool-Cashmere Blazer',
      slug: 'double-breasted-wool-cashmere-blazer',
      shortDescription: 'Tailored from a 320gsm double-faced wool-cashmere blend with horn buttons.',
      description:
        'Engineered for effortless versatility. Features half-canvas chest construction, peak lapels, and natural horn fastenings. Sourced from heritage mills in Biella, Italy.',
      status: 'active',
      categoryId: mensCategory._id,
      tags: ['blazer', 'tailoring', 'winter', 'wool'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
          altText: 'Double-Breasted Blazer front view',
          sortOrder: 0,
          isPrimary: true,
        },
      ],
      variants: [
        {
          sku: 'NX-BLZ-NVY-38',
          attributeCombination: { Size: '38', Color: 'Midnight Navy' },
          price: 849900, // ₹8,499.00
          compareAtPrice: 1199900,
          costPrice: 420000,
          stock: 6,
          reservedStock: 0,
          isAvailable: true,
        },
        {
          sku: 'NX-BLZ-NVY-40',
          attributeCombination: { Size: '40', Color: 'Midnight Navy' },
          price: 849900,
          compareAtPrice: 1199900,
          costPrice: 420000,
          stock: 4,
          reservedStock: 0,
          isAvailable: true,
        },
        {
          sku: 'NX-BLZ-NVY-42',
          attributeCombination: { Size: '42', Color: 'Midnight Navy' },
          price: 849900,
          compareAtPrice: 1199900,
          costPrice: 420000,
          stock: 8,
          reservedStock: 0,
          isAvailable: true,
        },
      ],
      attributes: [
        { name: 'Size', values: ['38', '40', '42'] },
        { name: 'Color', values: ['Midnight Navy'] },
      ],
      isFeatured: true,
      isAvailable: true,
      averageRating: 4.9,
      reviewCount: 42,
      totalSold: 18,
      hsn: '6204.32',
      gstRate: 12,
      brand: 'NEXUS',
    },
    {
      title: 'Ribbed Merino Wool Oversized Turtleneck',
      slug: 'ribbed-merino-wool-oversized-turtleneck',
      shortDescription: 'Spun from 100% extra-fine Australian Merino wool.',
      description:
        'Soft, insulating, and exceptionally comfortable against the skin. Features ribbed collar, cuffs, and hem with relaxed dropped shoulders.',
      status: 'active',
      categoryId: womensCategory._id,
      tags: ['knitwear', 'merino', 'sweater', 'winter'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=800',
          altText: 'Merino Wool Turtleneck',
          sortOrder: 0,
          isPrimary: true,
        },
      ],
      variants: [
        {
          sku: 'NX-TRT-OAT-S',
          attributeCombination: { Size: 'S', Color: 'Oatmeal' },
          price: 499900, // ₹4,999.00
          compareAtPrice: 699900,
          costPrice: 210000,
          stock: 10,
          reservedStock: 0,
          isAvailable: true,
        },
        {
          sku: 'NX-TRT-OAT-M',
          attributeCombination: { Size: 'M', Color: 'Oatmeal' },
          price: 499900,
          compareAtPrice: 699900,
          costPrice: 210000,
          stock: 8,
          reservedStock: 0,
          isAvailable: true,
        },
      ],
      attributes: [
        { name: 'Size', values: ['S', 'M'] },
        { name: 'Color', values: ['Oatmeal'] },
      ],
      isFeatured: true,
      isAvailable: true,
      averageRating: 4.8,
      reviewCount: 29,
      totalSold: 35,
      hsn: '6110.11',
      gstRate: 12,
      brand: 'NEXUS',
    },
    {
      title: 'Handcrafted Full-Grain Leather Briefcase',
      slug: 'handcrafted-full-grain-leather-briefcase',
      shortDescription: 'Vegetable-tanned leather with solid brass hardware.',
      description:
        'Designed to carry up to a 16-inch laptop with dedicated compartments for documents, chargers, and writing instruments. Develops a rich natural patina over time.',
      status: 'active',
      categoryId: accessoriesCategory._id,
      tags: ['leather', 'briefcase', 'accessories', 'bags'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800',
          altText: 'Leather Briefcase front view',
          sortOrder: 0,
          isPrimary: true,
        },
      ],
      variants: [
        {
          sku: 'NX-BAG-COG-OS',
          attributeCombination: { Size: 'One Size', Color: 'Cognac Brown' },
          price: 929900, // ₹9,299.00
          compareAtPrice: 1250000,
          costPrice: 450000,
          stock: 3, // Low-stock item
          reservedStock: 0,
          isAvailable: true,
        },
      ],
      attributes: [
        { name: 'Size', values: ['One Size'] },
        { name: 'Color', values: ['Cognac Brown'] },
      ],
      isFeatured: true,
      isAvailable: true,
      averageRating: 5.0,
      reviewCount: 14,
      totalSold: 12,
      hsn: '4202.11',
      gstRate: 18,
      brand: 'NEXUS',
    },
  ]);
  console.log('✓ Products & Variants seeded');

  // 4. Seed SuperAdmin User
  const adminPasswordHash = await bcrypt.hash('AdminPassword2026!', 12);
  await AdminUserModel.create({
    email: 'admin@nexus-store.com',
    passwordHash: adminPasswordHash,
    firstName: 'Super',
    lastName: 'Admin',
    role: 'superadmin',
    permissions: [
      'products:read',
      'products:write',
      'products:delete',
      'inventory:read',
      'inventory:write',
      'orders:read',
      'orders:write',
      'orders:refund',
      'customers:read',
      'customers:write',
      'finance:read',
      'finance:export',
      'promotions:read',
      'promotions:write',
      'settings:read',
      'settings:write',
      'audit:read',
    ],
    isActive: true,
    isMfaEnabled: true,
  });
  console.log('✓ SuperAdmin seeded (admin@nexus-store.com / AdminPassword2026!)');

  // 5. Seed Customer User
  const customerPasswordHash = await bcrypt.hash('CustomerPassword2026!', 12);
  const customerUser = await UserModel.create({
    email: 'priya@example.com',
    passwordHash: customerPasswordHash,
    firstName: 'Priya',
    lastName: 'Sharma',
    phone: '9876543210',
    role: 'customer',
    isEmailVerified: true,
    addresses: [
      {
        label: 'Home',
        fullName: 'Priya Sharma',
        phone: '9876543210',
        addressLine1: '#42, 4th Cross, 100ft Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        pinCode: '560038',
        isDefault: true,
      },
    ],
  });
  console.log('✓ Customer seeded (priya@example.com / CustomerPassword2026!)');

  // 6. Seed Promotional Coupons
  await CouponModel.create([
    {
      code: 'SAVE10',
      type: 'percentage',
      value: 10, // 10%
      maxDiscountAmount: 85000, // ₹850 cap
      minCartValue: 99900, // ₹999 min
      maxUsage: 1000,
      usedCount: 14,
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
    {
      code: 'FIRST100',
      type: 'flat',
      value: 10000, // ₹100 flat
      minCartValue: 49900,
      maxUsage: 500,
      usedCount: 8,
      startDate: new Date(),
      endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  ]);
  console.log('✓ Promotional coupons seeded (SAVE10, FIRST100)');

  // 7. Seed Initial Orders
  await OrderModel.create([
    {
      orderNumber: 'NX-2026-0089',
      userId: customerUser._id,
      status: 'packed',
      items: [
        {
          productId: (await ProductModel.findOne({ slug: 'double-breasted-wool-cashmere-blazer' }))?._id,
          variantId: 'v1',
          sku: 'NX-BLZ-NVY-40',
          title: 'Double-Breasted Wool-Cashmere Blazer',
          image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
          attributeCombination: { Size: '40', Color: 'Midnight Navy' },
          quantity: 1,
          unitPrice: 849900,
          totalPrice: 849900,
          gstRate: 12,
          gstAmount: 91061,
          hsnCode: '6204.32',
        },
      ],
      shippingAddress: customerUser.addresses[0],
      billingAddress: customerUser.addresses[0],
      couponApplied: { code: 'SAVE10', discountAmount: 84990 },
      subtotal: 849900,
      discountAmount: 84990,
      shippingCharge: 0,
      taxTotal: 91061,
      grandTotal: 764910,
      paymentMethod: 'razorpay',
      paymentStatus: 'paid',
      razorpayOrderId: 'order_test_99812',
      razorpayPaymentId: 'pay_test_887123',
      awbCode: 'SR-8839201',
      courierName: 'BlueDart Express',
      statusHistory: [
        { status: 'confirmed', timestamp: new Date(Date.now() - 3600000), actorType: 'system' },
        { status: 'packed', timestamp: new Date(), actorType: 'admin' },
      ],
    },
  ]);
  console.log('✓ Initial orders seeded (NX-2026-0089)');

  console.log('=== DATABASE SEEDING COMPLETED SUCCESSFULLY ===');
}

// Allow direct CLI invocation
if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seeding error:', err);
      process.exit(1);
    });
}
