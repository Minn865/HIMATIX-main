import path from 'node:path';
import { execSync } from 'node:child_process';
import mysql from 'mysql2/promise';

const DB_HOST = process.env.DB_HOST ?? '127.0.0.1';
const DB_PORT = Number(process.env.DB_PORT ?? 3306);
const DB_USER = process.env.DB_USER ?? 'root';
const DB_PASSWORD = process.env.DB_PASSWORD ?? '';
const TEST_DB = 'himatix_test';

export default async function globalSetup(): Promise<void> {
  const connection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    multipleStatements: false,
  });

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${TEST_DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await connection.end();

  const cwd = path.resolve(__dirname, '..');
  const env = {
    ...process.env,
    NODE_ENV: 'test',
    DB_HOST,
    DB_PORT: String(DB_PORT),
    DB_USER,
    DB_PASSWORD,
    DB_NAME: TEST_DB,
    DATABASE_URL: '',
    JWT_ACCESS_SECRET: 'himatix-test-access-secret-minimum-32-chars',
  };

  execSync('npx tsx src/database/reset.ts', { cwd, env, stdio: 'inherit' });
}
