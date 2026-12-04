import { ChromeApiService } from "@popup/services/chromeApi.service";
import { SessionData, SessionTTL } from "@shared/types";
import { handleError } from "@shared/utils/errorHandling";
import { DEFAULT_TTL_SETTINGS, TTL_CLEANUP_ALARM, shouldKeepSession } from "@shared/utils/sessionTtl";

export class TTLCleanupService {
  private chromeApi = new ChromeApiService();
  private cleanupInterval = 60 * 60 * 1000; // 1 hour in milliseconds

  async initialize(): Promise<void> {
    chrome.alarms.create(TTL_CLEANUP_ALARM, {
      periodInMinutes: this.cleanupInterval / (60 * 1000),
    });

    await this.cleanupExpiredSessions();
  }

  async cleanupExpiredSessions(): Promise<void> {
    try {
      const storage = await this.chromeApi.getStorageData<{
        sessions: SessionData[];
        activeSessions: Record<string, string>;
        ttlSettings: SessionTTL;
      }>(["sessions", "activeSessions", "ttlSettings"]);

      const sessions = storage.sessions || [];
      const ttlSettings = storage.ttlSettings || DEFAULT_TTL_SETTINGS;
      const activeSessionIds = new Set(Object.values(storage.activeSessions || {}));

      const validSessions = sessions.filter((session) => shouldKeepSession(session, activeSessionIds, ttlSettings));

      if (validSessions.length !== sessions.length) {
        await this.chromeApi.setStorageData({ sessions: validSessions });
      }
    } catch (error) {
      console.error("Error in TTL cleanup service:", handleError(error, "TTLCleanupService.cleanupExpiredSessions"));
    }
  }

  async setTTLSettings(settings: SessionTTL): Promise<void> {
    try {
      const storage = await this.chromeApi.getStorageData<{ sessions: SessionData[] }>(["sessions"]);

      await this.chromeApi.setStorageData({
        sessions: storage.sessions || [],
        ttlSettings: settings,
      });
    } catch (error) {
      throw new Error(handleError(error, "TTLCleanupService.setTTLSettings"));
    }
  }
}
