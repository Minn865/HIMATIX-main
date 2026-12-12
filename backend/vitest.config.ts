import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    fileParallelism: false,
    globalSetup: ['./tests/global-setup.ts'],
    hookTimeout: 60_000,
    testTimeout: 30_000,
    env: {
      NODE_ENV: 'test',
      APP_URL: 'http://localhost:5173',
      API_URL: 'http://localhost:5000',
      CORS_ORIGINS: 'http://localhost:5173',
      DATABASE_URL: '',
      DB_HOST: '127.0.0.1',
      DB_PORT: '3306',
      DB_USER: 'root',
      DB_PASSWORD: '',
      DB_NAME: 'himatix_test',
      JWT_ACCESS_SECRET: 'himatix-test-access-secret-minimum-32-chars',
      ACCESS_TOKEN_TTL: '15m',
      REFRESH_TOKEN_TTL_DAYS: '30',
    },
  },
});
