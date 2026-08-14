import { describe, expect, it } from 'vitest';
import type { DeliveryRepository, WebhookDelivery } from '../src/webhooks/delivery.js';
import { WebhookIntake } from '../src/webhooks/intake.js';

class RecordingRepository implements DeliveryRepository {
  public delivery: WebhookDelivery | undefined;
  public recordIfFirst(delivery: WebhookDelivery): Promise<boolean> {
    this.delivery = delivery;
    return Promise.resolve(true);
  }
}

describe('WebhookIntake', () => {
  it('retains only the required envelope facts', async () => {
    const repository = new RecordingRepository();
    const receivedAt = new Date('2026-08-14T18:00:00Z');
    const intake = new WebhookIntake(repository, () => receivedAt);
    const payload = Buffer.from(JSON.stringify({
      action: 'opened', installation: { id: 12 }, repository: { id: 34 }, secret: 'discard me',
    }));

    await expect(intake.accept('delivery-1', 'issues', payload)).resolves.toBe(true);
    expect(repository.delivery).toEqual({
      deliveryId: 'delivery-1', eventName: 'issues', action: 'opened',
      installationId: 12, repositoryId: 34, receivedAt,
    });
  });
});
