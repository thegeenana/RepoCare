import sensible from '@fastify/sensible';
import Fastify, { type FastifyInstance } from 'fastify';
import type { AppConfig } from './config.js';
import type { WebhookIntake } from './webhooks/intake.js';
import { verifyGitHubSignature } from './webhooks/signature-verifier.js';

type Dependencies = Readonly<{ config: AppConfig; intake: WebhookIntake }>;

export async function buildApp({ config, intake }: Dependencies): Promise<FastifyInstance> {
  const app = Fastify({ logger: true, trustProxy: true, bodyLimit: 1_048_576 });
  await app.register(sensible);

  app.addContentTypeParser('application/json', { parseAs: 'buffer' }, (_request, body, done) => {
    done(null, body);
  });

  app.get('/health/live', () => ({ status: 'up' }));

  app.post('/api/v1/github/webhooks', async (request, reply) => {
    const body = request.body;
    if (!Buffer.isBuffer(body)) throw app.httpErrors.badRequest('Expected an application/json body');

    const signature = request.headers['x-hub-signature-256'];
    if (!verifyGitHubSignature(body, typeof signature === 'string' ? signature : undefined, config.webhookSecret)) {
      return reply.code(401).send();
    }

    const deliveryId = request.headers['x-github-delivery'];
    const eventName = request.headers['x-github-event'];
    if (typeof deliveryId !== 'string' || typeof eventName !== 'string') {
      throw app.httpErrors.badRequest('Missing GitHub delivery headers');
    }

    const firstDelivery = await intake.accept(deliveryId, eventName, body);
    return reply.code(firstDelivery ? 202 : 200).send();
  });

  return app;
}
