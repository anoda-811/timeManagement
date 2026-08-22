import type { TaskBookmark } from "./types";

const STORAGE_KEY = "tm-bookmarks";

export function loadBookmarks(): TaskBookmark[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as TaskBookmark[];
  } catch {
    return [];
  }
}

function persist(bookmarks: TaskBookmark[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
}

export function saveBookmark(
  title: string,
  durationSeconds: number,
): TaskBookmark[] {
  const trimmed = title.trim();
  if (!trimmed) return loadBookmarks();

  const bookmarks = loadBookmarks();
  const existing = bookmarks.find((b) => b.title === trimmed);

  if (existing) {
    existing.durationSeconds = durationSeconds;
    persist(bookmarks);
    return [...bookmarks];
  }

  const updated = [
    ...bookmarks,
    { id: crypto.randomUUID(), title: trimmed, durationSeconds },
  ];
  persist(updated);
  return updated;
}

export function removeBookmark(id: string): TaskBookmark[] {
  const updated = loadBookmarks().filter((b) => b.id !== id);
  persist(updated);
  return updated;
}

export function addBookmarkEntry(
  title: string,
  durationSeconds: number,
): TaskBookmark[] {
  return saveBookmark(title, Math.max(1, durationSeconds));
}
