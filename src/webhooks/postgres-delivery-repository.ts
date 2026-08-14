import type { Pool } from 'pg';
import type { DeliveryRepository, WebhookDelivery } from './delivery.js';

export class PostgresDeliveryRepository implements DeliveryRepository {
  public constructor(private readonly pool: Pool) {}

  public async recordIfFirst(delivery: WebhookDelivery): Promise<boolean> {
    const result = await this.pool.query(
      `insert into webhook_delivery
         (delivery_id, event_name, action, installation_id, repository_id, received_at)
       values ($1, $2, $3, $4, $5, $6)
       on conflict (delivery_id) do nothing`,
      [delivery.deliveryId, delivery.eventName, delivery.action, delivery.installationId,
        delivery.repositoryId, delivery.receivedAt],
    );
    return result.rowCount === 1;
  }
}
