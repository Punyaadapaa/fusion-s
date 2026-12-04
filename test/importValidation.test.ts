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
        cookies: [
          {
            name: "SID",
            value: "secret",
            domain: ".google.com",
            path: "/",
            secure: true,
            httpOnly: true,
            sameSite: "unspecified",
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
    expect(safeValidateImportData(exportedFile())).toMatchObject({ success: true });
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
});
