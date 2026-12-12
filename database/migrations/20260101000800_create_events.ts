import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('events', (table) => {
    table.specificType('id', 'CHAR(36)').primary();
    table.specificType('organizer_id', 'CHAR(36)').notNullable();
    table.specificType('category_id', 'CHAR(36)').notNullable();
    table.string('title', 180).notNullable();
    table.string('slug', 200).notNullable().unique('uq_events_slug');
    table.string('summary', 300).nullable();
    table.text('description').nullable();
    table.string('banner_url', 500).nullable();
    table.string('venue_name', 150).nullable();
    table.string('venue_address', 300).nullable();
    table.string('city', 100).nullable();
    table.datetime('starts_at', { precision: 3 }).notNullable();
    table.datetime('ends_at', { precision: 3 }).notNullable();
    table.string('timezone', 64).notNullable().defaultTo('Asia/Jakarta');
    table.string('status', 20).notNullable().defaultTo('draft');
    table.boolean('is_featured').notNullable().defaultTo(false);
    table.datetime('published_at', { precision: 3 }).nullable();
    table.datetime('created_at', { precision: 3 }).notNullable();
    table.datetime('updated_at', { precision: 3 }).notNullable();
    table.datetime('deleted_at', { precision: 3 }).nullable();

    table
      .foreign('organizer_id', 'fk_events_organizer')
      .references('id')
      .inTable('organizers')
      .onDelete('RESTRICT');
    table
      .foreign('category_id', 'fk_events_category')
      .references('id')
      .inTable('event_categories')
      .onDelete('RESTRICT');

    table.index(['status', 'starts_at'], 'idx_events_status_start');
    table.index(['is_featured'], 'idx_events_featured');
    table.index(['category_id'], 'idx_events_category');
    table.index(['organizer_id'], 'idx_events_organizer');
    table.index(['city'], 'idx_events_city');
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('events');
}
