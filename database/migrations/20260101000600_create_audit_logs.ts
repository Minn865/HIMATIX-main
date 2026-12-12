import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('audit_logs', (table) => {
    table.bigIncrements('id');
    table.specificType('actor_user_id', 'CHAR(36)').nullable();
    table.string('action', 100).notNullable();
    table.string('target_type', 50).nullable();
    table.specificType('target_id', 'CHAR(36)').nullable();
    table.json('metadata').nullable();
    table.string('ip_address', 45).nullable();
    table.string('user_agent', 255).nullable();
    table.datetime('created_at', { precision: 3 }).notNullable();

    table
      .foreign('actor_user_id', 'fk_audit_logs_actor')
      .references('id')
      .inTable('users')
      .onDelete('SET NULL');
    table.index(['actor_user_id'], 'idx_audit_logs_actor');
    table.index(['target_type', 'target_id'], 'idx_audit_logs_target');
    table.index(['created_at'], 'idx_audit_logs_created');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('audit_logs');
}
