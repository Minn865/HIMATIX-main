import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('organizer_member_roles', (table) => {
    table.specificType('organizer_id', 'CHAR(36)').notNullable();
    table.specificType('user_id', 'CHAR(36)').notNullable();
    table.specificType('role_id', 'CHAR(36)').notNullable();
    table.specificType('assigned_by', 'CHAR(36)').nullable();
    table.datetime('created_at', { precision: 3 }).notNullable();

    table.primary(['organizer_id', 'user_id', 'role_id']);

    table
      .foreign('organizer_id', 'fk_omr_organizer')
      .references('id')
      .inTable('organizers')
      .onDelete('CASCADE');
    table
      .foreign(['organizer_id', 'user_id'], 'fk_omr_member')
      .references(['organizer_id', 'user_id'])
      .inTable('organizer_members')
      .onDelete('CASCADE');
    table
      .foreign('role_id', 'fk_omr_role')
      .references('id')
      .inTable('roles')
      .onDelete('RESTRICT');
    table
      .foreign('assigned_by', 'fk_omr_assigned_by')
      .references('id')
      .inTable('users')
      .onDelete('SET NULL');

    table.index(['user_id'], 'idx_omr_user');
    table.index(['role_id'], 'idx_omr_role');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('organizer_member_roles');
}
