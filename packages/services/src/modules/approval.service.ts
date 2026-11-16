import {
  connectToDatabase,
  ApprovalRequestModel,
  IApprovalRequest,
  ProductModel,
  OrderModel,
  RefundModel,
  AdminUserModel,
  AuditLogModel,
} from '@nexus/db';
import { ApprovalRequestType, ApprovalStatus } from '@nexus/types';

export interface CreateApprovalInput {
  requestedBy: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  requestType: ApprovalRequestType;
  entityReference: {
    entityType: string;
    entityId: string;
    label: string;
  };
  currentValue?: any;
  proposedValue: any;
  reason: string;
  assignedApproverRole?: string;
}

export interface ReviewApprovalInput {
  requestId: string;
  decision: 'APPROVED' | 'REJECTED';
  approver: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  comments?: string;
}

export class ApprovalWorkflowService {
  /**
   * Determine if an operation requires formal approval.
   */
  static isApprovalRequired(type: ApprovalRequestType, actorRole: string): boolean {
    // SuperAdmin direct changes can bypass approval unless explicit policy enabled
    if (actorRole === 'superadmin') {
      return false;
    }
    // Sensitive actions initiated by admins/managers always require superadmin approval
    return true;
  }

  /**
   * Submit a new approval request.
   */
  static async createRequest(input: CreateApprovalInput): Promise<IApprovalRequest> {
    await connectToDatabase();

    const timestamp = Date.now();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const requestId = `APR-${timestamp.toString().slice(-6)}-${randomSuffix}`;

    const request = await ApprovalRequestModel.create({
      requestId,
      requestedBy: input.requestedBy,
      requestType: input.requestType,
      entityReference: input.entityReference,
      currentValue: input.currentValue,
      proposedValue: input.proposedValue,
      reason: input.reason,
      assignedApproverRole: input.assignedApproverRole || 'superadmin',
      status: 'PENDING',
      auditHistory: [
        {
          action: 'CREATED',
          actorId: input.requestedBy.id,
          actorEmail: input.requestedBy.email,
          timestamp: new Date(),
          note: `Approval request submitted: ${input.reason}`,
        },
      ],
    });

    // Write to central immutable audit log
    await AuditLogModel.create({
      adminId: input.requestedBy.id,
      adminEmail: input.requestedBy.email,
      adminRole: input.requestedBy.role,
      action: 'APPROVAL_REQUESTED',
      resource: input.entityReference.entityType,
      resourceId: input.entityReference.entityId,
      changes: {
        requestId,
        requestType: input.requestType,
        currentValue: input.currentValue,
        proposedValue: input.proposedValue,
      },
      timestamp: new Date(),
    });

    return request;
  }

  /**
   * Review (Approve or Reject) an existing approval request.
   */
  static async reviewRequest(input: ReviewApprovalInput): Promise<IApprovalRequest> {
    await connectToDatabase();

    const request = await ApprovalRequestModel.findOne({ requestId: input.requestId });
    if (!request) {
      throw new Error(`Approval request with ID "${input.requestId}" not found.`);
    }

    if (request.status !== 'PENDING') {
      throw new Error(`Request "${input.requestId}" has already been processed with status ${request.status}.`);
    }

    // Policy Check: Segregation of Duties (Maker-Checker)
    // Prohibit users from approving their own submitted requests
    if (request.requestedBy.id === input.approver.id) {
      throw new Error('Maker-Checker Violation: You cannot approve your own submission.');
    }

    // Policy Check: Privilege Tier
    if (request.assignedApproverRole === 'superadmin' && input.approver.role !== 'superadmin') {
      throw new Error('Unauthorized: This action requires SuperAdmin authorization.');
    }

    request.reviewedBy = {
      id: input.approver.id,
      email: input.approver.email,
      name: input.approver.name,
    };
    request.reviewedAt = new Date();
    request.approvalComments = input.comments || '';

    if (input.decision === 'REJECTED') {
      request.status = 'REJECTED';
      request.auditHistory.push({
        action: 'REJECTED',
        actorId: input.approver.id,
        actorEmail: input.approver.email,
        timestamp: new Date(),
        note: input.comments || 'Request rejected by approver.',
      });

      await request.save();

      await AuditLogModel.create({
        adminId: input.approver.id,
        adminEmail: input.approver.email,
        adminRole: input.approver.role,
        action: 'APPROVAL_REJECTED',
        resource: request.entityReference.entityType,
        resourceId: request.entityReference.entityId,
        changes: { requestId: request.requestId, comments: input.comments },
        timestamp: new Date(),
      });

      return request;
    }

    // If APPROVED, update status and execute the underlying action
    request.status = 'APPROVED';
    request.auditHistory.push({
      action: 'APPROVED',
      actorId: input.approver.id,
      actorEmail: input.approver.email,
      timestamp: new Date(),
      note: input.comments || 'Request approved by authorized reviewer.',
    });

    try {
      const execResult = await this.executeApprovedAction(request);
      request.executionResult = {
        success: true,
        executedAt: new Date(),
        details: execResult,
      };
      request.auditHistory.push({
        action: 'EXECUTED',
        actorId: 'SYSTEM',
        actorEmail: 'system.engine@nexus.internal',
        timestamp: new Date(),
        note: 'Approved action successfully executed and committed to database.',
      });
    } catch (err: any) {
      request.executionResult = {
        success: false,
        executedAt: new Date(),
        error: err.message,
      };
      request.auditHistory.push({
        action: 'EXECUTION_FAILED',
        actorId: 'SYSTEM',
        actorEmail: 'system.engine@nexus.internal',
        timestamp: new Date(),
        note: `Execution error: ${err.message}`,
      });
    }

    await request.save();

    await AuditLogModel.create({
      adminId: input.approver.id,
      adminEmail: input.approver.email,
      adminRole: input.approver.role,
      action: 'APPROVAL_APPROVED_AND_EXECUTED',
      resource: request.entityReference.entityType,
      resourceId: request.entityReference.entityId,
      changes: {
        requestId: request.requestId,
        executionResult: request.executionResult,
      },
      timestamp: new Date(),
    });

    return request;
  }

