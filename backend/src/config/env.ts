import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z
    .string()
    .min(1)
    .default('postgresql://coy:coy_password@localhost:5432/coy_discover'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  DEMO_USER_ID: z.string().min(1).default('demo-user'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

if (parsed.data.NODE_ENV === 'production') {
  const missingProductionVariables = ['DATABASE_URL', 'CLIENT_URL'].filter(
    (key) => !process.env[key]?.trim()
  );

  if (missingProductionVariables.length > 0) {
    console.error(
      `Missing required production environment variable(s): ${missingProductionVariables.join(', ')}`
    );
    process.exit(1);
  }
}

export const env = parsed.data;

