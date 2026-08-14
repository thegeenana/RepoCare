import { Pool } from 'pg';
import { buildApp } from './app.js';
import { readConfig } from './config.js';
import { WebhookIntake } from './webhooks/intake.js';
import { PostgresDeliveryRepository } from './webhooks/postgres-delivery-repository.js';

const config = readConfig();
const pool = new Pool({ connectionString: config.databaseUrl, max: 10 });
const app = await buildApp({ config, intake: new WebhookIntake(new PostgresDeliveryRepository(pool)) });

const stop = async (): Promise<void> => {
  await app.close();
  await pool.end();
};
process.once('SIGINT', () => void stop());
process.once('SIGTERM', () => void stop());

await app.listen({ host: config.host, port: config.port });
