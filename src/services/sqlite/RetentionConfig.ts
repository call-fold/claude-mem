/**
 * RetentionConfig - module-level singleton for memory retention settings
 *
 * Provides a lightweight, import-safe way to share retention configuration
 * with store functions without threading parameters through every call site.
 * Initialized once at worker startup from SettingsDefaultsManager.
 */

let retentionDays = 0;

/**
 * Configure the number of days before memories expire.
 * Call this once during worker initialization.
 * @param days - Number of days to retain memories (0 = never expire)
 */
export function setRetentionDays(days: number): void {
  retentionDays = Math.max(0, Math.floor(days));
}

/**
 * Get the current retention period in days.
 */
export function getRetentionDays(): number {
  return retentionDays;
}

/**
 * Compute the expiry epoch for a memory created at a given time.
 * Returns null if retention is disabled (retentionDays === 0).
 *
 * @param createdAtEpoch - Millisecond epoch when the memory was created
 * @returns Millisecond epoch when the memory should expire, or null
 */
export function computeExpiresAtEpoch(createdAtEpoch: number): number | null {
  if (retentionDays <= 0) return null;
  return createdAtEpoch + retentionDays * 24 * 60 * 60 * 1000;
}
