import { Queue, Worker, Job } from 'bullmq';
import { config } from '@nexus/config';
import Redis from 'ioredis';

const connection = new Redis(config.redis.url, {
  maxRetriesPerRequest: null,
  lazyConnect: true,
});

export const emailQueue = new Queue('email-queue', { connection });
export const orderQueue = new Queue('order-queue', { connection });
export const invoiceQueue = new Queue('invoice-queue', { connection });

export interface EmailJobData {
  to: string;
  template: 'order-confirmation' | 'shipping-update' | 'password-reset';
  subject: string;
  payload: Record<string, unknown>;
}

export async function enqueueEmail(data: EmailJobData) {
  return emailQueue.add('send-email', data, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
  });
}
