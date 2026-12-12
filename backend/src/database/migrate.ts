import { db, closeDb } from './knex';

async function main(): Promise<void> {
  const [batch, migrations] = await db.migrate.latest();
  const list = migrations as string[];

  if (list.length === 0) {
    process.stdout.write('Database sudah pada versi terbaru.\n');
  } else {
    process.stdout.write(`Migration batch ${batch} selesai: ${list.length} file.\n`);
    list.forEach((file) => process.stdout.write(`  - ${file}\n`));
  }
}

main()
  .catch((error) => {
    process.stderr.write(`Migration gagal: ${(error as Error).message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
