import { afterEach, describe, expect, test } from "@jest/globals";
import { ChromeApiService } from "@popup/services/chromeApi.service";

const originalChrome = globalThis.chrome;

afterEach(() => {
  globalThis.chrome = originalChrome;
});

describe("ChromeApiService.sendMessage", () => {
  test("explains how to recover when the background worker is not running", async () => {
    globalThis.chrome = {
      runtime: {
        lastError: { message: "Could not establish connection. Receiving end does not exist." },
        sendMessage: (_message: unknown, callback: (response?: unknown) => void) => callback(undefined),
      },
    } as unknown as typeof chrome;

    const response = await new ChromeApiService().sendMessage({
      action: "getCurrentSession",
      domain: "example.com",
      tabId: 1,
    });

    expect(response.success).toBe(false);
    expect(response.error).toContain("dist/chrome");
  });
});
