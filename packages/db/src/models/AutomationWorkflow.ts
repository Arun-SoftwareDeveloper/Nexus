import mongoose, { Schema, Document } from 'mongoose';
import { AutomationWorkflowRecord } from '@nexus/types';

export interface AutomationWorkflowDocument extends Omit<AutomationWorkflowRecord, 'id'>, Document {}

const WorkflowNodeSchema = new Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: ['trigger', 'delay', 'condition', 'channel_action', 'exit'], required: true },
    label: { type: String, required: true },
    config: { type: Schema.Types.Mixed, default: {} },
    position: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
    },
  },
  { _id: false }
);

const WorkflowEdgeSchema = new Schema(
  {
    id: { type: String, required: true },
    sourceNodeId: { type: String, required: true },
    targetNodeId: { type: String, required: true },
    conditionBranch: { type: String, enum: ['true', 'false', 'always'], default: 'always' },
  },
  { _id: false }
);

const AutomationWorkflowSchema = new Schema<AutomationWorkflowDocument>(
  {
    name: { type: String, required: true },
    description: { type: String },
    triggerEvent: { type: String, required: true, index: true },
    nodes: [WorkflowNodeSchema],
    edges: [WorkflowEdgeSchema],
    status: { type: String, enum: ['draft', 'active', 'paused', 'archived'], default: 'draft', index: true },
    stats: {
      totalEnrolled: { type: Number, default: 0 },
      activeCount: { type: Number, default: 0 },
      completedCount: { type: Number, default: 0 },
      convertedCount: { type: Number, default: 0 },
      recoveredRevenuePaise: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

export const AutomationWorkflowModel =
  mongoose.models.AutomationWorkflow ||
  mongoose.model<AutomationWorkflowDocument>('AutomationWorkflow', AutomationWorkflowSchema);
