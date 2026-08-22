import type { SessionConfig } from "./types";

const SESSION_KEY = "tm-session";
const SETUP_KEY = "tm-setup-draft";

export function saveSession(config: SessionConfig): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(config));
}

export function loadSession(): SessionConfig | null {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionConfig;
  } catch {
    return null;
  }
}

export function saveSetupDraft(draft: SessionConfig): void {
  localStorage.setItem(SETUP_KEY, JSON.stringify(draft));
}

export function loadSetupDraft(): SessionConfig | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(SETUP_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionConfig;
  } catch {
    return null;
  }
}

export function clearSetupDraft(): void {
  localStorage.removeItem(SETUP_KEY);
}
