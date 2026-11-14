import { AutomationWorkflowModel, WorkflowExecutionModel, OrderModel } from '@nexus/db';
import { AutomationWorkflowRecord, WorkflowNode, WorkflowEdge } from '@nexus/types';
import { NotificationService } from './notification.service';

export class AutomationEngineService {
  /**
   * Retrieve all automation workflows.
   */
  static async getWorkflows(): Promise<AutomationWorkflowRecord[]> {
    const docs = await AutomationWorkflowModel.find().sort({ updatedAt: -1 }).lean();
    if (!docs.length) {
      // Seed default Abandoned Cart Recovery Workflow
      const defaultWorkflow = await this.seedDefaultAbandonedCartWorkflow();
      return [defaultWorkflow];
    }

    return docs.map((d: any) => ({
      id: d._id.toString(),
      name: d.name,
      description: d.description,
      triggerEvent: d.triggerEvent,
      nodes: d.nodes,
      edges: d.edges,
      status: d.status,
      stats: d.stats,
      createdAt: d.createdAt?.toISOString() || d.createdAt,
      updatedAt: d.updatedAt?.toISOString() || d.updatedAt,
    }));
  }

  /**
   * Create or update a visual workflow.
   */
  static async saveWorkflow(data: {
    id?: string;
    name: string;
    description?: string;
    triggerEvent: string;
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
    status?: 'draft' | 'active' | 'paused' | 'archived';
  }): Promise<AutomationWorkflowRecord> {
    let doc;
    if (data.id) {
      doc = await AutomationWorkflowModel.findByIdAndUpdate(
        data.id,
        {
          name: data.name,
          description: data.description,
          triggerEvent: data.triggerEvent,
          nodes: data.nodes,
          edges: data.edges,
          status: data.status || 'draft',
        },
        { new: true }
      );
    } else {
      doc = await AutomationWorkflowModel.create({
        name: data.name,
        description: data.description,
        triggerEvent: data.triggerEvent,
        nodes: data.nodes,
        edges: data.edges,
        status: data.status || 'draft',
        stats: {
          totalEnrolled: 0,
          activeCount: 0,
          completedCount: 0,
          convertedCount: 0,
          recoveredRevenuePaise: 0,
        },
      });
    }

    return {
      id: doc._id.toString(),
      name: doc.name,
      description: doc.description,
      triggerEvent: doc.triggerEvent,
      nodes: doc.nodes,
      edges: doc.edges,
      status: doc.status,
      stats: doc.stats,
      createdAt: doc.createdAt?.toISOString() || doc.createdAt,
      updatedAt: doc.updatedAt?.toISOString() || doc.updatedAt,
    };
  }

