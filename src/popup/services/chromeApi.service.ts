import { MessageResponse, MessageType } from "@shared/types";

// "Receiving end does not exist" means the background service worker never started,
// usually because the Firefox build (background.scripts) was loaded in Chrome.
export function describeSendMessageError(error: string): string {
  return error.includes("Receiving end does not exist")
    ? "Background service is not running. Reload the extension and load the Chrome build (dist/chrome), not the Firefox build."
    : error;
}

export class ChromeApiService {
  async getCurrentTab(): Promise<chrome.tabs.Tab> {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs.length === 0) {
      throw new Error("No active tab found");
    }
    return tabs[0];
  }

  async sendMessage<T>(message: MessageType): Promise<MessageResponse<T>> {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(message, (response: MessageResponse<T>) => {
        if (chrome.runtime.lastError) {
          const error = chrome.runtime.lastError.message ?? "Unknown extension error";
          resolve({
            success: false,
            error: describeSendMessageError(error),
          });
        } else if (!response) {
          resolve({ success: false, error: "No response from background" });
        } else {
          resolve(response);
        }
      });
    });
  }

  async getStorageData<T>(keys: (keyof T)[]): Promise<T> {
    return chrome.storage.local.get(keys) as Promise<T>;
  }

  async setStorageData(data: Record<string, unknown>): Promise<void> {
    return chrome.storage.local.set(data);
  }
}
