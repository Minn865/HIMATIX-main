import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('users', (table) => {
    table.specificType('id', 'CHAR(36)').primary();
    table.string('name', 120).notNullable();
    table.string('email', 190).notNullable().unique('uq_users_email');
    table.string('password_hash', 255).notNullable();
    table.string('phone', 32).nullable();
    table.string('avatar_url', 500).nullable();
    table.string('status', 20).notNullable().defaultTo('active');
    table.datetime('email_verified_at', { precision: 3 }).nullable();
    table.datetime('last_login_at', { precision: 3 }).nullable();
    table.datetime('created_at', { precision: 3 }).notNullable();
    table.datetime('updated_at', { precision: 3 }).notNullable();
    table.index(['status'], 'idx_users_status');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('users');
}
