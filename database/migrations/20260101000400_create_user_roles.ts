import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('user_roles', (table) => {
    table.specificType('user_id', 'CHAR(36)').notNullable();
    table.specificType('role_id', 'CHAR(36)').notNullable();
    table.specificType('assigned_by', 'CHAR(36)').nullable();
    table.datetime('created_at', { precision: 3 }).notNullable();

    table.primary(['user_id', 'role_id']);

    table
      .foreign('user_id', 'fk_user_roles_user')
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table
      .foreign('role_id', 'fk_user_roles_role')
      .references('id')
      .inTable('roles')
      .onDelete('CASCADE');
    table
      .foreign('assigned_by', 'fk_user_roles_assigned_by')
      .references('id')
      .inTable('users')
      .onDelete('SET NULL');

    table.index(['role_id'], 'idx_user_roles_role');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('user_roles');
}
