"use client";

import { useEffect, useState } from "react";
import type { TaskBookmark } from "@/lib/types";

function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  if (s === 0) return `${m}分`;
  return `${m}分${s}秒`;
}

type BookmarkDrawerProps = {
  open: boolean;
  bookmarks: TaskBookmark[];
  onClose: () => void;
  onSelect: (bookmark: TaskBookmark) => void;
  onRemove: (id: string) => void;
  onSave: (title: string, durationSeconds: number) => void;
};

export default function BookmarkDrawer({
  open,
  bookmarks,
  onClose,
  onSelect,
  onRemove,
  onSave,
}: BookmarkDrawerProps) {
  const [visible, setVisible] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newMinutes, setNewMinutes] = useState(5);
  const [newSeconds, setNewSeconds] = useState(0);

  useEffect(() => {
    if (open) {
      setVisible(true);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function handleTransitionEnd() {
    if (!open) setVisible(false);
  }

  function handleSaveNew() {
    const title = newTitle.trim();
    if (!title) return;
    const durationSeconds = Math.max(1, newMinutes * 60 + newSeconds);
    onSave(title, durationSeconds);
    setNewTitle("");
    setNewMinutes(5);
    setNewSeconds(0);
  }

  if (!open && !visible) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="閉じる"
        onClick={onClose}
        className={`absolute inset-0 bg-black/70 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />

      <aside
        onTransitionEnd={handleTransitionEnd}
        className={`absolute top-0 right-0 flex h-full w-full max-w-sm flex-col border-l border-border-subtle bg-surface shadow-[-8px_0_40px_rgba(0,0,0,0.6)] transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <header className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <div>
            <h2 className="text-base font-bold">ブックマーク</h2>
            <p className="text-xs text-muted">タップでタスクに追加</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="rounded p-2 text-muted transition-colors hover:bg-white/5 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
          <ul className="flex flex-col gap-2">
            {bookmarks.length === 0 ? (
              <li className="rounded-md border border-dashed border-border-subtle py-10 text-center text-sm text-muted-dim">
                ブックマークがありません
              </li>
            ) : (
              bookmarks.map((bookmark) => (
                <li
                  key={bookmark.id}
                  className="group flex items-center gap-2 rounded-md border border-border-subtle bg-surface-elevated transition-colors hover:border-accent/40"
                >
                  <button
                    type="button"
                    onClick={() => onSelect(bookmark)}
                    className="flex flex-1 flex-col items-start gap-0.5 px-4 py-3 text-left"
                  >
                    <span className="font-medium text-white">{bookmark.title}</span>
                    <span className="text-xs text-muted">
                      {formatDuration(bookmark.durationSeconds)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(bookmark.id)}
                    aria-label={`「${bookmark.title}」を削除`}
                    className="mr-2 rounded p-2 text-muted-dim transition-all hover:bg-white/5 hover:text-accent sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    </svg>
                  </button>
                </li>
              ))
            )}
          </ul>

          <div className="mt-auto rounded-md border border-border-subtle bg-surface-elevated p-4">
            <p className="mb-3 text-xs font-semibold tracking-wide text-muted uppercase">
              新規登録
            </p>
            <input
              type="text"
              placeholder="タスク名"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="mb-3 w-full rounded border border-border-subtle bg-black px-3 py-2 text-sm text-white outline-none placeholder:text-muted-dim focus:border-accent"
            />
            <div className="mb-3 flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={999}
                value={newMinutes}
                onChange={(e) => setNewMinutes(parseInt(e.target.value) || 0)}
                className="w-16 rounded border border-border-subtle bg-black px-2 py-1.5 text-center font-mono text-sm text-white outline-none focus:border-accent"
              />
              <span className="text-sm text-muted-dim">分</span>
              <input
                type="number"
                min={0}
                max={59}
                value={newSeconds}
                onChange={(e) => setNewSeconds(parseInt(e.target.value) || 0)}
                className="w-16 rounded border border-border-subtle bg-black px-2 py-1.5 text-center font-mono text-sm text-white outline-none focus:border-accent"
              />
              <span className="text-sm text-muted-dim">秒</span>
            </div>
            <button
              type="button"
              onClick={handleSaveNew}
              disabled={!newTitle.trim()}
              className="w-full rounded bg-accent py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              登録する
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
