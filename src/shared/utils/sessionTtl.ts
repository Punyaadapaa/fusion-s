import { SessionData, SessionTTL } from "@shared/types";

export const DEFAULT_TTL_SETTINGS: SessionTTL = {
  defaultTTL: 7 * 24 * 60 * 60, // 7 days in seconds
  enabled: false,
};

export const TTL_CLEANUP_ALARM = "ttlCleanup";

/**
 * TTL is stored in seconds, timestamps in milliseconds.
 */
export function shouldKeepSession(
  session: SessionData,
  activeSessionIds: Set<string>,
  ttlSettings: SessionTTL,
  nowMs: number = Date.now()
): boolean {
  if (!ttlSettings.enabled || session.ttl === undefined || session.ttl === null) {
    return true;
  }

  // Never drop the session the user is currently on.
  if (activeSessionIds.has(session.id)) {
    return true;
  }

  return nowMs < session.createdAt + session.ttl * 1000;
}
