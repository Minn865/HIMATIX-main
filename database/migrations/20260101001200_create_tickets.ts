import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('tickets', (table) => {
    table.specificType('id', 'CHAR(36)').primary();
    table.specificType('order_id', 'CHAR(36)').notNullable();
    table.specificType('order_item_id', 'CHAR(36)').notNullable();
    table.specificType('event_id', 'CHAR(36)').notNullable();
    table.specificType('ticket_type_id', 'CHAR(36)').notNullable();
    table.specificType('user_id', 'CHAR(36)').notNullable();
    table.string('code', 32).notNullable().unique('uq_tickets_code');
    table.string('qr_token', 80).notNullable().unique('uq_tickets_qr_token');
    table.string('attendee_name', 120).notNullable();
    table.string('attendee_email', 190).nullable();
    table.string('status', 20).notNullable().defaultTo('reserved');
    table.datetime('checked_in_at', { precision: 3 }).nullable();
    table.specificType('checked_in_by', 'CHAR(36)').nullable();
    table.datetime('created_at', { precision: 3 }).notNullable();
    table.datetime('updated_at', { precision: 3 }).notNullable();

    table
      .foreign('order_id', 'fk_tickets_order')
      .references('id')
      .inTable('orders')
      .onDelete('CASCADE');
    table
      .foreign('order_item_id', 'fk_tickets_order_item')
      .references('id')
      .inTable('order_items')
      .onDelete('CASCADE');
    table
      .foreign('event_id', 'fk_tickets_event')
      .references('id')
      .inTable('events')
      .onDelete('RESTRICT');
    table
      .foreign('ticket_type_id', 'fk_tickets_ticket_type')
      .references('id')
      .inTable('ticket_types')
      .onDelete('RESTRICT');
    table
      .foreign('user_id', 'fk_tickets_user')
      .references('id')
      .inTable('users')
      .onDelete('RESTRICT');
    table
      .foreign('checked_in_by', 'fk_tickets_checked_in_by')
      .references('id')
      .inTable('users')
      .onDelete('SET NULL');

    table.index(['event_id', 'status'], 'idx_tickets_event_status');
    table.index(['order_id'], 'idx_tickets_order');
    table.index(['user_id', 'status'], 'idx_tickets_user_status');
    table.index(['ticket_type_id'], 'idx_tickets_ticket_type');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('tickets');
}
