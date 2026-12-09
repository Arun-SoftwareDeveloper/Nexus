import mongoose, { Schema, Document } from 'mongoose';

export interface ITicketMessage {
  sender: 'customer' | 'support' | 'ai_agent';
  senderName?: string;
  message: string;
  timestamp: Date;
}

export interface ISupportTicket extends Document {
  userId?: mongoose.Types.ObjectId;
  ticketNumber: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  orderNumber?: string;
  source: 'contact_page' | 'concierge_modal' | 'ai_chat' | 'support_portal';
  subject: string;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  aiModelUsed?: string;
  aiDraftReply?: string;
  messages: ITicketMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const TicketMessageSchema = new Schema<ITicketMessage>({
  sender: { type: String, enum: ['customer', 'support', 'ai_agent'], required: true },
  senderName: { type: String },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const SupportTicketSchema = new Schema<ISupportTicket>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: false, index: true },
    ticketNumber: { type: String, required: true, unique: true, index: true },
    customerName: { type: String, trim: true },
    customerEmail: { type: String, trim: true, lowercase: true, index: true },
    customerPhone: { type: String, trim: true },
    orderNumber: { type: String, trim: true, index: true },
    source: {
      type: String,
      enum: ['contact_page', 'concierge_modal', 'ai_chat', 'support_portal'],
      default: 'contact_page',
    },
    subject: { type: String, required: true, trim: true },
    category: { type: String, default: 'General Inquiry' },
    priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'], default: 'MEDIUM' },
    status: { type: String, enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'], default: 'OPEN', index: true },
    aiModelUsed: { type: String },
    aiDraftReply: { type: String },
    messages: [TicketMessageSchema],
  },
  { timestamps: true }
);

SupportTicketSchema.index({ status: 1, createdAt: -1 });
SupportTicketSchema.index({ userId: 1, status: 1, createdAt: -1 });

export const SupportTicketModel =
  mongoose.models.SupportTicket || mongoose.model<ISupportTicket>('SupportTicket', SupportTicketSchema);
