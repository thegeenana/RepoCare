import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/app.js';
import type { AppConfig } from '../src/config.js';
import type { DeliveryRepository, WebhookDelivery } from '../src/webhooks/delivery.js';
import { WebhookIntake } from '../src/webhooks/intake.js';

const config: AppConfig = {
  databaseUrl: 'postgres://unused', webhookSecret: 'a-secret-with-at-least-thirty-two-characters', host: '127.0.0.1', port: 3000,
};

class IdempotentRepository implements DeliveryRepository {
  private readonly ids = new Set<string>();
  public recordIfFirst(delivery: WebhookDelivery): Promise<boolean> {
    const first = !this.ids.has(delivery.deliveryId);
    this.ids.add(delivery.deliveryId);
    return Promise.resolve(first);
  }
}

describe('GitHub webhook route', () => {
  it('fails closed for an invalid signature', async () => {
    const app = await buildApp({ config, intake: new WebhookIntake(new IdempotentRepository()) });
    const response = await app.inject({ method: 'POST', url: '/api/v1/github/webhooks',
      headers: { 'content-type': 'application/json', 'x-github-delivery': 'one', 'x-github-event': 'issues', 'x-hub-signature-256': 'sha256=bad' },
      payload: '{}' });
    expect(response.statusCode).toBe(401);
    await app.close();
  });

  it('accepts a signed delivery once and treats its replay as successful', async () => {
    const app = await buildApp({ config, intake: new WebhookIntake(new IdempotentRepository()) });
    const payload = '{"action":"opened","repository":{"id":34}}';
    const signature = `sha256=${createHmac('sha256', config.webhookSecret).update(payload).digest('hex')}`;
    const request = { method: 'POST' as const, url: '/api/v1/github/webhooks', payload,
      headers: { 'content-type': 'application/json', 'x-github-delivery': 'one', 'x-github-event': 'issues', 'x-hub-signature-256': signature } };
    expect((await app.inject(request)).statusCode).toBe(202);
    expect((await app.inject(request)).statusCode).toBe(200);
    await app.close();
  });
});
