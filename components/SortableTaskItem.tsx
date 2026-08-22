"use client";

import type { Task } from "@/lib/types";

type SortableTaskItemProps = {
  task: Task;
  index: number;
  minutes: number;
  seconds: number;
  isSaved: boolean;
  canDrag: boolean;
  isDragging: boolean;
  isOver: boolean;
  onUpdateTitle: (title: string) => void;
  onUpdateDuration: (minutes: number, seconds: number) => void;
  onSaveBookmark: () => void;
  onRemove: () => void;
  onDragHandlePointerDown: (e: React.PointerEvent<HTMLButtonElement>) => void;
};

export default function SortableTaskItem({
  task,
  index,
  minutes,
  seconds,
  isSaved,
  canDrag,
  isDragging,
  isOver,
  onUpdateTitle,
  onUpdateDuration,
  onSaveBookmark,
  onRemove,
  onDragHandlePointerDown,
}: SortableTaskItemProps) {
  return (
    <li
      data-task-id={task.id}
      className={`flex flex-col gap-3 rounded-md border bg-surface p-4 transition-all ${
        isDragging
          ? "scale-[0.98] border-accent/50 opacity-50"
          : isOver
            ? "border-accent/60 shadow-[0_0_0_1px_rgba(229,9,20,0.3)]"
            : "border-border-subtle hover:border-white/10"
      }`}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!canDrag}
          onPointerDown={canDrag ? onDragHandlePointerDown : undefined}
          aria-label={canDrag ? "ドラッグして並べ替え" : undefined}
          aria-hidden={!canDrag}
          tabIndex={canDrag ? 0 : -1}
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded ${
            canDrag
              ? "cursor-grab touch-none text-muted-dim active:cursor-grabbing hover:text-white"
              : "pointer-events-none invisible"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
            <circle cx="9" cy="6" r="1.5" />
            <circle cx="15" cy="6" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="9" cy="18" r="1.5" />
            <circle cx="15" cy="18" r="1.5" />
          </svg>
        </button>

        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded bg-accent/15 text-xs font-bold text-accent">
          {index + 1}
        </span>

        <input
          type="text"
          placeholder="タスク名を入力"
          value={task.title}
          onChange={(e) => onUpdateTitle(e.target.value)}
          className="flex-1 bg-transparent text-base font-medium text-white outline-none placeholder:text-muted-dim"
        />

        <button
          type="button"
          onClick={onSaveBookmark}
          disabled={!task.title.trim()}
          aria-label="ブックマークに登録"
          title="ブックマークに登録"
          className={`rounded p-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${isSaved ? "text-accent" : "text-muted-dim hover:bg-white/5 hover:text-accent"}`}
        >
          <svg
            viewBox="0 0 24 24"
            fill={isSaved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={onRemove}
          aria-label="タスクを削除"
          className="rounded p-1.5 text-muted-dim transition-colors hover:bg-white/5 hover:text-accent"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-2 pl-[4.25rem]">
        <label className="text-xs font-medium tracking-wide text-muted uppercase">
          時間
        </label>
        <input
          type="number"
          min={0}
          max={999}
          value={minutes}
          onChange={(e) => onUpdateDuration(parseInt(e.target.value) || 0, seconds)}
          className="w-16 rounded border border-border-subtle bg-surface-elevated px-2 py-1.5 text-center font-mono text-sm text-white outline-none focus:border-accent"
        />
        <span className="text-sm text-muted-dim">分</span>
        <input
          type="number"
          min={0}
          max={59}
          value={seconds}
          onChange={(e) => onUpdateDuration(minutes, parseInt(e.target.value) || 0)}
          className="w-16 rounded border border-border-subtle bg-surface-elevated px-2 py-1.5 text-center font-mono text-sm text-white outline-none focus:border-accent"
        />
        <span className="text-sm text-muted-dim">秒</span>
      </div>
    </li>
  );
}
