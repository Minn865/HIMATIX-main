import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('order_items', (table) => {
    table.specificType('id', 'CHAR(36)').primary();
    table.specificType('order_id', 'CHAR(36)').notNullable();
    table.specificType('ticket_type_id', 'CHAR(36)').notNullable();
    table.string('ticket_type_name', 100).notNullable();
    table.integer('unit_price').unsigned().notNullable();
    table.integer('quantity').unsigned().notNullable();
    table.integer('subtotal').unsigned().notNullable();
    table.datetime('created_at', { precision: 3 }).notNullable();

    table
      .foreign('order_id', 'fk_order_items_order')
      .references('id')
      .inTable('orders')
      .onDelete('CASCADE');
    table
      .foreign('ticket_type_id', 'fk_order_items_ticket_type')
      .references('id')
      .inTable('ticket_types')
      .onDelete('RESTRICT');

    table.index(['order_id'], 'idx_order_items_order');
    table.index(['ticket_type_id'], 'idx_order_items_ticket_type');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('order_items');
}
