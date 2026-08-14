import { z } from 'zod';

const schema = z.object({
  DATABASE_URL: z.url().refine((value) => value.startsWith('postgres'), 'Expected a PostgreSQL URL'),
  GITHUB_WEBHOOK_SECRET: z.string().min(32),
  HOST: z.string().default('0.0.0.0'),
  PORT: z.coerce.number().int().positive().max(65_535).default(3000),
});

export type AppConfig = Readonly<{
  databaseUrl: string;
  webhookSecret: string;
  host: string;
  port: number;
}>;

export function readConfig(environment: NodeJS.ProcessEnv = process.env): AppConfig {
  const value = schema.parse(environment);
  return {
    databaseUrl: value.DATABASE_URL,
    webhookSecret: value.GITHUB_WEBHOOK_SECRET,
    host: value.HOST,
    port: value.PORT,
  };
}
