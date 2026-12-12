import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('ticket_types', (table) => {
    table.specificType('id', 'CHAR(36)').primary();
    table.specificType('event_id', 'CHAR(36)').notNullable();
    table.string('name', 100).notNullable();
    table.string('description', 300).nullable();
    table.integer('price').unsigned().notNullable().defaultTo(0);
    table.integer('quota').unsigned().notNullable();
    table.integer('sold_count').unsigned().notNullable().defaultTo(0);
    table.integer('max_per_order').unsigned().notNullable().defaultTo(4);
    table.datetime('sales_start', { precision: 3 }).nullable();
    table.datetime('sales_end', { precision: 3 }).nullable();
    table.string('status', 20).notNullable().defaultTo('active');
    table.integer('sort_order').notNullable().defaultTo(0);
    table.datetime('created_at', { precision: 3 }).notNullable();
    table.datetime('updated_at', { precision: 3 }).notNullable();

    table
      .foreign('event_id', 'fk_ticket_types_event')
      .references('id')
      .inTable('events')
      .onDelete('CASCADE');

    table.index(['event_id', 'status'], 'idx_ticket_types_event_status');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('ticket_types');
}
