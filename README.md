# RepoCare

> **Healthy repositories. Supported contributors.**

RepoCare is a GitHub App that helps maintainers ensure no community issue or pull request is silently forgotten. It turns GitHub activity into a humane attention queue: what needs a response, why it matters and what to do next.

## Foundation

- Strict TypeScript on Node.js 24
- Fastify webhook and product API
- HMAC-SHA256 GitHub webhook verification
- Idempotent intake using `X-GitHub-Delivery`
- PostgreSQL persistence
- Vitest security and route tests
- Docker and GitHub Actions verification

## Run locally

```bash
cp .env.example .env
docker compose up -d postgres
npm install
npm run dev
```

Apply `migrations/001_create_webhook_delivery.sql` to the local database before receiving deliveries.

Webhook: `POST /api/v1/github/webhooks`  
Liveness: `GET /health/live`

## Principles

- GitHub is authoritative for repository state.
- Webhooks are authenticated notifications, not unquestioned truth.
- Automation supports maintainers; it does not impersonate them.
- Contributor dignity matters more than activity scores.

See the [MVP](docs/product/mvp.md) and [architecture decision](docs/architecture/0001-product-and-system-boundary.md).
