# ADR-0001: Product and system boundary

- Status: Accepted
- Date: 2026-08-14

RepoCare is a multi-repository GitHub App with four boundaries:

1. **Intake** authenticates and deduplicates webhook deliveries.
2. **Community model** records contributions, response commitments and outcomes.
3. **Policy engine** identifies overdue acknowledgement and review obligations.
4. **GitHub adapter** reconciles state and performs explicitly enabled actions.

GitHub remains authoritative for repositories, actors, issues and pull requests. RepoCare stores GitHub identifiers and derived operational state. Raw webhook bodies are not retained by default.

## Safety rules

- Verify `X-Hub-Signature-256` over the unmodified request body.
- Deduplicate with `X-GitHub-Delivery` before creating work.
- Reconcile material actions through the GitHub REST API.
- Use least-privilege GitHub App permissions.
- Default to recommendations; require repository opt-in for writes.
- Never use contribution volume as a proxy for contributor value.

## Initial permissions

| Permission | Access | Purpose |
|---|---:|---|
| Metadata | Read | Repository identity |
| Issues | Read | Observe issues and responses |
| Pull requests | Read | Observe contributions and reviews |
| Checks | Read | Explain readiness blockers |
| Contents | Read | Read community-health files |
