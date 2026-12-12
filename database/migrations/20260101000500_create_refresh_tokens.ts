import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('refresh_tokens', (table) => {
    table.bigIncrements('id');
    table.specificType('user_id', 'CHAR(36)').notNullable();
    table.specificType('token_hash', 'CHAR(64)').notNullable().unique('uq_refresh_tokens_hash');
    table.specificType('family_id', 'CHAR(36)').notNullable();
    table.string('user_agent', 255).nullable();
    table.string('ip_address', 45).nullable();
    table.datetime('expires_at', { precision: 3 }).notNullable();
    table.datetime('revoked_at', { precision: 3 }).nullable();
    table.bigInteger('replaced_by_id').unsigned().nullable();
    table.datetime('created_at', { precision: 3 }).notNullable();

    table
      .foreign('user_id', 'fk_refresh_tokens_user')
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table.index(['user_id'], 'idx_refresh_tokens_user');
    table.index(['expires_at'], 'idx_refresh_tokens_expires');
    table.index(['family_id'], 'idx_refresh_tokens_family');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('refresh_tokens');
}
