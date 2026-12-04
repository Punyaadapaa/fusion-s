import { describe, expect, test } from "@jest/globals";
import { safeValidateImportData } from "@shared/utils/importValidation";

function exportedFile() {
  return {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    sessions: [
      {
        id: "s1",
        name: "Google",
        domain: "google.com",
        createdAt: Date.now(),
        lastUsed: Date.now(),
        order: 0,
        ttl: 120,
        cookies: [
          {
            name: "SID",
            value: "secret",
            domain: ".google.com",
            path: "/",
            secure: true,
            httpOnly: true,
            sameSite: "unspecified",
            partitionKey: { topLevelSite: "https://example.com", hasCrossSiteAncestor: false },
          },
        ],
        localStorage: {},
        sessionStorage: {},
      },
    ],
  };
}

describe("safeValidateImportData", () => {
  test("accepts a file exported by the extension", () => {
    const result = safeValidateImportData(exportedFile());

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.sessions[0].ttl).toBe(120);
      expect(result.data.sessions[0].cookies[0].partitionKey).toEqual({
        topLevelSite: "https://example.com",
        hasCrossSiteAncestor: false,
      });
    }
  });

  test("reports a readable error instead of throwing on invalid data", () => {
    const invalid = exportedFile();
    invalid.sessions[0].name = "";

    const result = safeValidateImportData(invalid);

    expect(result.success).toBe(false);
    if (result.success === false) {
      expect(result.error).toContain("sessions.0.name");
    }
  });

  test("rejects files without the expected top-level metadata", () => {
    const file = exportedFile() as Record<string, unknown>;
    delete file.version;

    expect(safeValidateImportData(file).success).toBe(false);
  });
});
