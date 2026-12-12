import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('event_categories', (table) => {
    table.specificType('id', 'CHAR(36)').primary();
    table.string('name', 80).notNullable();
    table.string('slug', 90).notNullable().unique('uq_event_categories_slug');
    table.string('icon', 40).nullable();
    table.integer('sort_order').notNullable().defaultTo(0);
    table.datetime('created_at', { precision: 3 }).notNullable();
    table.datetime('updated_at', { precision: 3 }).notNullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('event_categories');
}
