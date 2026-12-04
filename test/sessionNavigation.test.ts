import { describe, expect, test } from "@jest/globals";
import { nextSessionIndex } from "@popup/utils/sessionNavigation";

describe("nextSessionIndex", () => {
  test("cycles forward and wraps", () => {
    expect(nextSessionIndex(0, 3, "next")).toBe(1);
    expect(nextSessionIndex(2, 3, "next")).toBe(0);
  });

  test("cycles backward and wraps", () => {
    expect(nextSessionIndex(0, 3, "prev")).toBe(2);
    expect(nextSessionIndex(1, 3, "prev")).toBe(0);
  });

  test("starts from the first or last session when none is active", () => {
    expect(nextSessionIndex(-1, 3, "next")).toBe(0);
    expect(nextSessionIndex(-1, 3, "prev")).toBe(2);
  });

  test("returns -1 when there are no sessions", () => {
    expect(nextSessionIndex(-1, 0, "next")).toBe(-1);
  });
});
