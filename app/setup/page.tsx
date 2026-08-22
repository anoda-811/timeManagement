"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import BookmarkDrawer from "@/components/BookmarkDrawer";
import PageHeader from "@/components/PageHeader";
import SortableTaskItem from "@/components/SortableTaskItem";
import {
  addBookmarkEntry,
  loadBookmarks,
  removeBookmark,
  saveBookmark,
} from "@/lib/bookmarks";
import { clearSetupDraft, loadSetupDraft, saveSession, saveSetupDraft } from "@/lib/storage";
import type { Task, TaskBookmark } from "@/lib/types";

function createEmptyTask(): Task {
  return {
    id: crypto.randomUUID(),
    title: "",
    durationSeconds: 5 * 60,
  };
}

function secondsToParts(total: number): { minutes: number; seconds: number } {
  return {
    minutes: Math.floor(total / 60),
    seconds: total % 60,
  };
}

export default function SetupPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([createEmptyTask()]);
  const [loop, setLoop] = useState(false);
  const [bookmarks, setBookmarks] = useState<TaskBookmark[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savedFlash, setSavedFlash] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const overIdRef = useRef<string | null>(null);

  useEffect(() => {
    overIdRef.current = overId;
  }, [overId]);

  useEffect(() => {
    if (!draggingId) return;

    function onPointerMove(e: PointerEvent) {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const taskEl = el?.closest("[data-task-id]") as HTMLElement | null;
      const id = taskEl?.dataset.taskId ?? null;
      if (id) setOverId(id);
    }

    function onPointerUp() {
      const fromId = draggingId;
      const toId = overIdRef.current;
      if (fromId && toId && fromId !== toId) {
        setTasks((prev) => {
          const fromIndex = prev.findIndex((t) => t.id === fromId);
          const toIndex = prev.findIndex((t) => t.id === toId);
          if (fromIndex === -1 || toIndex === -1) return prev;
          const next = [...prev];
          const [moved] = next.splice(fromIndex, 1);
          next.splice(toIndex, 0, moved);
          return next;
        });
      }
      setDraggingId(null);
      setOverId(null);
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [draggingId]);

  useEffect(() => {
    setBookmarks(loadBookmarks());
    const draft = loadSetupDraft();
    if (draft?.tasks.length) {
      setTasks(draft.tasks);
      setLoop(draft.loop);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveSetupDraft({ tasks, loop });
  }, [tasks, loop, hydrated]);

  function updateTask(id: string, patch: Partial<Task>) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  function updateDuration(id: string, minutes: number, seconds: number) {
    const total = Math.max(1, minutes * 60 + seconds);
    updateTask(id, { durationSeconds: total });
  }

  function addTask() {
    setTasks((prev) => [...prev, createEmptyTask()]);
  }

  function removeTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function addBookmarkToTasks(bookmark: TaskBookmark) {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: bookmark.title,
      durationSeconds: bookmark.durationSeconds,
    };

    setTasks((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.title.trim() === "") {
        return [...prev.slice(0, -1), newTask];
      }
      return [...prev, newTask];
    });
  }

  function handleDragHandlePointerDown(
    taskId: string,
    e: React.PointerEvent<HTMLButtonElement>,
  ) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingId(taskId);
    setOverId(taskId);
  }

  function handleSaveBookmark(task: Task) {
    if (!task.title.trim()) return;
    setBookmarks(saveBookmark(task.title, task.durationSeconds));
    setSavedFlash(task.id);
    setTimeout(() => setSavedFlash(null), 1500);
  }

  function handleSaveNewBookmark(title: string, durationSeconds: number) {
    setBookmarks(addBookmarkEntry(title, durationSeconds));
  }

  function handleRemoveBookmark(id: string) {
    setBookmarks(removeBookmark(id));
  }

  function handleReset() {
    clearSetupDraft();
    setTasks([createEmptyTask()]);
    setLoop(false);
  }

  function handleStart() {
    const validTasks = tasks.filter((t) => t.title.trim().length > 0);
    if (validTasks.length === 0) return;

    saveSetupDraft({ tasks, loop });
    saveSession({ tasks: validTasks, loop });
    router.push("/timer");
  }

  const canStart = tasks.some((t) => t.title.trim().length > 0);

  return (
    <>
      <div className="flex flex-1 flex-col px-4 py-8">
        <PageHeader
          backHref="/"
          backLabel="← 戻る"
          title="タスク設定"
          right={
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="ブックマークを開く"
              className="relative flex h-10 w-10 items-center justify-center rounded text-muted transition-colors hover:bg-white/5 hover:text-white"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              {bookmarks.length > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent" />
              )}
            </button>
          }
        />

        <main className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-5">
          <ul className="flex flex-col gap-3">
            {tasks.length === 0 ? (
              <li className="rounded-md border border-dashed border-border-subtle py-10 text-center text-sm text-muted-dim">
                タスクがありません
              </li>
            ) : (
              tasks.map((task, index) => {
              const { minutes, seconds } = secondsToParts(task.durationSeconds);
              const isSaved = savedFlash === task.id;
              return (
                <SortableTaskItem
                  key={task.id}
                  task={task}
                  index={index}
                  minutes={minutes}
                  seconds={seconds}
                  isSaved={isSaved}
                  canDrag={tasks.length > 1}
                  isDragging={draggingId === task.id}
                  isOver={overId === task.id && draggingId !== task.id}
                  onUpdateTitle={(title) => updateTask(task.id, { title })}
                  onUpdateDuration={(m, s) => updateDuration(task.id, m, s)}
                  onSaveBookmark={() => handleSaveBookmark(task)}
                  onRemove={() => removeTask(task.id)}
                  onDragHandlePointerDown={(e) => handleDragHandlePointerDown(task.id, e)}
                />
              );
            })
            )}
          </ul>

          <button
            type="button"
            onClick={addTask}
            className="flex items-center justify-center gap-2 rounded-md border border-dashed border-border-subtle py-3 text-sm font-medium text-muted transition-colors hover:border-accent/50 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
              <path d="M12 5v14M5 12h14" />
            </svg>
            タスクを追加
          </button>

          <label className="flex cursor-pointer items-center justify-between rounded-md border border-border-subtle bg-surface px-4 py-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold">ループ</span>
              <span className="text-xs text-muted">全タスク終了後、最初から繰り返す</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={loop}
              onClick={() => setLoop((v) => !v)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${loop ? "bg-accent" : "bg-border-subtle"}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${loop ? "translate-x-5" : ""}`}
              />
            </button>
          </label>

          <button
            type="button"
            onClick={handleReset}
            className="flex h-11 w-full items-center justify-center rounded border border-border-subtle text-sm font-medium text-muted transition-colors hover:border-accent/50 hover:text-white"
          >
            リセット
          </button>

          <button
            type="button"
            onClick={handleStart}
            disabled={!canStart}
            className="mt-auto flex h-12 w-full items-center justify-center rounded bg-accent text-base font-bold text-white shadow-[0_4px_24px_rgba(229,9,20,0.35)] transition-all hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            スタート
          </button>
        </main>
      </div>

      <BookmarkDrawer
        open={drawerOpen}
        bookmarks={bookmarks}
        onClose={() => setDrawerOpen(false)}
        onSelect={addBookmarkToTasks}
        onRemove={handleRemoveBookmark}
        onSave={handleSaveNewBookmark}
      />
    </>
  );
}
