import { EventEmitter } from 'events';
import { AuditLogModel } from '@nexus/db';
import { NotificationService } from './notification.service';

export type DomainEventType =
  | 'USER_REGISTERED'
  | 'PRODUCT_VIEWED'
  | 'CART_CREATED'
  | 'CART_ABANDONED'
  | 'ORDER_PLACED'
  | 'PAYMENT_SUCCESS'
  | 'PAYMENT_FAILED'
  | 'ORDER_SHIPPED'
  | 'ORDER_DELIVERED'
  | 'PRODUCT_LOW_STOCK'
  | 'PRODUCT_OUT_OF_STOCK'
  | 'REFUND_REQUESTED'
  | 'REFUND_APPROVED'
  | 'APPROVAL_REQUIRED'
  | 'APPROVAL_COMPLETED';

export interface DomainEvent<T = any> {
  eventId: string;
  type: DomainEventType;
  timestamp: Date;
  payload: T;
  actorId?: string;
  correlationId?: string;
}

class NexusEventBus extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(50);
    this.registerCoreSubscribers();
  }

  /**
   * Publish a strongly typed domain event.
   */
  async publish<T = any>(type: DomainEventType, payload: T, actorId = 'SYSTEM', correlationId?: string): Promise<DomainEvent<T>> {
    const event: DomainEvent<T> = {
      eventId: `EVT-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      type,
      timestamp: new Date(),
      payload,
      actorId,
      correlationId: correlationId || `corr-${Date.now()}`,
    };

    // Emit event asynchronously
    setImmediate(() => {
      this.emit(type, event);
      this.emit('*', event);
    });

    return event;
  }

  /**
   * Register internal event listeners for automated workflows.
   */
  private registerCoreSubscribers() {
    // 1. ORDER_PLACED Handler
    this.on('ORDER_PLACED', async (event: DomainEvent<{ orderNumber: string; grandTotalPaise: number; userId?: string }>) => {
      try {
        console.log(`[EventBus] Processing ORDER_PLACED for ${event.payload.orderNumber}`);
        // Log to immutable audit log
        await AuditLogModel.create({
          adminId: event.actorId || 'SYSTEM',
          adminEmail: 'events@nexus.internal',
          adminRole: 'system',
          action: 'ORDER_PLACED_EVENT',
          resource: 'Order',
          resourceId: event.payload.orderNumber,
          changes: { grandTotalPaise: event.payload.grandTotalPaise },
          timestamp: event.timestamp,
        });
      } catch (err) {
        console.error('[EventBus] Error in ORDER_PLACED subscriber:', err);
      }
    });

    // 2. PRODUCT_LOW_STOCK Handler
    this.on('PRODUCT_LOW_STOCK', async (event: DomainEvent<{ sku: string; title: string; currentStock: number }>) => {
      try {
        console.warn(`[EventBus] Low Stock Alert for SKU ${event.payload.sku} (Stock: ${event.payload.currentStock})`);
        await AuditLogModel.create({
          adminId: 'SYSTEM',
          adminEmail: 'inventory.monitor@nexus.internal',
          adminRole: 'system',
          action: 'STOCK_THRESHOLD_ALERT',
          resource: 'Inventory',
          resourceId: event.payload.sku,
          changes: event.payload,
          timestamp: event.timestamp,
        });
      } catch (err) {
        console.error('[EventBus] Error in PRODUCT_LOW_STOCK subscriber:', err);
      }
    });

    // 3. APPROVAL_REQUIRED Handler
    this.on('APPROVAL_REQUIRED', async (event: DomainEvent<{ requestId: string; requestType: string; reason: string }>) => {
      try {
        console.log(`[EventBus] Approval gate required for request: ${event.payload.requestId}`);
      } catch (err) {
        console.error('[EventBus] Error in APPROVAL_REQUIRED subscriber:', err);
      }
    });
  }
}

// Export singleton event bus
export const EventBus = new NexusEventBus();
