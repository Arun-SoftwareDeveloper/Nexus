import { connectToDatabase, OutboxEventModel, IdempotencyKeyModel } from '@nexus/db';

export type OutboxHandler = (event: {
  eventId: string;
  eventType: string;
  aggregateId: string;
  payload: Record<string, unknown>;
  correlationId?: string;
}) => Promise<void>;

export class OutboxDispatcherService {
  /**
   * Idempotent SQS/Outbox consumer wrapper: guarantees business handler runs at most once per eventId.
   */
  static async consumeIdempotently(
    eventId: string,
    handler: () => Promise<void>
  ): Promise<{ processed: boolean; deduplicated: boolean }> {
    await connectToDatabase();

    try {
      await IdempotencyKeyModel.create({
        scope: 'sqs_consumer',
        key: eventId,
        status: 'IN_PROGRESS',
      });
    } catch (err: any) {
      if (err?.code === 11000) {
        return { processed: false, deduplicated: true };
      }
      throw err;
    }

    try {
      await handler();
      await IdempotencyKeyModel.updateOne(
        { scope: 'sqs_consumer', key: eventId },
        { $set: { status: 'COMPLETED' } }
      );
      return { processed: true, deduplicated: false };
    } catch (err) {
      await IdempotencyKeyModel.deleteOne({ scope: 'sqs_consumer', key: eventId }).catch(() => {});
      throw err;
    }
  }

  /**
   * Dispatches pending Outbox events with exponential backoff and Dead-Letter Queue routing.
   */
  static async processPendingBatch(
    handler: OutboxHandler,
    batchSize = 20
  ): Promise<{ dispatched: number; retried: number; deadLettered: number }> {
    await connectToDatabase();
    const now = new Date();
    const events = await OutboxEventModel.find({
      status: 'PENDING',
      nextAttemptAt: { $lte: now },
    })
      .sort({ createdAt: 1 })
      .limit(batchSize);

    let dispatched = 0;
    let retried = 0;
    let deadLettered = 0;

    for (const evt of events) {
      try {
        await this.consumeIdempotently(evt.eventId, async () => {
          await handler({
            eventId: evt.eventId,
            eventType: evt.eventType,
            aggregateId: evt.aggregateId,
            payload: (evt.payload || {}) as Record<string, unknown>,
            correlationId: evt.correlationId,
          });
        });

        evt.status = 'DISPATCHED';
        evt.dispatchedAt = new Date();
        await evt.save();
        dispatched++;
      } catch (err: any) {
        const nextAttempts = (evt.attempts || 0) + 1;
        evt.attempts = nextAttempts;
        evt.lastError = err?.message || 'Unknown dispatch error';

        if (nextAttempts >= (evt.maxAttempts || 5)) {
          evt.status = 'DEAD_LETTER';
          deadLettered++;
        } else {
          const backoffMs = Math.pow(2, nextAttempts) * 5000;
          evt.nextAttemptAt = new Date(Date.now() + backoffMs);
          retried++;
        }
        await evt.save();
      }
    }

    return { dispatched, retried, deadLettered };
  }
}
