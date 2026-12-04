import { StorageHandler } from "@background/handlers/storage.handler";
import { afterEach, describe, expect, test } from "@jest/globals";

const originalChrome = (globalThis as { chrome?: unknown }).chrome;

afterEach(() => {
  (globalThis as { chrome?: unknown }).chrome = originalChrome;
});

describe("StorageHandler.getStorageData", () => {
  test("throws instead of saving an empty session when the page cannot be read", async () => {
    (globalThis as { chrome?: unknown }).chrome = {
      tabs: { get: async () => ({ url: "https://example.com" }) },
      permissions: {
        getAll: async () => ({ origins: ["<all_urls>"] }),
        request: async () => true,
      },
      scripting: {
        executeScript: async () => {
          throw new Error("Cannot access contents of the page");
        },
      },
    };

    const handler = new StorageHandler();

    await expect(handler.getStorageData(1)).rejects.toThrow("Cannot access");
  });
});
