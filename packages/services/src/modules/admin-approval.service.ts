import {
  connectToDatabase,
  AdminUserModel,
  ApprovalRequestModel,
  AuditLogModel,
  CourierSwitchRequestModel,
} from '@nexus/db';
import { EmailService } from './email.service';
import { config } from '@nexus/config';
import { AdminRole, Permission } from '@nexus/types';
import bcrypt from 'bcryptjs';

export class AdminApprovalService {
  /**
   * 1. Bootstrap Owner Account Securely
   */
  static async bootstrapOwnerAccount() {
    await connectToDatabase();
    const ownerEmail = config.owner.primaryOwnerEmail;

    let owner = await AdminUserModel.findOne({ email: ownerEmail });
    if (!owner) {
      const defaultPasswordHash = await bcrypt.hash('SuperAdmin@123', 10);
      owner = await AdminUserModel.create({
        email: ownerEmail,
        passwordHash: defaultPasswordHash,
        firstName: 'Arun',
        lastName: 'Ramasamy',
        role: 'superadmin',
        isOwner: true,
        isActive: true,
        approvalStatus: 'APPROVED',
        approvedBy: 'SYSTEM_BOOTSTRAP',
        approvedAt: new Date(),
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
          'users:read',
          'users:write',
          'couriers:read',
          'couriers:write',
          'couriers:switch',
          'approvals:read',
          'approvals:manage',
        ],
      });
      console.log(`[AdminApprovalService] Initial Super Admin Owner bootstrapped: ${ownerEmail}`);
    } else {
      // Ensure owner status and permissions are fully elevated
      if (!owner.isOwner || owner.approvalStatus !== 'APPROVED') {
        owner.isOwner = true;
        owner.role = 'superadmin';
        owner.isActive = true;
        owner.approvalStatus = 'APPROVED';
        if (typeof (owner as any).save === 'function') {
          await (owner as any).save();
        } else if (owner._id) {
          await AdminUserModel.updateOne(
            { _id: owner._id },
            { $set: { isOwner: true, role: 'superadmin', isActive: true, approvalStatus: 'APPROVED' } }
          );
        }
      }
    }
    return owner;
  }

  /**
   * 2. Register New Admin Account (Starts in PENDING_APPROVAL)
   */
  static async registerAdminAccount(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    requestedRole: AdminRole;
    requestedPermissions: Permission[];
  }) {
    await connectToDatabase();
    await this.bootstrapOwnerAccount();

    const cleanEmail = data.email.toLowerCase().trim();
    const existing = await AdminUserModel.findOne({ email: cleanEmail });
    if (existing) {
      throw new Error(`An administrator account with email ${cleanEmail} already exists.`);
    }

    // Privilege escalation protection: No one can self-assign Super Admin except owner
    let role = data.requestedRole;
    if (role === 'superadmin' && cleanEmail !== config.owner.primaryOwnerEmail) {
      role = 'admin'; // Downgrade to standard admin pending owner grant
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const newAdmin = await AdminUserModel.create({
      email: cleanEmail,
      passwordHash,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      role,
      permissions: data.requestedPermissions || ['orders:read', 'products:read'],
      isActive: false, // Strict: Inactive until approved
      approvalStatus: 'PENDING_APPROVAL',
      isOwner: false,
    });

    // Create record in central Approval Center
    const requestId = `ADMAPPR-${Date.now().toString().slice(-6)}`;
    await ApprovalRequestModel.create({
      requestId,
      requestedBy: {
        id: newAdmin._id.toString(),
        email: cleanEmail,
        name: `${newAdmin.firstName} ${newAdmin.lastName}`,
        role,
      },
      requestType: 'admin_registration_approval',
      entityReference: {
        entityType: 'admin_user',
        entityId: newAdmin._id.toString(),
        label: `${newAdmin.firstName} ${newAdmin.lastName} (${cleanEmail})`,
      },
      currentValue: { status: 'PENDING_APPROVAL', isActive: false },
      proposedValue: { role, permissions: newAdmin.permissions, isActive: true },
      reason: `New administrative staff registration for ${data.firstName} ${data.lastName}`,
      assignedApproverRole: 'superadmin',
      status: 'PENDING',
    });

    // Send owner notification email
    const ownerEmail = config.owner.primaryOwnerEmail;
    await EmailService.sendEmail({
      to: ownerEmail,
      subject: `[ACTION REQUIRED] New Admin Registration Approval: ${newAdmin.firstName} ${newAdmin.lastName}`,
      category: 'notification',
      html: `
        <div style="font-family: sans-serif; padding: 24px; color: #1a1a2e; background: #fafaf8;">
          <h2 style="color: #1a1a2e; border-bottom: 2px solid #e8c547; padding-bottom: 8px;">NEXUS Governance: New Administrator Registration</h2>
          <p>A new administrative access request has been submitted and is awaiting your authorization.</p>

          <table style="width: 100%; border-collapse: collapse; margin: 16px 0; background: #ffffff; border-radius: 8px;">
            <tr><td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Applicant Name:</td><td style="padding: 10px; border: 1px solid #ddd;">${newAdmin.firstName} ${newAdmin.lastName}</td></tr>
            <tr><td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Applicant Email:</td><td style="padding: 10px; border: 1px solid #ddd;">${cleanEmail}</td></tr>
            <tr><td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Requested Role:</td><td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; color: #1a1a2e;">${role.toUpperCase()}</td></tr>
            <tr><td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">Initial Status:</td><td style="padding: 10px; border: 1px solid #ddd; color: #f57c00; font-weight: bold;">PENDING_APPROVAL (Access Disabled)</td></tr>
          </table>

          <p style="margin-top: 24px;">
            <a href="${config.urls.admin}/approvals" style="background: #1a1a2e; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
              Open Owner Approval Center
            </a>
          </p>
          <p style="font-size: 11px; color: #777; margin-top: 16px;">This user cannot access the administration console until you approve the request.</p>
        </div>
      `,
    });

    return {
      success: true,
      message: 'Admin account created successfully and submitted for Owner Approval.',
      adminId: newAdmin._id.toString(),
      status: 'PENDING_APPROVAL',
    };
  }

  /**
   * 3. Approve Admin Account (Owner / Super Admin Only)
   */
  static async approveAdminAccount(adminId: string, approvedByEmail: string, roleToGrant?: AdminRole, permissionsToGrant?: Permission[]) {
    await connectToDatabase();

    const admin = await AdminUserModel.findById(adminId);
    if (!admin) {
      throw new Error(`Admin account with ID ${adminId} not found.`);
    }

    // Only the primary owner can grant superadmin
    if (roleToGrant === 'superadmin' && approvedByEmail !== config.owner.primaryOwnerEmail) {
      throw new Error('Access denied: Only the Primary Super Admin Owner can grant Super Admin privileges.');
    }

    admin.isActive = true;
    admin.approvalStatus = 'APPROVED';
    admin.approvedBy = approvedByEmail;
    admin.approvedAt = new Date();
    if (roleToGrant) admin.role = roleToGrant;
    if (permissionsToGrant) admin.permissions = permissionsToGrant;
    await admin.save();

    // Mark corresponding approval request as APPROVED
    await ApprovalRequestModel.updateOne(
      { 'entityReference.entityId': adminId, requestType: 'admin_registration_approval' },
      {
        $set: {
          status: 'APPROVED',
          reviewedBy: { email: approvedByEmail, name: 'Super Admin Owner', id: approvedByEmail },
          reviewedAt: new Date(),
        },
      }
    );

    // Immutable audit log
    await AuditLogModel.create({
      action: 'admin_account_approved',
      actorId: approvedByEmail,
      actorEmail: approvedByEmail,
      entityType: 'admin_user',
      entityId: adminId,
      details: {
        approvedEmail: admin.email,
        role: admin.role,
        permissions: admin.permissions,
      },
    });

    // Notify applicant by email
    await EmailService.sendEmail({
      to: admin.email,
      subject: `Your NEXUS Admin Account has been Approved`,
      category: 'notification',
      html: `
        <div style="font-family: sans-serif; padding: 24px; color: #1a1a2e;">
          <h2>Welcome to NEXUS Administration</h2>
          <p>Hello ${admin.firstName},</p>
          <p>Your administrative account request has been reviewed and approved by the Primary Owner.</p>
          <p><strong>Assigned Role:</strong> ${admin.role.toUpperCase()}</p>
          <p><a href="${config.urls.admin}" style="background: #1a1a2e; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 6px;">Sign In to Console</a></p>
        </div>
      `,
    });

    return {
      success: true,
      message: `Admin account ${admin.email} has been approved and activated.`,
      admin,
    };
  }

  /**
   * 4. Reject Admin Account
   */
  static async rejectAdminAccount(adminId: string, rejectedByEmail: string, reason = 'Application rejected by Super Admin') {
    await connectToDatabase();

    const admin = await AdminUserModel.findById(adminId);
    if (!admin) {
      throw new Error(`Admin account with ID ${adminId} not found.`);
    }

    admin.isActive = false;
    admin.approvalStatus = 'REJECTED';
    admin.rejectionReason = reason;
    await admin.save();

    await ApprovalRequestModel.updateOne(
      { 'entityReference.entityId': adminId, requestType: 'admin_registration_approval' },
      {
        $set: {
          status: 'REJECTED',
          approvalComments: reason,
          reviewedBy: { email: rejectedByEmail, name: 'Super Admin Owner', id: rejectedByEmail },
          reviewedAt: new Date(),
        },
      }
    );

    await AuditLogModel.create({
      action: 'admin_account_rejected',
      actorId: rejectedByEmail,
      actorEmail: rejectedByEmail,
      entityType: 'admin_user',
      entityId: adminId,
      details: {
        rejectedEmail: admin.email,
        reason,
      },
    });

    return {
      success: true,
      message: `Admin account ${admin.email} has been rejected.`,
    };
  }

  /**
   * 5. Get Pending Approvals for Owner Approval Center
   */
  static async getOwnerPendingApprovals() {
    await connectToDatabase();
    await this.bootstrapOwnerAccount();

    const [adminRequests, switchRequests, otherRequests] = await Promise.all([
      AdminUserModel.find({ approvalStatus: 'PENDING_APPROVAL' }).sort({ createdAt: -1 }).lean(),
      CourierSwitchRequestModel.find({ status: 'PENDING' }).sort({ createdAt: -1 }).lean(),
      ApprovalRequestModel.find({ status: 'PENDING' }).sort({ createdAt: -1 }).lean(),
    ]);

    return {
      pendingAdminsCount: adminRequests.length,
      pendingCourierSwitchesCount: switchRequests.length,
      totalPendingCount: adminRequests.length + switchRequests.length,
      adminRequests,
      switchRequests,
      otherRequests,
    };
  }
}
