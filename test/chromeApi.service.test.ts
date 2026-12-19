import { describe, expect, test } from "@jest/globals";
import { describeSendMessageError } from "@popup/services/chromeApi.service";

describe("describeSendMessageError", () => {
  test("explains how to recover when the background worker is not running", () => {
    const message = describeSendMessageError("Could not establish connection. Receiving end does not exist.");

    expect(message).toContain("dist/chrome");
  });

  test("passes other errors through unchanged", () => {
    expect(describeSendMessageError("Storage unavailable")).toBe("Storage unavailable");
  });
});
