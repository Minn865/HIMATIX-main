import { env } from '../config/env';
import { db, closeDb } from './knex';
import { runDevelopmentSeed } from './seeds/development';

async function main(): Promise<void> {
  if (env.isProduction) {
    process.stderr.write('Reset database tidak diizinkan pada production.\n');
    process.exitCode = 1;
    return;
  }

  process.stdout.write('Rollback seluruh migration...\n');
  await db.migrate.rollback(undefined, true);

  process.stdout.write('Menjalankan migration terbaru...\n');
  await db.migrate.latest();

  process.stdout.write('Menjalankan seed development...\n');
  await runDevelopmentSeed(db);

  process.stdout.write('Reset database selesai.\n');
}

main()
  .catch((error) => {
    process.stderr.write(`Reset gagal: ${(error as Error).message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