  /**
   * Seed default Abandoned Cart 5-Stage DAG Workflow.
   */
  private static async seedDefaultAbandonedCartWorkflow(): Promise<AutomationWorkflowRecord> {
    const nodes: WorkflowNode[] = [
      {
        id: 'node_trigger',
        type: 'trigger',
        label: 'Cart Abandoned (5m Inactivity)',
        config: { triggerEvent: 'cart.abandoned' },
        position: { x: 50, y: 150 },
      },
      {
        id: 'node_delay_1',
        type: 'delay',
        label: 'Wait 5 Minutes',
        config: { delayDurationMinutes: 5 },
        position: { x: 260, y: 150 },
      },
      {
        id: 'node_cond_purchased',
        type: 'condition',
        label: 'Check: Completed Purchase?',
        config: { conditionType: 'has_purchased' },
        position: { x: 470, y: 150 },
      },
      {
        id: 'node_exit_purchased',
        type: 'exit',
        label: 'Stop Workflow (Converted)',
        config: { exitOutcome: 'converted' },
        position: { x: 470, y: 280 },
      },
      {
        id: 'node_action_push',
        type: 'channel_action',
        label: 'Send Soft Push Reminder',
        config: {
          channel: 'push',
          messageContent: {
            title: 'Still thinking about it?',
            body: 'Your favourite atelier pieces are waiting in your bag!',
            deepLink: '/cart',
          },
        },
        position: { x: 720, y: 150 },
      },
      {
        id: 'node_delay_2',
        type: 'delay',
        label: 'Wait 30 Minutes',
        config: { delayDurationMinutes: 30 },
        position: { x: 960, y: 150 },
      },
      {
        id: 'node_action_email',
        type: 'channel_action',
        label: 'Send Email with 10% Voucher',
        config: {
          channel: 'email',
          messageContent: {
            title: 'Complete your bag with 10% savings',
            body: 'Use code ATELIER10 to finalize your tailored order.',
            couponCode: 'ATELIER10',
            deepLink: '/cart',
          },
        },
        position: { x: 1200, y: 150 },
      },
      {
        id: 'node_exit_end',
        type: 'exit',
        label: 'Finish Cart Sequence',
        config: { exitOutcome: 'expired' },
        position: { x: 1440, y: 150 },
      },
    ];

    const edges: WorkflowEdge[] = [
      { id: 'e1', sourceNodeId: 'node_trigger', targetNodeId: 'node_delay_1', conditionBranch: 'always' },
      { id: 'e2', sourceNodeId: 'node_delay_1', targetNodeId: 'node_cond_purchased', conditionBranch: 'always' },
      { id: 'e3', sourceNodeId: 'node_cond_purchased', targetNodeId: 'node_exit_purchased', conditionBranch: 'true' },
      { id: 'e4', sourceNodeId: 'node_cond_purchased', targetNodeId: 'node_action_push', conditionBranch: 'false' },
      { id: 'e5', sourceNodeId: 'node_action_push', targetNodeId: 'node_delay_2', conditionBranch: 'always' },
      { id: 'e6', sourceNodeId: 'node_delay_2', targetNodeId: 'node_action_email', conditionBranch: 'always' },
      { id: 'e7', sourceNodeId: 'node_action_email', targetNodeId: 'node_exit_end', conditionBranch: 'always' },
    ];

    const doc = await AutomationWorkflowModel.create({
      name: 'Intelligent Abandoned Cart Recovery',
      description: 'Multi-stage omnichannel recovery sequence: 5-minute push followed by 30-minute voucher email if unpurchased.',
      triggerEvent: 'cart.abandoned',
      nodes,
      edges,
      status: 'active',
      stats: {
        totalEnrolled: 42,
        activeCount: 6,
        completedCount: 36,
        convertedCount: 14,
        recoveredRevenuePaise: 11898600, // ₹1,18,986
      },
    });

    return {
      id: doc._id.toString(),
      name: doc.name,
      description: doc.description,
      triggerEvent: doc.triggerEvent,
      nodes: doc.nodes,
      edges: doc.edges,
      status: doc.status,
      stats: doc.stats,
      createdAt: doc.createdAt?.toISOString() || doc.createdAt,
      updatedAt: doc.updatedAt?.toISOString() || doc.updatedAt,
    };
  }

  /**
   * Advance a workflow instance for a customer.
   */
  static async advanceWorkflow(executionId: string) {
    const execution = await WorkflowExecutionModel.findById(executionId);
    if (!execution || execution.state !== 'running') return null;

    const workflow = await AutomationWorkflowModel.findById(execution.workflowId);
    if (!workflow) return null;

    const currentNode = workflow.nodes.find((n: any) => n.id === execution.currentNodeId);
    if (!currentNode) return null;

    // Evaluate branching
    let nextNodeId: string | null = null;
    if (currentNode.type === 'condition') {
      let isPurchased = false;
      if (currentNode.config?.conditionType === 'has_purchased') {
        const order = await OrderModel.findOne({ customerId: execution.userId });
        isPurchased = Boolean(order);
      }
      const branchEdge = workflow.edges.find(
        (e: any) => e.sourceNodeId === currentNode.id && e.conditionBranch === (isPurchased ? 'true' : 'false')
      );
      nextNodeId = branchEdge?.targetNodeId || null;
    } else {
      const nextEdge = workflow.edges.find((e: any) => e.sourceNodeId === currentNode.id);
      nextNodeId = nextEdge?.targetNodeId || null;
    }

    if (nextNodeId) {
      execution.currentNodeId = nextNodeId;
      execution.history.push({
        nodeId: nextNodeId,
        executedAt: new Date().toISOString(),
        status: 'executed',
      });
      await execution.save();
    } else {
      execution.state = 'completed';
      await execution.save();
    }

    return execution;
  }
}
