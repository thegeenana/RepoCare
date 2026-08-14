import type { DeliveryRepository } from './delivery.js';

type GitHubEnvelope = {
  action?: unknown;
  installation?: { id?: unknown };
  repository?: { id?: unknown };
};

export class WebhookIntake {
  public constructor(
    private readonly deliveries: DeliveryRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  public async accept(deliveryId: string, eventName: string, payload: Buffer): Promise<boolean> {
    const envelope = JSON.parse(payload.toString('utf8')) as GitHubEnvelope;
    return this.deliveries.recordIfFirst({
      deliveryId,
      eventName,
      action: typeof envelope.action === 'string' ? envelope.action : null,
      installationId: this.safeInteger(envelope.installation?.id),
      repositoryId: this.safeInteger(envelope.repository?.id),
      receivedAt: this.now(),
    });
  }

  private safeInteger(value: unknown): number | null {
    return typeof value === 'number' && Number.isSafeInteger(value) ? value : null;
  }
}
