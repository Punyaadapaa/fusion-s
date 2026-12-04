import { describe, expect, test } from "@jest/globals";
import type { SessionData, SessionTTL } from "@shared/types";
import { shouldKeepSession } from "@shared/utils/sessionTtl";

const now = 1_700_000_000_000;

function session(overrides: Partial<SessionData>): SessionData {
  return {
    id: "s1",
    name: "Session",
    domain: "example.com",
    createdAt: now,
    lastUsed: now,
    order: 0,
    cookies: [],
    localStorage: {},
    sessionStorage: {},
    ...overrides,
  };
}

const enabled: SessionTTL = { defaultTTL: 60, enabled: true };

describe("shouldKeepSession", () => {
  test("keeps sessions when TTL is disabled or the session has no TTL", () => {
    expect(shouldKeepSession(session({ ttl: 1 }), new Set(), { defaultTTL: 60, enabled: false }, now)).toBe(true);
    expect(shouldKeepSession(session({}), new Set(), enabled, now)).toBe(true);
  });

  test("keeps a session that has not expired", () => {
    expect(shouldKeepSession(session({ ttl: 60, createdAt: now - 59_000 }), new Set(), enabled, now)).toBe(true);
  });

  test("drops a session once its TTL in seconds has elapsed", () => {
    expect(shouldKeepSession(session({ ttl: 60, createdAt: now - 61_000 }), new Set(), enabled, now)).toBe(false);
  });

  test("never drops the session that is currently active", () => {
    expect(shouldKeepSession(session({ ttl: 60, createdAt: now - 61_000 }), new Set(["s1"]), enabled, now)).toBe(true);
  });

  test("treats a zero TTL as expired instead of immortal", () => {
    expect(shouldKeepSession(session({ ttl: 0 }), new Set(), enabled, now)).toBe(false);
  });
});
