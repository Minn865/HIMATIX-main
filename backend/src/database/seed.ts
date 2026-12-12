import { env } from '../config/env';
import { db, closeDb } from './knex';
import { runDevelopmentSeed } from './seeds/development';

async function main(): Promise<void> {
  if (env.isProduction) {
    process.stderr.write('Seed development tidak boleh dijalankan pada production.\n');
    process.exitCode = 1;
    return;
  }

  await runDevelopmentSeed(db);
  process.stdout.write('Seed development selesai.\n');
  process.stdout.write('Akun demo (password: Password123!):\n');
  process.stdout.write('  customer@himatix.dev | owner@himatix.dev | admin@himatix.dev\n');
  process.stdout.write('  staff@himatix.dev | checkin@himatix.dev | superadmin@himatix.dev\n');
}

main()
  .catch((error) => {
    process.stderr.write(`Seed gagal: ${(error as Error).message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
