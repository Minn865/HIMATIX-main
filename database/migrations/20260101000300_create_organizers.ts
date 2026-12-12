import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('organizers', (table) => {
    table.specificType('id', 'CHAR(36)').primary();
    table.specificType('owner_user_id', 'CHAR(36)').notNullable();
    table.string('name', 150).notNullable();
    table.string('slug', 160).notNullable().unique('uq_organizers_slug');
    table.text('description').nullable();
    table.string('logo_url', 500).nullable();
    table.string('status', 20).notNullable().defaultTo('pending');
    table.datetime('verified_at', { precision: 3 }).nullable();
    table.datetime('created_at', { precision: 3 }).notNullable();
    table.datetime('updated_at', { precision: 3 }).notNullable();
    table.datetime('deleted_at', { precision: 3 }).nullable();
    table.index(['status'], 'idx_organizers_status');
    table
      .foreign('owner_user_id', 'fk_organizers_owner')
      .references('id')
      .inTable('users')
      .onDelete('RESTRICT');
  });

  await knex.schema.createTable('organizer_members', (table) => {
    table.specificType('organizer_id', 'CHAR(36)').notNullable();
    table.specificType('user_id', 'CHAR(36)').notNullable();
    table.string('title', 80).nullable();
    table.datetime('created_at', { precision: 3 }).notNullable();
    table.primary(['organizer_id', 'user_id']);
    table
      .foreign('organizer_id', 'fk_organizer_members_organizer')
      .references('id')
      .inTable('organizers')
      .onDelete('CASCADE');
    table
      .foreign('user_id', 'fk_organizer_members_user')
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('organizer_members');
  await knex.schema.dropTableIfExists('organizers');
}
