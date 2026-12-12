import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('roles', (table) => {
    table.specificType('id', 'CHAR(36)').primary();
    table.string('key', 50).notNullable().unique('uq_roles_key');
    table.string('name', 80).notNullable();
    table.string('description', 255).nullable();
    table.boolean('is_system').notNullable().defaultTo(true);
    table.datetime('created_at', { precision: 3 }).notNullable();
    table.datetime('updated_at', { precision: 3 }).notNullable();
  });

  await knex.schema.createTable('permissions', (table) => {
    table.specificType('id', 'CHAR(36)').primary();
    table.string('key', 100).notNullable().unique('uq_permissions_key');
    table.string('description', 255).nullable();
    table.datetime('created_at', { precision: 3 }).notNullable();
    table.datetime('updated_at', { precision: 3 }).notNullable();
  });

  await knex.schema.createTable('role_permissions', (table) => {
    table.specificType('role_id', 'CHAR(36)').notNullable();
    table.specificType('permission_id', 'CHAR(36)').notNullable();
    table.primary(['role_id', 'permission_id']);
    table
      .foreign('role_id', 'fk_role_permissions_role')
      .references('id')
      .inTable('roles')
      .onDelete('CASCADE');
    table
      .foreign('permission_id', 'fk_role_permissions_permission')
      .references('id')
      .inTable('permissions')
      .onDelete('CASCADE');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('role_permissions');
  await knex.schema.dropTableIfExists('permissions');
  await knex.schema.dropTableIfExists('roles');
}
