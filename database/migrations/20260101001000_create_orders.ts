import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('orders', (table) => {
    table.specificType('id', 'CHAR(36)').primary();
    table.string('order_number', 32).notNullable().unique('uq_orders_number');
    table.specificType('user_id', 'CHAR(36)').notNullable();
    table.specificType('event_id', 'CHAR(36)').notNullable();
    table.string('status', 20).notNullable().defaultTo('pending');
    table.integer('subtotal').unsigned().notNullable();
    table.integer('service_fee').unsigned().notNullable().defaultTo(0);
    table.integer('total').unsigned().notNullable();
    table.string('currency', 3).notNullable().defaultTo('IDR');
    table.string('payment_method', 30).nullable();
    table.string('payment_reference', 100).nullable();
    table.datetime('paid_at', { precision: 3 }).nullable();
    table.datetime('expires_at', { precision: 3 }).notNullable();
    table.datetime('created_at', { precision: 3 }).notNullable();
    table.datetime('updated_at', { precision: 3 }).notNullable();

    table
      .foreign('user_id', 'fk_orders_user')
      .references('id')
      .inTable('users')
      .onDelete('RESTRICT');
    table
      .foreign('event_id', 'fk_orders_event')
      .references('id')
      .inTable('events')
      .onDelete('RESTRICT');

    table.index(['user_id', 'created_at'], 'idx_orders_user_created');
    table.index(['event_id', 'status'], 'idx_orders_event_status');
    table.index(['status', 'expires_at'], 'idx_orders_status_expiry');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('orders');
}
