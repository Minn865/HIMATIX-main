import path from 'node:path';
import knexFactory, { type Knex } from 'knex';
import { env } from '../config/env';

const migrationsDir = path.resolve(__dirname, '../../../database/migrations');

const connection: Knex.Config['connection'] = env.DATABASE_URL
  ? env.DATABASE_URL
  : {
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      database: env.DB_NAME,
      charset: 'utf8mb4',
      timezone: 'Z',
    };

export const knexConfig: Knex.Config = {
  client: 'mysql2',
  connection,
  pool: { min: 0, max: env.isTest ? 5 : 10 },
  migrations: {
    directory: migrationsDir,
    extension: 'ts',
    loadExtensions: ['.ts'],
  },
  asyncStackTraces: !env.isProduction,
};

export const db = knexFactory(knexConfig);

export async function closeDb(): Promise<void> {
  await db.destroy();
}