  /**
   * Actually execute the approved changes against primary database models.
   */
  private static async executeApprovedAction(request: IApprovalRequest): Promise<Record<string, unknown>> {
    const { requestType, entityReference, proposedValue } = request;

    switch (requestType) {
      case 'product_deletion': {
        // Soft delete / archive product
        const result = await ProductModel.updateOne(
          { _id: entityReference.entityId },
          { status: 'archived', isAvailable: false }
        );
        return { updated: result.modifiedCount, action: 'product_archived' };
      }

      case 'product_price_change': {
        // Update product variant price
        const { sku, newPricePaise, newCompareAtPaise } = proposedValue;
        const updatePayload: Record<string, any> = {
          'variants.$.price': newPricePaise,
        };
        if (newCompareAtPaise !== undefined) {
          updatePayload['variants.$.compareAtPrice'] = newCompareAtPaise;
        }

        const result = await ProductModel.updateOne(
          { _id: entityReference.entityId, 'variants.sku': sku },
          { $set: updatePayload }
        );
        return { modifiedCount: result.modifiedCount, sku, newPricePaise };
      }

      case 'inventory_adjustment': {
        // Adjust variant stock level
        const { sku, newStock } = proposedValue;
        const result = await ProductModel.updateOne(
          { _id: entityReference.entityId, 'variants.sku': sku },
          { $set: { 'variants.$.stock': newStock, 'variants.$.isAvailable': newStock > 0 } }
        );
        return { modifiedCount: result.modifiedCount, sku, newStock };
      }

      case 'refund_approval': {
        // Issue refund for order
        const { orderNumber, refundAmountPaise, reason } = proposedValue;
        const refund = await RefundModel.create({
          refundNumber: `REF-${orderNumber}`,
          orderId: orderNumber,
          orderNumber,
          amountPaise: refundAmountPaise,
          reason: reason || 'Approved through executive approval workflow',
          status: 'processed',
          processedBy: request.reviewedBy?.email || 'SUPERADMIN',
          processedAt: new Date(),
        });

        await OrderModel.updateOne(
          { orderNumber },
          { status: 'refunded', paymentStatus: 'refunded' }
        );

        return { refundId: refund.refundNumber, orderNumber, amountPaise: refundAmountPaise };
      }

      case 'user_role_change': {
        // Update admin operator role
        const { targetUserId, newRole, newPermissions } = proposedValue;
        const result = await AdminUserModel.updateOne(
          { _id: targetUserId },
          { $set: { role: newRole, permissions: newPermissions } }
        );
        return { modifiedCount: result.modifiedCount, targetUserId, newRole };
      }

      case 'large_discount': {
        return { discountApproved: true, couponCode: proposedValue.code };
      }

      default: {
        return { message: `Approved action of type "${requestType}" registered successfully.` };
      }
    }
  }

  /**
   * List approval requests with optional status filter.
   */
  static async listRequests(status?: string, type?: string, limit = 50): Promise<any> {
    await connectToDatabase();

    const query: Record<string, any> = {};
    if (status && status !== 'all') {
      query.status = status;
    }
    if (type && type !== 'all') {
      query.requestType = type;
    }

    const [requests, pendingCount, totalCount] = await Promise.all([
      ApprovalRequestModel.find(query).sort({ createdAt: -1 }).limit(limit).lean(),
      ApprovalRequestModel.countDocuments({ status: 'PENDING' }),
      ApprovalRequestModel.countDocuments(),
    ]);

    if (totalCount === 0) {
      await this.seedInitialDemoApprovals();
      return this.listRequests(status, type, limit);
    }

    return {
      requests,
      pendingCount,
      totalCount,
    };
  }

