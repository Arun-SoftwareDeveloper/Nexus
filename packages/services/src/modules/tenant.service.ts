import {
  connectToDatabase,
  TenantModel,
  TenantSettingsModel,
  TenantBrandModel,
  TenantUserModel,
  TenantRoleModel,
  TenantPermissionModel,
  TenantProductModel,
  TenantCategoryModel,
  TenantInventoryModel,
  TenantOrderModel,
  TenantWarehouseModel,
  TenantCampaignModel,
  TenantAuditLogModel,
  TenantSubscriptionModel,
  TenantApprovalModel,
  AdminUserModel,
  ProductModel,
  ITenant,
} from '@nexus/db';
import { AuthUtils } from '@nexus/auth-utils';
import {
  TenantType,
  TenantStatus,
  TenantSubscriptionTier,
  TenantContext,
  TenantSummaryRecord,
} from '@nexus/types';
import crypto from 'crypto';

export class TenantService {
  /**
   * Asserts tenant access and enforces strict cross-tenant isolation.
   * Super Admins belonging to 'nexus' platform owner can access any tenant.
   * Brand tenant users can ONLY access their own tenantId.
   */
  static assertTenantAccess(
    user: { tenantId?: string; role?: string; isOwner?: boolean; tenantRole?: string } | null,
    targetTenantId: string
  ): void {
    if (!user) {
      throw new Error('Unauthorized: Authentication required.');
    }

    const cleanTarget = targetTenantId.toLowerCase().trim();
    const userTenant = (user.tenantId || 'nexus').toLowerCase().trim();
    const isPlatformOwner =
      userTenant === 'nexus' &&
      (user.role === 'superadmin' || user.isOwner || user.tenantRole === 'PLATFORM_SUPER_ADMIN');

    if (isPlatformOwner) {
      return; // Platform Super Admin has cross-tenant administration authority
    }

    if (userTenant !== cleanTarget) {
      throw new Error(`Forbidden: Tenant isolation violation. Cannot access tenant '${targetTenantId}'.`);
    }
  }

  /**
   * Resolves the current tenant context and user permissions
   */
  static async resolveTenantContext(
    tenantId: string,
    user: any
  ): Promise<TenantContext> {
    await connectToDatabase();
    this.assertTenantAccess(user, tenantId);

    const tenant = await TenantModel.findOne({ tenantId: tenantId.toLowerCase().trim() }).lean<any>();
    if (!tenant) {
      throw new Error(`Tenant '${tenantId}' not found.`);
    }

    if (tenant.status !== 'ACTIVE' && user.role !== 'superadmin') {
      throw new Error(`Tenant workspace is currently ${tenant.status}. Access restricted.`);
    }

    const isPlatformOwner = tenant.type === 'PLATFORM_OWNER' || tenant.tenantId === 'nexus';

    // Resolve user's permissions
    let permissions: string[] = [];
    if (user.role === 'superadmin') {
      permissions = ['*'];
    } else if (user.tenantRole) {
      const roleDoc = await TenantRoleModel.findOne({
        $or: [{ tenantId: tenant.tenantId, roleId: user.tenantRole }, { roleId: user.tenantRole }],
      }).lean<any>();
      permissions = roleDoc?.permissions || user.permissions || [];
    } else {
      permissions = user.permissions || [];
    }

    return {
      tenantId: tenant.tenantId,
      tenantSlug: tenant.slug,
      tenantName: tenant.name,
      isPlatformOwner,
      role: user.tenantRole || user.role || 'VIEWER',
      permissions,
      allowedModules: tenant.modules || [
        'dashboard',
        'products',
        'inventory',
        'orders',
        'marketing',
        'reports',
        'team',
        'settings',
        'approvals',
      ],
    };
  }

