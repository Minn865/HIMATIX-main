import { db } from '../database/knex';
import { logger } from '../config/logger';
import type { RequestMeta } from '../types/auth';

export interface AuditEntry {
  actorUserId?: string | null;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  metadata?: Record<string, unknown> | null;
  meta?: RequestMeta;
}

export async function recordAudit(entry: AuditEntry): Promise<void> {
  try {
    await db('audit_logs').insert({
      actor_user_id: entry.actorUserId ?? null,
      action: entry.action,
      target_type: entry.targetType ?? null,
      target_id: entry.targetId ?? null,
      metadata: entry.metadata ? JSON.stringify(entry.metadata) : null,
      ip_address: entry.meta?.ipAddress ?? null,
      user_agent: entry.meta?.userAgent ?? null,
      created_at: new Date(),
    });
  } catch (error) {
    logger.error({ err: error, action: entry.action }, 'Gagal menulis audit log');
  }
}