  /**
   * Automatically seed initial approval requests if none exist.
   */
  private static async seedInitialDemoApprovals() {
    await ApprovalRequestModel.create([
      {
        requestId: 'APR-104921',
        requestedBy: {
          id: 'adm_manager_01',
          email: 'admin@demo.com',
          name: 'Aditi Nair',
          role: 'admin',
        },
        requestType: 'inventory_adjustment',
        entityReference: {
          entityType: 'Product',
          entityId: 'NX-BLZ-001',
          label: 'Italian Wool Structured Blazer (SKU: NX-MEN-1-S)',
        },
        currentValue: { sku: 'NX-MEN-1-S', currentStock: 2 },
        proposedValue: { sku: 'NX-MEN-1-S', newStock: 35, supplierPO: 'PO-2026-BIELLA-09' },
        reason: 'Restocking high-velocity wedding season inventory following Biella mill delivery.',
        assignedApproverRole: 'superadmin',
        status: 'PENDING',
        auditHistory: [
          {
            action: 'CREATED',
            actorId: 'adm_manager_01',
            actorEmail: 'admin@demo.com',
            timestamp: new Date(),
            note: 'Submitted restock adjustment for approval.',
          },
        ],
      },
      {
        requestId: 'APR-104922',
        requestedBy: {
          id: 'adm_finance_02',
          email: 'finance@nexus.internal',
          name: 'Kavya Iyer',
          role: 'finance_manager',
        },
        requestType: 'refund_approval',
        entityReference: {
          entityType: 'Order',
          entityId: 'NX-100018',
          label: 'Order #NX-100018 (Rahul Verma)',
        },
        currentValue: { status: 'return_approved', paidPaise: 849900 },
        proposedValue: { orderNumber: 'NX-100018', refundAmountPaise: 849900, reason: 'Warehouse confirmed reverse QC passed for returned cashmere overcoat' },
        reason: 'Client requested refund following size exchange inspection.',
        assignedApproverRole: 'superadmin',
        status: 'PENDING',
        auditHistory: [
          {
            action: 'CREATED',
            actorId: 'adm_finance_02',
            actorEmail: 'finance@nexus.internal',
            timestamp: new Date(),
            note: 'Submitted refund authorization for approval.',
          },
        ],
      },
      {
        requestId: 'APR-104920',
        requestedBy: {
          id: 'adm_manager_01',
          email: 'admin@demo.com',
          name: 'Aditi Nair',
          role: 'admin',
        },
        requestType: 'product_price_change',
        entityReference: {
          entityType: 'Product',
          entityId: 'NX-ACC-004',
          label: 'Full-Grain Leather Briefcase (Cognac Brown)',
        },
        currentValue: { sku: 'NX-ACC-4-OneSize', pricePaise: 1199900 },
        proposedValue: { sku: 'NX-ACC-4-OneSize', newPricePaise: 999900, newCompareAtPaise: 1299900 },
        reason: 'Seasonal promotion flash markdown approved by merchandising lead.',
        assignedApproverRole: 'superadmin',
        status: 'APPROVED',
        reviewedBy: {
          id: 'adm_super_01',
          email: 'superadmin@demo.com',
          name: 'Vikram Sengupta',
        },
        reviewedAt: new Date(Date.now() - 3600000),
        approvalComments: 'Approved for 7-day executive promotional window.',
        executionResult: {
          success: true,
          executedAt: new Date(Date.now() - 3600000),
          details: { modifiedCount: 1, sku: 'NX-ACC-4-OneSize' },
        },
        auditHistory: [
          {
            action: 'CREATED',
            actorId: 'adm_manager_01',
            actorEmail: 'admin@demo.com',
            timestamp: new Date(Date.now() - 7200000),
            note: 'Price override request submitted.',
          },
          {
            action: 'APPROVED',
            actorId: 'adm_super_01',
            actorEmail: 'superadmin@demo.com',
            timestamp: new Date(Date.now() - 3600000),
            note: 'Approved for 7-day promotional window.',
          },
          {
            action: 'EXECUTED',
            actorId: 'SYSTEM',
            actorEmail: 'system.engine@nexus.internal',
            timestamp: new Date(Date.now() - 3600000),
            note: 'Price modification committed to Product database.',
          },
        ],
      },
    ]);
  }

  /**
   * Fetch single request details by requestId.
   */
  static async getRequestById(requestId: string) {
    await connectToDatabase();
    return ApprovalRequestModel.findOne({ requestId }).lean();
  }
}
