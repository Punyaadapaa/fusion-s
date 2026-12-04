import { describe, expect, test } from "@jest/globals";
import { validateSessionName } from "@shared/utils/validation";

describe("validateSessionName", () => {
  test("falls back to a default for an empty name", () => {
    expect(validateSessionName("   ")).toBe("Unnamed Session");
  });

  test("trims and caps names at the import schema limit", () => {
    const name = `  ${"a".repeat(150)}  `;

    expect(validateSessionName(name)).toHaveLength(100);
  });
});
