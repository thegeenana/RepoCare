export type WebhookDelivery = Readonly<{
  deliveryId: string;
  eventName: string;
  action: string | null;
  installationId: number | null;
  repositoryId: number | null;
  receivedAt: Date;
}>;

export interface DeliveryRepository {
  recordIfFirst(delivery: WebhookDelivery): Promise<boolean>;
}
