import { EncryptionSettings } from "./crypto.types";
import { ActiveSessions, SessionData, SessionTTL } from "./session.types";

export interface PopupState {
  currentDomain: string;
  currentTab: chrome.tabs.Tab;
  sessions: SessionData[];
  activeSessions: ActiveSessions;
  currentRenameSessionId: string;
  currentDeleteSessionId: string;
  ttlSettings: SessionTTL;
  encryptionSettings: EncryptionSettings;
}

export interface PopupElements {
  currentSite: HTMLElement;
  saveBtn: HTMLButtonElement;
  newSessionBtn: HTMLButtonElement;
  sessionsList: HTMLElement;
  saveModal: HTMLElement;
  renameModal: HTMLElement;
  deleteModal: HTMLElement;
  sessionNameInput: HTMLInputElement;
  newSessionNameInput: HTMLInputElement;
}
