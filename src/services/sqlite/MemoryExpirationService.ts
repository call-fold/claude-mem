/**
 * MemoryExpirationService - deletes memories that have passed their expiry time
 *
 * Designed to be called periodically (e.g., once per day) by the worker service.
 * Only deletes records with a non-null expires_at_epoch that is in the past.
 * Records with expires_at_epoch = NULL are kept forever (retention disabled).
 */

import type { Database } from 'bun:sqlite';
import { logger } from '../../utils/logger.js';

export interface ExpirationResult {
  /** Number of observations deleted */
  observationsDeleted: number;
  /** Number of session summaries deleted */
  summariesDeleted: number;
  /** Total records deleted */
  totalDeleted: number;
}

/**
 * Delete all observations and session summaries that have expired.
 * Runs as a single transaction for consistency.
 *
 * @param db - SQLite database instance
 * @returns Count of deleted records per table
 */
export function deleteExpiredMemories(db: Database): ExpirationResult {
  const nowEpoch = Date.now();

  const deleteTx = db.transaction(() => {
    const obsResult = db
      .prepare(`DELETE FROM observations WHERE expires_at_epoch IS NOT NULL AND expires_at_epoch < ?`)
      .run(nowEpoch);

    const sumResult = db
      .prepare(`DELETE FROM session_summaries WHERE expires_at_epoch IS NOT NULL AND expires_at_epoch < ?`)
      .run(nowEpoch);

    return {
      observationsDeleted: Number(obsResult.changes),
      summariesDeleted: Number(sumResult.changes),
      totalDeleted: Number(obsResult.changes) + Number(sumResult.changes)
    };
  });

  const result = deleteTx();

  if (result.totalDeleted > 0) {
    logger.info('EXPIRATION', `Deleted ${result.totalDeleted} expired memories`, {
      observations: result.observationsDeleted,
      summaries: result.summariesDeleted
    });
  }

  return result;
}
