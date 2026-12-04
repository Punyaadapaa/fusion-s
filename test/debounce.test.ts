import { describe, expect, test } from "@jest/globals";
import { Debouncer } from "@shared/utils/debounce";

describe("Debouncer.debounceAsync", () => {
  test("runs only the latest call and settles every caller with its result", async () => {
    const debouncer = new Debouncer();
    const calls: number[] = [];

    const first = debouncer.debounceAsync(
      "switch",
      async () => {
        calls.push(1);
        return "first";
      },
      20
    );
    const second = debouncer.debounceAsync(
      "switch",
      async () => {
        calls.push(2);
        return "second";
      },
      20
    );

    await expect(first).resolves.toBe("second");
    await expect(second).resolves.toBe("second");
    expect(calls).toEqual([2]);
  });

  test("rejects every caller when the latest call fails", async () => {
    const debouncer = new Debouncer();

    const first = debouncer.debounceAsync("switch", async () => "first", 20);
    const second = debouncer.debounceAsync(
      "switch",
      async () => {
        throw new Error("boom");
      },
      20
    );

    await expect(first).rejects.toThrow("boom");
    await expect(second).rejects.toThrow("boom");
  });

  test("flush runs pending work immediately instead of hanging", async () => {
    const debouncer = new Debouncer();
    const pending = debouncer.debounceAsync("save", async () => 42, 60_000);

    await Promise.all(debouncer.flush());

    await expect(pending).resolves.toBe(42);
  });
});
