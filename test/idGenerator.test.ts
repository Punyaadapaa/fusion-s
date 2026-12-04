import { describe, expect, test } from "@jest/globals";
import { generateId } from "@shared/utils/idGenerator";

describe("generateId", () => {
  test("generates unique ids", () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));

    expect(ids.size).toBe(100);
  });
});
