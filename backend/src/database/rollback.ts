import { db, closeDb } from './knex';

async function main(): Promise<void> {
  const [batch, migrations] = await db.migrate.rollback(undefined, true);
  const list = migrations as string[];

  if (list.length === 0) {
    process.stdout.write('Tidak ada migration untuk di-rollback.\n');
  } else {
    process.stdout.write(`Rollback batch ${batch} selesai: ${list.length} file.\n`);
    list.forEach((file) => process.stdout.write(`  - ${file}\n`));
  }
}

main()
  .catch((error) => {
    process.stderr.write(`Rollback gagal: ${(error as Error).message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
