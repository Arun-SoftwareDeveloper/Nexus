import mongoose, { Schema, Document, Model } from 'mongoose';

export type DeliveryIssueType =
  | 'PICKUP_NOT_COMPLETED'
  | 'SHIPMENT_DELAYED'
  | 'SHIPMENT_STUCK_AT_HUB'
  | 'INCORRECT_TRACKING_UPDATE'
  | 'DELIVERY_AGENT_UNAVAILABLE'
  | 'FAILED_DELIVERY'
  | 'CUSTOMER_UNAVAILABLE'
  | 'WRONG_ADDRESS'
  | 'PACKAGE_DAMAGED'
  | 'SHIPMENT_LOST'
  | 'RTO_INITIATED'
  | 'DELIVERY_PROOF_UNAVAILABLE';

export type DeliveryTicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type DeliveryTicketStatus =
  | 'OPEN'
  | 'ASSIGNED'
  | 'CONTACT_ATTEMPTED'
  | 'WAITING_FOR_COURIER'
  | 'WAITING_FOR_CUSTOMER'
  | 'ESCALATED'
  | 'RESOLVED'
  | 'CLOSED';

export interface IContactAttempt {
  attemptId: string;
  timestamp: Date;
  adminId: string;
  adminName: string;
  contactMethod: 'PHONE' | 'EMAIL' | 'PORTAL' | 'API' | 'WHATSAPP';
  recipientType: 'COURIER' | 'CUSTOMER' | 'AGENT';
  contactTarget: string; // Phone number or email called/emailed
  notes: string;
  providerReference?: string;
  responseSummary?: string;
}

export interface IInternalNote {
  noteId: string;
  adminId: string;
  adminName: string;
  content: string;
  createdAt: Date;
}

export interface ICustomerFacingUpdate {
  updateId: string;
  message: string;
  language: string;
  postedAt: Date;
  isPublic: boolean;
}

export interface IDeliverySupportTicket extends Document {
  ticketId: string;
  shipmentId?: mongoose.Types.ObjectId;
  orderId?: mongoose.Types.ObjectId;
  customerId?: mongoose.Types.ObjectId;
  courierProviderId?: mongoose.Types.ObjectId;
  AWB: string;
  issueType: DeliveryIssueType;
  priority: DeliveryTicketPriority;
  description: string;
  contactMethod: 'PHONE' | 'EMAIL' | 'PORTAL' | 'API' | 'WHATSAPP';
  assignedAdminId?: mongoose.Types.ObjectId;
  assignedAdminName?: string;
  providerReference?: string;
  status: DeliveryTicketStatus;
  contactAttempts: IContactAttempt[];
  internalNotes: IInternalNote[];
  customerFacingUpdates: ICustomerFacingUpdate[];
  resolution?: string;
  escalatedToOwner: boolean;
  ownerNotifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
}

const ContactAttemptSchema = new Schema<IContactAttempt>({
  attemptId: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  adminId: { type: String, required: true },
  adminName: { type: String, required: true },
  contactMethod: {
    type: String,
    enum: ['PHONE', 'EMAIL', 'PORTAL', 'API', 'WHATSAPP'],
    required: true,
  },
  recipientType: {
    type: String,
    enum: ['COURIER', 'CUSTOMER', 'AGENT'],
    required: true,
  },
  contactTarget: { type: String, required: true },
  notes: { type: String, required: true },
  providerReference: { type: String },
  responseSummary: { type: String },
});

const InternalNoteSchema = new Schema<IInternalNote>({
  noteId: { type: String, required: true },
  adminId: { type: String, required: true },
  adminName: { type: String, required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const CustomerFacingUpdateSchema = new Schema<ICustomerFacingUpdate>({
  updateId: { type: String, required: true },
  message: { type: String, required: true },
  language: { type: String, default: 'en' },
  postedAt: { type: Date, default: Date.now },
  isPublic: { type: Boolean, default: true },
});

const DeliverySupportTicketSchema = new Schema<IDeliverySupportTicket>(
  {
    ticketId: { type: String, required: true, unique: true, index: true },
    shipmentId: { type: Schema.Types.ObjectId, ref: 'Shipment', index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', index: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    courierProviderId: { type: Schema.Types.ObjectId, ref: 'CourierProvider', index: true },
    AWB: { type: String, required: true, index: true },
    issueType: {
      type: String,
      enum: [
        'PICKUP_NOT_COMPLETED',
        'SHIPMENT_DELAYED',
        'SHIPMENT_STUCK_AT_HUB',
        'INCORRECT_TRACKING_UPDATE',
        'DELIVERY_AGENT_UNAVAILABLE',
        'FAILED_DELIVERY',
        'CUSTOMER_UNAVAILABLE',
        'WRONG_ADDRESS',
        'PACKAGE_DAMAGED',
        'SHIPMENT_LOST',
        'RTO_INITIATED',
        'DELIVERY_PROOF_UNAVAILABLE',
      ],
      required: true,
      index: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'MEDIUM',
      index: true,
    },
    description: { type: String, required: true },
    contactMethod: {
      type: String,
      enum: ['PHONE', 'EMAIL', 'PORTAL', 'API', 'WHATSAPP'],
      default: 'PORTAL',
    },
    assignedAdminId: { type: Schema.Types.ObjectId, ref: 'AdminUser', index: true },
    assignedAdminName: { type: String },
    providerReference: { type: String },
    status: {
      type: String,
      enum: [
        'OPEN',
        'ASSIGNED',
        'CONTACT_ATTEMPTED',
        'WAITING_FOR_COURIER',
        'WAITING_FOR_CUSTOMER',
        'ESCALATED',
        'RESOLVED',
        'CLOSED',
      ],
      default: 'OPEN',
      index: true,
    },
    contactAttempts: [ContactAttemptSchema],
    internalNotes: [InternalNoteSchema],
    customerFacingUpdates: [CustomerFacingUpdateSchema],
    resolution: { type: String },
    escalatedToOwner: { type: Boolean, default: false },
    ownerNotifiedAt: { type: Date },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

DeliverySupportTicketSchema.index({ createdAt: -1 });

export const DeliverySupportTicketModel: Model<IDeliverySupportTicket> =
  mongoose.models.DeliverySupportTicket ||
  mongoose.model<IDeliverySupportTicket>('DeliverySupportTicket', DeliverySupportTicketSchema);
