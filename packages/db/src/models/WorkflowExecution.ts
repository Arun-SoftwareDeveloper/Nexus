import mongoose, { Schema, Document } from 'mongoose';
import { WorkflowExecutionRecord } from '@nexus/types';

export interface WorkflowExecutionDocument extends Omit<WorkflowExecutionRecord, 'id'>, Document {}

const WorkflowExecutionSchema = new Schema<WorkflowExecutionDocument>(
  {
    workflowId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    currentNodeId: { type: String, required: true },
    state: { type: String, enum: ['running', 'waiting', 'completed', 'terminated'], default: 'running', index: true },
    context: { type: Schema.Types.Mixed, default: {} },
    history: [
      {
        nodeId: { type: String, required: true },
        executedAt: { type: String, required: true },
        status: { type: String, required: true },
        details: { type: String },
      },
    ],
    nextRunDueAt: { type: String, index: true },
  },
  {
    timestamps: true,
  }
);

WorkflowExecutionSchema.index({ workflowId: 1, userId: 1 });

export const WorkflowExecutionModel =
  mongoose.models.WorkflowExecution ||
  mongoose.model<WorkflowExecutionDocument>('WorkflowExecution', WorkflowExecutionSchema);