  /**
   * 1. Onboard a New Tenant (Nexus Platform Owner Action)
   */
  static async onboardTenant(
    data: {
      tenantId: string;
      name: string;
      slug?: string;
      type?: TenantType;
      ownerEmail: string;
      ownerName: string;
      ownerPassword?: string;
      businessRegistrationNumber?: string;
      gstNumber?: string;
      supportEmail?: string;
      supportPhone?: string;
      website?: string;
      subscriptionTier?: TenantSubscriptionTier;
      modules?: string[];
      brandColors?: { primary: string; secondary: string; accent: string };
    },
    adminUser: any
  ): Promise<{ success: boolean; tenant: ITenant; ownerCredentials: { email: string } }> {
    await connectToDatabase();

    // Verify Platform Admin rights
    if (adminUser.role !== 'superadmin' && !adminUser.isOwner) {
      throw new Error('Only Platform Super Admins can onboard new tenants.');
    }

    const cleanTenantId = data.tenantId.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
    const cleanSlug = (data.slug || cleanTenantId).toLowerCase().trim();

    const existingTenant = await TenantModel.findOne({
      $or: [{ tenantId: cleanTenantId }, { slug: cleanSlug }],
    });
    if (existingTenant) {
      throw new Error(`Tenant with ID '${cleanTenantId}' or slug '${cleanSlug}' already exists.`);
    }

    const modules = data.modules || [
      'dashboard',
      'products',
      'inventory',
      'orders',
      'marketing',
      'reports',
      'team',
      'settings',
      'approvals',
    ];

    // 1. Create Tenant Record
    const tenant = await TenantModel.create({
      tenantId: cleanTenantId,
      name: data.name.trim(),
      slug: cleanSlug,
      type: data.type || 'BRAND_RETAILER',
      status: 'ACTIVE',
      ownerEmail: data.ownerEmail.toLowerCase().trim(),
      ownerName: data.ownerName.trim(),
      businessRegistrationNumber: data.businessRegistrationNumber,
      gstNumber: data.gstNumber,
      supportEmail: data.supportEmail,
      supportPhone: data.supportPhone,
      website: data.website,
      subscriptionTier: data.subscriptionTier || 'GROWTH',
      modules,
      onboardedBy: adminUser.email,
      approvedBy: adminUser.email,
      approvedAt: new Date(),
    });

    // 2. Initialize Tenant Settings & Branding
    await TenantSettingsModel.create({
      tenantId: cleanTenantId,
      branding: {
        storeName: data.name.trim(),
        brandColors: {
          primary: data.brandColors?.primary || '#162846',
          secondary: data.brandColors?.secondary || '#2A426E',
          accent: data.brandColors?.accent || '#C99A45',
          sidebarBg: '#1A1A2E',
          sidebarText: '#FFFFFF',
        },
      },
      regional: {
        currency: 'INR',
        supportedLanguages: ['en', 'hi', 'ta', 'te'],
        defaultLanguage: 'en',
        timeZone: 'Asia/Kolkata',
        country: 'India',
      },
      features: {
        autoApproveProducts: false,
        enableMarketplaceSync: true,
        enableCustomerCoupons: true,
        enableTryOn: true,
        requireTwoFactorForAdmin: false,
      },
      notificationPreferences: {
        emailAlerts: true,
        lowStockThreshold: 10,
      },
    });

    // 3. Create Tenant Brand Registry
    const brandId = `BRD-${cleanTenantId.toUpperCase()}`;
    await TenantBrandModel.create({
      tenantId: cleanTenantId,
      brandId,
      name: data.name.trim(),
      slug: cleanSlug,
      isVerified: true,
      approvalStatus: 'APPROVED',
      approvedBy: adminUser.email,
      approvedAt: new Date(),
    });

    // 4. Create Standard Tenant Roles
    await this.seedDefaultTenantRoles(cleanTenantId);

    // 5. Create Tenant Owner Account
    const defaultPassword = data.ownerPassword || 'Tenant@123';
    const passwordHash = await AuthUtils.hashPassword(defaultPassword);
    const userId = `USR-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

    await TenantUserModel.create({
      tenantId: cleanTenantId,
      userId,
      email: data.ownerEmail.toLowerCase().trim(),
      passwordHash,
      firstName: data.ownerName.split(' ')[0] || data.ownerName,
      lastName: data.ownerName.split(' ').slice(1).join(' ') || 'Admin',
      roleId: 'ROLE_TENANT_OWNER',
      customPermissions: ['*'],
      isActive: true,
      isOwner: true,
      isEmailVerified: true,
      approvalStatus: 'APPROVED',
      invitedBy: adminUser.email,
    });

    // Also register in AdminUserModel for global authentication
    const existingAdmin = await AdminUserModel.findOne({ email: data.ownerEmail.toLowerCase().trim() });
    if (!existingAdmin) {
      await AdminUserModel.create({
        email: data.ownerEmail.toLowerCase().trim(),
        passwordHash,
        firstName: data.ownerName.split(' ')[0] || data.ownerName,
        lastName: data.ownerName.split(' ').slice(1).join(' ') || 'Admin',
        role: 'admin',
        permissions: ['products:read', 'products:write', 'inventory:read', 'inventory:write', 'orders:read', 'orders:write'],
        isActive: true,
        approvalStatus: 'APPROVED',
        isOwner: false,
        tenantId: cleanTenantId,
        tenantRole: 'TENANT_OWNER',
      });
    }

    // 6. Create Tenant Subscription
    await TenantSubscriptionModel.create({
      tenantId: cleanTenantId,
      subscriptionId: `SUB-${cleanTenantId.toUpperCase()}-${Date.now()}`,
      plan: data.subscriptionTier || 'GROWTH',
      status: 'ACTIVE',
      pricePaise: 499900,
      maxProducts: 10000,
      maxMonthlyOrders: 50000,
      maxTeamMembers: 30,
    });

    // 7. Audit Log
    await TenantAuditLogModel.create({
      tenantId: cleanTenantId,
      action: 'TENANT_ONBOARDED',
      module: 'tenants',
      actorEmail: adminUser.email,
      actorRole: adminUser.role,
      status: 'SUCCESS',
      notes: `Tenant ${data.name} (${cleanTenantId}) onboarded successfully.`,
      timestamp: new Date(),
    });

    return {
      success: true,
      tenant,
      ownerCredentials: { email: data.ownerEmail },
    };
  }

  /**
   * Seeds standard system roles for a tenant
   */
  static async seedDefaultTenantRoles(tenantId: string): Promise<void> {
    const defaultRoles = [
      {
        roleId: 'ROLE_TENANT_OWNER',
        roleName: 'Tenant Owner',
        description: 'Complete administrative ownership of the tenant workspace.',
        permissions: [
          'products:view', 'products:create', 'products:edit', 'products:delete', 'products:publish',
          'inventory:view', 'inventory:edit',
          'orders:view', 'orders:edit',
          'marketing:view', 'marketing:create', 'marketing:edit',
          'reports:view', 'reports:export',
          'team:manage_users', 'settings:edit', 'approvals:approve',
        ],
        allowedModules: ['dashboard', 'products', 'inventory', 'orders', 'marketing', 'reports', 'team', 'settings', 'approvals'],
      },
      {
        roleId: 'ROLE_TENANT_ADMIN',
        roleName: 'Tenant Admin',
        description: 'Authorized management of products, inventory, orders, and promotions.',
        permissions: [
          'products:view', 'products:create', 'products:edit',
          'inventory:view', 'inventory:edit',
          'orders:view', 'orders:edit',
          'marketing:view', 'marketing:create',
          'reports:view', 'reports:export',
          'team:manage_users',
        ],
        allowedModules: ['dashboard', 'products', 'inventory', 'orders', 'marketing', 'reports', 'team'],
      },
      {
        roleId: 'ROLE_PRODUCT_MANAGER',
        roleName: 'Product Manager',
        description: 'Catalog management, product creation, variant configuration, and bulk uploads.',
        permissions: [
          'products:view', 'products:create', 'products:edit', 'products:publish',
        ],
        allowedModules: ['dashboard', 'products'],
      },
      {
        roleId: 'ROLE_INVENTORY_MANAGER',
        roleName: 'Inventory Manager',
        description: 'Stock level tracking, warehouse allocations, and replenishment requests.',
        permissions: [
          'inventory:view', 'inventory:edit', 'inventory:create',
        ],
        allowedModules: ['dashboard', 'inventory'],
      },
      {
        roleId: 'ROLE_ORDER_MANAGER',
        roleName: 'Order Manager',
        description: 'Order processing, fulfillment tracking, returns, and refund dispatch.',
        permissions: [
          'orders:view', 'orders:edit',
        ],
        allowedModules: ['dashboard', 'orders'],
      },
      {
        roleId: 'ROLE_MARKETING_MANAGER',
        roleName: 'Marketing Manager',
        description: 'Promotional campaigns, coupons, and conversion tracking.',
        permissions: [
          'marketing:view', 'marketing:create', 'marketing:edit',
        ],
        allowedModules: ['dashboard', 'marketing'],
      },
      {
        roleId: 'ROLE_ANALYST',
        roleName: 'Analyst',
        description: 'Read-only access to sales, product, and inventory performance reports.',
        permissions: [
          'reports:view', 'reports:export',
        ],
        allowedModules: ['dashboard', 'reports'],
      },
      {
        roleId: 'ROLE_PRODUCT_EDITOR',
        roleName: 'Product Editor',
        description: 'Draft and edit products subject to approval.',
        permissions: [
          'products:view', 'products:create', 'products:edit',
        ],
        allowedModules: ['products'],
      },
      {
        roleId: 'ROLE_VIEWER',
        roleName: 'Viewer',
        description: 'Read-only visibility of permitted modules.',
        permissions: [
          'products:view', 'orders:view',
        ],
        allowedModules: ['products', 'orders'],
      },
    ];

    for (const r of defaultRoles) {
      await TenantRoleModel.updateOne(
        { tenantId, roleId: r.roleId },
        { ...r, tenantId, isSystemDefault: true },
        { upsert: true }
      );
    }
  }

  /**
   * 2. Platform Owner: List all Tenants with Real-Time Aggregated Metrics
   */
  static async getAllTenants(
    filters: { search?: string; status?: string; type?: string } = {},
    adminUser: any
  ): Promise<TenantSummaryRecord[]> {
    await connectToDatabase();
    if (adminUser.role !== 'superadmin' && !adminUser.isOwner) {
      throw new Error('Access denied: Platform Super Admin privilege required.');
    }

    const query: any = {};
    if (filters.status) query.status = filters.status;
    if (filters.type) query.type = filters.type;
    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { tenantId: { $regex: filters.search, $options: 'i' } },
        { ownerEmail: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const tenants = await TenantModel.find(query).sort({ createdAt: -1 }).lean();

    const results: TenantSummaryRecord[] = await Promise.all(
      tenants.map(async (t) => {
        const [productCount, orderCount, revenueAgg] = await Promise.all([
          TenantProductModel.countDocuments({ tenantId: t.tenantId }),
          TenantOrderModel.countDocuments({ tenantId: t.tenantId }),
          TenantOrderModel.aggregate([
            { $match: { tenantId: t.tenantId, paymentStatus: 'PAID' } },
            { $group: { _id: null, total: { $sum: '$grandTotalPaise' } } },
          ]),
        ]);

        return {
          tenantId: t.tenantId,
          name: t.name,
          slug: t.slug,
          type: t.type,
          status: t.status,
          ownerEmail: t.ownerEmail,
          ownerName: t.ownerName,
          subscriptionTier: t.subscriptionTier,
          modules: t.modules || [],
          productCount,
          orderCount,
          totalRevenuePaise: revenueAgg[0]?.total || 0,
          createdAt: t.createdAt.toISOString(),
        };
      })
    );

    return results;
  }

  /**
   * 3. Tenant Dashboard Metrics (Strictly Scoped to Database Records)
   */
  static async getTenantDashboard(tenantId: string, user: any) {
    await connectToDatabase();
    this.assertTenantAccess(user, tenantId);

    const [
      tenant,
      settings,
      totalProducts,
      activeProducts,
      totalOrders,
      ordersByStatus,
      revenueAgg,
      lowStockCount,
      pendingApprovals,
      activeCampaigns,
      recentOrders,
    ] = await Promise.all([
      TenantModel.findOne({ tenantId }).lean<any>(),
      TenantSettingsModel.findOne({ tenantId }).lean<any>(),
      TenantProductModel.countDocuments({ tenantId }),
      TenantProductModel.countDocuments({ tenantId, status: 'ACTIVE' }),
      TenantOrderModel.countDocuments({ tenantId }),
      TenantOrderModel.aggregate([
        { $match: { tenantId } },
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
      TenantOrderModel.aggregate([
        { $match: { tenantId, paymentStatus: 'PAID' } },
        { $group: { _id: null, total: { $sum: '$grandTotalPaise' } } },
      ]),
      TenantInventoryModel.countDocuments({ tenantId, isLowStock: true }),
      TenantApprovalModel.countDocuments({ tenantId, status: 'PENDING' }),
      TenantCampaignModel.countDocuments({ tenantId, status: 'ACTIVE' }),
      TenantOrderModel.find({ tenantId }).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const orderStatusMap: Record<string, number> = {};
    ordersByStatus.forEach((o) => {
      orderStatusMap[o._id] = o.count;
    });

    return {
      tenant: {
        tenantId,
        name: tenant?.name || tenantId,
        type: tenant?.type,
        status: tenant?.status,
        subscriptionTier: tenant?.subscriptionTier,
      },
      branding: settings?.branding || {
        storeName: tenant?.name || tenantId,
        brandColors: { primary: '#1A1A2E', secondary: '#24243E', accent: '#E8C547' },
      },
      metrics: {
        totalProducts,
        activeProducts,
        totalOrders,
        totalRevenuePaise: revenueAgg[0]?.total || 0,
        lowStockAlerts: lowStockCount,
        pendingApprovals,
        activeCampaigns,
        ordersByStatus: orderStatusMap,
      },
      recentOrders: recentOrders.map((o) => ({
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        itemsCount: o.items.length,
        grandTotalPaise: o.grandTotalPaise,
        orderStatus: o.orderStatus,
        paymentStatus: o.paymentStatus,
        createdAt: o.createdAt,
      })),
    };
  }

  /**
   * 4. Product Management with Tenant Scoping
   */
  static async getTenantProducts(
    tenantId: string,
    filters: { search?: string; category?: string; status?: string; page?: number; limit?: number } = {},
    user: any
  ) {
    await connectToDatabase();
    this.assertTenantAccess(user, tenantId);

    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, filters.limit || 20);
    const skip = (page - 1) * limit;

    const query: any = { tenantId };
    if (filters.status) query.status = filters.status;
    if (filters.category) query.category = filters.category;
    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { 'variants.sku': { $regex: filters.search, $options: 'i' } },
        { category: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const [products, total] = await Promise.all([
      TenantProductModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      TenantProductModel.countDocuments(query),
    ]);

    return {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * 5. Create Tenant Product
   */
  static async createTenantProduct(tenantId: string, productData: any, user: any) {
    await connectToDatabase();
    this.assertTenantAccess(user, tenantId);

    const productId = `PRD-${tenantId.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
    const slug = `${productData.slug || productData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;

    // Check tenant autoApprove setting
    const settings = await TenantSettingsModel.findOne({ tenantId }).lean<any>();
    const autoApprove = Boolean(settings?.features?.autoApproveProducts);

    const isEditor = user.tenantRole === 'PRODUCT_EDITOR';
    const approvalStatus = autoApprove && !isEditor ? 'APPROVED' : 'PENDING';
    const publicationStatus = approvalStatus === 'APPROVED' ? 'PUBLISHED' : 'PENDING_APPROVAL';

    const product = await TenantProductModel.create({
      tenantId,
      productId,
      title: productData.title,
      slug,
      description: productData.description,
      shortDescription: productData.shortDescription,
      category: productData.category || 'General',
      categoryId: productData.categoryId,
      tags: productData.tags || [],
      images: productData.images || [],
      variants: productData.variants || [],
      status: productData.status || 'ACTIVE',
      publicationStatus,
      approvalStatus,
      isMarketplaceListed: productData.isMarketplaceListed !== false,
      submittedForApprovalAt: approvalStatus === 'PENDING' ? new Date() : undefined,
    });

    // Create inventory records for variants
    if (Array.isArray(productData.variants)) {
      for (const v of productData.variants) {
        await TenantInventoryModel.updateOne(
          { tenantId, sku: v.sku },
          {
            tenantId,
            sku: v.sku,
            productId,
            availableStock: v.stock || 0,
            reservedStock: 0,
            lowStockThreshold: 10,
            isLowStock: (v.stock || 0) <= 10,
            lastRestockedAt: new Date(),
          },
          { upsert: true }
        );
      }
    }

    // If pending approval, create an approval request for platform owner
    if (approvalStatus === 'PENDING') {
      await TenantApprovalModel.create({
        approvalId: `APV-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        tenantId,
        requestType: 'PRODUCT_PUBLISH',
        requestedAction: `Publish new product: ${product.title}`,
        resourceId: productId,
        resourceType: 'TenantProduct',
        proposedValue: { title: product.title, variantsCount: product.variants.length },
        requestedBy: {
          userId: user.sub || user.userId,
          email: user.email,
          name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
          role: user.tenantRole || user.role,
        },
        assignedReviewerRole: 'PLATFORM_SUPER_ADMIN',
        status: 'PENDING',
      });
    }

    await TenantAuditLogModel.create({
      tenantId,
      action: 'PRODUCT_CREATED',
      module: 'products',
      actorEmail: user.email,
      actorRole: user.tenantRole || user.role,
      resourceId: productId,
      status: 'SUCCESS',
      notes: `Product '${product.title}' created. Status: ${publicationStatus}`,
    });

    return product;
  }

  /**
   * 6. Bulk Upload Products (CSV/Excel ingestion)
   */
  static async bulkUploadProducts(tenantId: string, rows: any[], user: any) {
    await connectToDatabase();
    this.assertTenantAccess(user, tenantId);

    const validRows: any[] = [];
    const errors: Array<{ row: number; error: string }> = [];

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r.title || !r.price) {
        errors.push({ row: i + 1, error: 'Missing required title or price field' });
        continue;
      }

      const pricePaise = typeof r.price === 'number' ? r.price * 100 : parseInt(r.price, 10) * 100;
      const sku = r.sku || `SKU-${tenantId.toUpperCase()}-${Date.now()}-${i}`;

      validRows.push({
        title: r.title,
        description: r.description || r.title,
        category: r.category || 'Apparel',
        variants: [
          {
            sku,
            price: isNaN(pricePaise) ? 99900 : pricePaise,
            stock: parseInt(r.stock, 10) || 50,
            isAvailable: true,
          },
        ],
      });
    }

    const created: any[] = [];
    for (const item of validRows) {
      const p = await this.createTenantProduct(tenantId, item, user);
      created.push(p);
    }

    await TenantAuditLogModel.create({
      tenantId,
      action: 'PRODUCTS_BULK_UPLOAD',
      module: 'products',
      actorEmail: user.email,
      actorRole: user.tenantRole || user.role,
      status: 'SUCCESS',
      notes: `Bulk upload: ${created.length} imported, ${errors.length} errors.`,
    });

    return {
      success: true,
      importedCount: created.length,
      failedCount: errors.length,
      errors,
    };
  }

  /**
   * 7. Adjust Tenant Inventory
   */
  static async adjustTenantStock(
    tenantId: string,
    sku: string,
    adjustment: number,
    reason: string,
    user: any
  ) {
    await connectToDatabase();
    this.assertTenantAccess(user, tenantId);

    const inventory = await TenantInventoryModel.findOne({ tenantId, sku });
    if (!inventory) {
      throw new Error(`Inventory item for SKU '${sku}' in tenant '${tenantId}' not found.`);
    }

    const previousStock = inventory.availableStock;
    const newStock = Math.max(0, previousStock + adjustment);

    inventory.availableStock = newStock;
    inventory.isLowStock = newStock <= inventory.lowStockThreshold;
    inventory.adjustmentHistory.push({
      previousStock,
      newStock,
      adjustment,
      reason,
      adjustedBy: user.email,
      timestamp: new Date(),
    });

    await inventory.save();

    // Also update variant stock in TenantProductModel
    await TenantProductModel.updateOne(
      { tenantId, 'variants.sku': sku },
      { $set: { 'variants.$.stock': newStock } }
    );

    await TenantAuditLogModel.create({
      tenantId,
      action: 'INVENTORY_ADJUSTED',
      module: 'inventory',
      actorEmail: user.email,
      actorRole: user.tenantRole || user.role,
      resourceId: sku,
      previousValue: previousStock,
      newValue: newStock,
      status: 'SUCCESS',
      notes: `Stock adjusted by ${adjustment}. Reason: ${reason}`,
    });

    return {
      sku,
      previousStock,
      newStock,
      isLowStock: inventory.isLowStock,
    };
  }

  /**
   * 8. Marketplace Publication Approval Workflow (Platform Reviewers)
   */
  static async processProductApproval(
    approvalId: string,
    decision: 'APPROVED' | 'REJECTED',
    reviewerComments: string,
    adminUser: any
  ) {
    await connectToDatabase();
    if (adminUser.role !== 'superadmin' && !adminUser.isOwner) {
      throw new Error('Only Platform Super Admins can review marketplace publications.');
    }

    const approval = await TenantApprovalModel.findOne({ approvalId });
    if (!approval) {
      throw new Error(`Approval request '${approvalId}' not found.`);
    }

    approval.status = decision;
    approval.reviewerComments = reviewerComments;
    approval.reviewedBy = adminUser.email;
    approval.reviewedAt = new Date();
    approval.auditTrail.push({
      action: `DECISION_${decision}`,
      actor: adminUser.email,
      timestamp: new Date(),
      note: reviewerComments,
    });
    await approval.save();

    // Update product publication status
    if (approval.resourceType === 'TenantProduct' && approval.resourceId) {
      await TenantProductModel.updateOne(
        { productId: approval.resourceId },
        {
          publicationStatus: decision === 'APPROVED' ? 'PUBLISHED' : 'REJECTED',
          approvalStatus: decision,
          rejectionReason: decision === 'REJECTED' ? reviewerComments : undefined,
          approvedBy: decision === 'APPROVED' ? adminUser.email : undefined,
          approvedAt: decision === 'APPROVED' ? new Date() : undefined,
        }
      );
    }

    return approval;
  }

  /**
   * 9. Seed Multi-Tenant Demo Data (Nexus, Trends, Fashion Store)
   */
  static async seedMultiTenantPlatform(): Promise<void> {
    await connectToDatabase();

    // 1. Platform Owner Tenant: NEXUS
    const nexusTenant = await TenantModel.findOne({ tenantId: 'nexus' });
    if (!nexusTenant) {
      await TenantModel.create({
        tenantId: 'nexus',
        name: 'Nexus Luxury Group',
        slug: 'nexus',
        type: 'PLATFORM_OWNER',
        status: 'ACTIVE',
        ownerEmail: 'superadmin@demo.com',
        ownerName: 'Super Executive',
        businessRegistrationNumber: 'U72900KA2026PTC123456',
        gstNumber: '29ABCDE1234F1Z5',
        supportEmail: 'concierge@nexus-store.com',
        subscriptionTier: 'UNLIMITED',
        modules: [
          'dashboard', 'tenants', 'products', 'inventory', 'orders',
          'marketing', 'reports', 'team', 'settings', 'approvals', 'billing',
        ],
      });

      await TenantSettingsModel.create({
        tenantId: 'nexus',
        branding: {
          storeName: 'NEXUS Central Platform',
          brandColors: {
            primary: '#1A1A2E',
            secondary: '#24243E',
            accent: '#E8C547',
            sidebarBg: '#1A1A2E',
            sidebarText: '#FFFFFF',
          },
        },
        regional: { currency: 'INR', supportedLanguages: ['en', 'hi', 'ta'], defaultLanguage: 'en', timeZone: 'Asia/Kolkata', country: 'India' },
        features: { autoApproveProducts: true, enableMarketplaceSync: true, enableCustomerCoupons: true, enableTryOn: true, requireTwoFactorForAdmin: false },
        notificationPreferences: { emailAlerts: true, lowStockThreshold: 10 },
      });
      await this.seedDefaultTenantRoles('nexus');
    }

    // 2. Brand Tenant 1: TRENDS (Reliance Trends / High-Street Fashion)
    const trendsTenant = await TenantModel.findOne({ tenantId: 'trends' });
    if (!trendsTenant) {
      await TenantModel.create({
        tenantId: 'trends',
        name: 'Trends Fashion Retail',
        slug: 'trends',
        type: 'BRAND_RETAILER',
        status: 'ACTIVE',
        ownerEmail: 'trends.owner@demo.com',
        ownerName: 'Trends Store Director',
        businessRegistrationNumber: 'L17110MH1973PLC019786',
        gstNumber: '27AABCR1234F1Z9',
        supportEmail: 'support@trends-retail.com',
        supportPhone: '1800 890 9999',
        website: 'https://trends.ajio.com',
        subscriptionTier: 'ENTERPRISE',
        modules: [
          'dashboard', 'products', 'inventory', 'orders',
          'marketing', 'reports', 'team', 'settings', 'approvals',
        ],
      });

      await TenantSettingsModel.create({
        tenantId: 'trends',
        branding: {
          storeName: 'Trends Seller Central',
          brandTagline: 'Modern Apparel, Accessible Style',
          brandColors: {
            primary: '#0B2545',
            secondary: '#134074',
            accent: '#EE6C4D',
            sidebarBg: '#0B2545',
            sidebarText: '#FFFFFF',
          },
        },
        regional: { currency: 'INR', supportedLanguages: ['en', 'hi'], defaultLanguage: 'en', timeZone: 'Asia/Kolkata', country: 'India' },
        features: { autoApproveProducts: false, enableMarketplaceSync: true, enableCustomerCoupons: true, enableTryOn: true, requireTwoFactorForAdmin: false },
        notificationPreferences: { emailAlerts: true, lowStockThreshold: 15 },
      });
      await this.seedDefaultTenantRoles('trends');

      // Seed Trends Products
      const trendsProducts = [
        {
          title: 'Trends Everyday Pique Polo Shirt',
          sku: 'TRN-POLO-NAVY-M',
          category: 'T-Shirts',
          pricePaise: 89900,
          stock: 120,
          description: 'Breathable 100% cotton pique knit polo shirt with ribbed collar.',
        },
        {
          title: 'Trends Slim-Fit Chino Trousers',
          sku: 'TRN-CHINO-BEIGE-32',
          category: 'Trousers',
          pricePaise: 149900,
          stock: 80,
          description: 'Stretch cotton twill slim chinos designed for everyday comfort.',
        },
        {
          title: 'Trends Casual Denim Trucker Jacket',
          sku: 'TRN-JKT-DENIM-L',
          category: 'Jackets',
          pricePaise: 249900,
          stock: 45,
          description: 'Classic indigo wash denim jacket with brass buttons and dual chest pockets.',
        },
      ];

      for (const tp of trendsProducts) {
        await TenantProductModel.create({
          tenantId: 'trends',
          productId: `PRD-TRN-${tp.sku}`,
          title: tp.title,
          slug: tp.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          description: tp.description,
          category: tp.category,
          variants: [
            {
              sku: tp.sku,
              price: tp.pricePaise,
              stock: tp.stock,
              isAvailable: true,
            },
          ],
          status: 'ACTIVE',
          publicationStatus: 'PUBLISHED',
          approvalStatus: 'APPROVED',
          isMarketplaceListed: true,
          totalSold: 34,
        });

        await TenantInventoryModel.create({
          tenantId: 'trends',
          sku: tp.sku,
          productId: `PRD-TRN-${tp.sku}`,
          availableStock: tp.stock,
          reservedStock: 0,
          lowStockThreshold: 15,
          isLowStock: tp.stock <= 15,
        });
      }

      // Seed Trends Orders
      await TenantOrderModel.create({
        tenantId: 'trends',
        orderNumber: 'TRN-ORD-2026-001',
        customerName: 'Aarav Sharma',
        customerEmail: 'aarav.sharma@example.com',
        items: [
          {
            productId: 'PRD-TRN-TRN-POLO-NAVY-M',
            sku: 'TRN-POLO-NAVY-M',
            title: 'Trends Everyday Pique Polo Shirt',
            quantity: 2,
            unitPricePaise: 89900,
            totalPricePaise: 179800,
          },
        ],
        subtotalPaise: 179800,
        taxPaise: 21576,
        grandTotalPaise: 201376,
        orderStatus: 'DELIVERED',
        paymentStatus: 'PAID',
        shippingAddress: {
          fullName: 'Aarav Sharma',
          phone: '+91 98765 11111',
          addressLine1: '42, Bandra West',
          city: 'Mumbai',
          state: 'Maharashtra',
          pinCode: '400050',
          country: 'India',
        },
      });
    }

    // 3. Brand Tenant 2: FASHION STORE (Luxury Designer Store)
    const fashionTenant = await TenantModel.findOne({ tenantId: 'fashion-store' });
    if (!fashionTenant) {
      await TenantModel.create({
        tenantId: 'fashion-store',
        name: 'The Fashion Atelier',
        slug: 'fashion-store',
        type: 'BRAND_RETAILER',
        status: 'ACTIVE',
        ownerEmail: 'fashion.owner@demo.com',
        ownerName: 'Fashion Curator',
        supportEmail: 'concierge@fashionatelier.com',
        subscriptionTier: 'GROWTH',
        modules: ['dashboard', 'products', 'inventory', 'orders', 'marketing', 'reports', 'team', 'settings'],
      });

      await TenantSettingsModel.create({
        tenantId: 'fashion-store',
        branding: {
          storeName: 'Fashion Atelier Studio',
          brandColors: {
            primary: '#2B2D42',
            secondary: '#8D99AE',
            accent: '#D90429',
            sidebarBg: '#2B2D42',
            sidebarText: '#FFFFFF',
          },
        },
        regional: { currency: 'INR', supportedLanguages: ['en'], defaultLanguage: 'en', timeZone: 'Asia/Kolkata', country: 'India' },
        features: { autoApproveProducts: false, enableMarketplaceSync: true, enableCustomerCoupons: true, enableTryOn: true, requireTwoFactorForAdmin: false },
        notificationPreferences: { emailAlerts: true, lowStockThreshold: 5 },
      });
      await this.seedDefaultTenantRoles('fashion-store');

      await TenantProductModel.create({
        tenantId: 'fashion-store',
        productId: 'PRD-FSH-SILK-DRESS',
        title: 'Atelier Pure Mulberry Silk Evening Gown',
        slug: 'atelier-pure-mulberry-silk-evening-gown',
        description: 'Hand-draped bias-cut mulberry silk gown with cowl neckline.',
        category: 'Dresses',
        variants: [
          {
            sku: 'FSH-SILK-EMERALD-S',
            price: 1849900, // ₹18,499
            stock: 12,
            isAvailable: true,
          },
        ],
        status: 'ACTIVE',
        publicationStatus: 'PUBLISHED',
        approvalStatus: 'APPROVED',
        isMarketplaceListed: true,
      });
    }
  }
}
