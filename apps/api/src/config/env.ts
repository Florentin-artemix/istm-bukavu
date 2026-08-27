import { z } from 'zod';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Charge l'environnement local et racine du monorepo
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3000),
  WEB_ORIGIN: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL est obligatoire')
    .default('postgresql://postgres:postgres@localhost:5432/istm_bukavu?schema=public'),
  SESSION_SECRET: z
    .string()
    .min(16, 'SESSION_SECRET doit contenir au moins 16 caractères')
    .default('development-session-secret-key-at-least-32-chars-long'),
  COOKIE_SECURE: z.coerce.boolean().default(false),
  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  PRIVATE_STORAGE_ROOT: z.string().default('./storage/private_uploads'),
  MAX_UPLOAD_SIZE_BYTES: z.coerce.number().default(5242880),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

export type EnvConfig = z.infer<typeof EnvSchema>;

export function validateEnv(): EnvConfig {
  const result = EnvSchema.safeParse(process.env);
  if (!result.success) {
    console.error(
      '❌ Configuration des variables d’environnement invalide :',
      result.error.format(),
    );
    throw new Error('Variables d’environnement invalides. Arrêt de l’application.');
  }

  // En production, interdire le secret de développement par défaut
  if (result.data.NODE_ENV === 'production' && result.data.SESSION_SECRET.includes('development')) {
    throw new Error(
      'En production, la variable SESSION_SECRET doit être impérativement configurée.',
    );
  }

  // Assigner explicitement les valeurs par défaut à process.env pour Prisma
  process.env['DATABASE_URL'] = result.data.DATABASE_URL;

  return result.data;
}

export const env = validateEnv();
