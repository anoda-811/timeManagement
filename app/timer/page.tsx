"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import CircularTimer from "@/components/CircularTimer";
import PageHeader from "@/components/PageHeader";
import { loadSession, saveSession, saveSetupDraft } from "@/lib/storage";
import { playCorrectSound, playFinishSound } from "@/lib/sounds";
import type { SessionConfig } from "@/lib/types";

export default function TimerPage() {
  const router = useRouter();
  const [config, setConfig] = useState<SessionConfig | null>(null);
  const [taskIndex, setTaskIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [finished, setFinished] = useState(false);
  const taskIndexRef = useRef(0);
  const prevRemainingRef = useRef<number | null>(null);

  useEffect(() => {
    taskIndexRef.current = taskIndex;
  }, [taskIndex]);

  useEffect(() => {
    const session = loadSession();
    if (!session || session.tasks.length === 0) {
      router.replace("/setup");
      return;
    }
    setConfig(session);
    setRemainingSeconds(session.tasks[0].durationSeconds);
  }, [router]);

  const currentTask = config?.tasks[taskIndex];
  const totalSeconds = currentTask?.durationSeconds ?? 1;
  const progress = Math.min(1, Math.max(0, 1 - remainingSeconds / totalSeconds));

  const prevTask = config
    ? config.loop
      ? config.tasks[(taskIndex - 1 + config.tasks.length) % config.tasks.length]
      : taskIndex > 0
        ? config.tasks[taskIndex - 1]
        : null
    : null;

  const nextTask = config
    ? config.loop
      ? config.tasks[(taskIndex + 1) % config.tasks.length]
      : taskIndex + 1 < config.tasks.length
        ? config.tasks[taskIndex + 1]
        : null
    : null;

  const advanceTask = useCallback(() => {
    if (!config) return;

    playFinishSound();

    const idx = taskIndexRef.current;
    const isLast = idx >= config.tasks.length - 1;

    if (isLast) {
      if (config.loop) {
        setTaskIndex(0);
        setRemainingSeconds(config.tasks[0].durationSeconds);
      } else {
        setFinished(true);
        setIsRunning(false);
      }
    } else {
      const next = idx + 1;
      setTaskIndex(next);
      setRemainingSeconds(config.tasks[next].durationSeconds);
    }
  }, [config]);

  useEffect(() => {
    if (!isRunning || finished || !config) return;

    const id = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [isRunning, finished, config]);

  useEffect(() => {
    if (remainingSeconds === 0 && isRunning && !finished && config) {
      advanceTask();
    }
  }, [remainingSeconds, isRunning, finished, config, advanceTask]);

  useEffect(() => {
    prevRemainingRef.current = null;
  }, [taskIndex]);

  useEffect(() => {
    if (!isRunning || finished) return;

    const prev = prevRemainingRef.current;
    prevRemainingRef.current = remainingSeconds;

    if (prev === null) return;
    if (remainingSeconds >= 1 && remainingSeconds <= 3 && remainingSeconds < prev) {
      playCorrectSound();
    }
  }, [remainingSeconds, isRunning, finished]);

  const canGoBack = !finished && (taskIndex > 0 || (config?.loop ?? false));

  const skipToNext = useCallback(() => {
    if (!config || finished) return;
    advanceTask();
  }, [config, finished, advanceTask]);

  const goToPrevious = useCallback(() => {
    if (!config || finished) return;

    const idx = taskIndexRef.current;
    if (idx === 0 && !config.loop) return;

    const prev = idx === 0 ? config.tasks.length - 1 : idx - 1;
    setTaskIndex(prev);
    setRemainingSeconds(config.tasks[prev].durationSeconds);
  }, [config, finished]);

  const restartCurrentTask = useCallback(() => {
    if (!config || finished || !currentTask) return;
    setRemainingSeconds(currentTask.durationSeconds);
  }, [config, finished, currentTask]);

  const toggleLoop = () => {
    if (!config) return;
    const updated = { ...config, loop: !config.loop };
    setConfig(updated);
    saveSession(updated);
    saveSetupDraft(updated);
    if (updated.loop && finished) {
      setFinished(false);
      setTaskIndex(0);
      setRemainingSeconds(updated.tasks[0].durationSeconds);
      setIsRunning(true);
    }
  };

  const canSkip = !finished;
  const showPrev = Boolean(
    prevTask && canGoBack && (taskIndex > 0 || (config?.loop && (config?.tasks.length ?? 0) > 1)),
  );

  if (!config || !currentTask) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-muted">読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col px-4 py-8">
      <PageHeader backHref="/setup" backLabel="← 設定" />

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center">
        <div className="flex w-full -translate-y-35 flex-col items-center gap-10">
        {finished ? (
          <div className="flex flex-col items-center gap-6 text-center">
            <p className="text-3xl font-bold tracking-tight">お疲れさまでした！</p>
            <p className="text-muted">すべてのタスクが完了しました</p>
            <div className="flex flex-col items-center gap-3">
              <Link
                href="/setup"
                className="rounded bg-accent px-8 py-3 text-sm font-bold text-white transition-colors hover:bg-accent-hover"
              >
                もう一度設定する
              </Link>
              <Link
                href="/"
                className="text-sm text-muted transition-colors hover:text-white"
              >
                タイトルへ戻る
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="w-full">
              <div className="grid grid-cols-[1fr_auto_1fr] items-baseline gap-x-3">
                <div className="flex items-baseline justify-end self-center">
                  {showPrev && prevTask && (
                    <button
                      type="button"
                      onClick={goToPrevious}
                      aria-label={`前のタスク「${prevTask.title}」へ戻る`}
                      className="group flex items-baseline gap-1.5 text-muted transition-colors hover:text-white"
                    >
                      <span className="text-sm font-medium group-hover:text-accent">
                        {prevTask.title}
                      </span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-3 w-3 shrink-0 translate-y-[-1px] opacity-60 group-hover:text-accent group-hover:opacity-100"
                      >
                        <path d="M19 12H5M11 6l-6 6 6 6" />
                      </svg>
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={restartCurrentTask}
                  aria-label="現在のタスクを最初からやり直す"
                  className="text-center text-3xl font-bold tracking-tight text-white transition-opacity hover:opacity-80"
                >
                  {currentTask.title}
                </button>
                <div className="flex items-baseline self-center">
                  {nextTask ? (
                    <button
                      type="button"
                      onClick={skipToNext}
                      aria-label={`次のタスク「${nextTask.title}」へスキップ`}
                      className="group flex items-baseline gap-1.5 text-muted transition-colors hover:text-white"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-3 w-3 shrink-0 translate-y-[-1px] opacity-60 group-hover:text-accent group-hover:opacity-100"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                      <span className="text-sm font-medium group-hover:text-accent">
                        {nextTask.title}
                      </span>
                    </button>
                  ) : (
                    canSkip && (
                      <button
                        type="button"
                        onClick={skipToNext}
                        aria-label="完了する"
                        className="group flex items-baseline gap-1.5 text-muted transition-colors hover:text-white"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="h-3 w-3 shrink-0 translate-y-[-1px] opacity-60 group-hover:text-accent group-hover:opacity-100"
                        >
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                        <span className="text-sm font-medium group-hover:text-accent">
                          完了する
                        </span>
                      </button>
                    )
                  )}
                </div>
              </div>
              <p className="mt-3 text-center text-xs tracking-wide text-muted-dim">
                {taskIndex + 1} / {config.tasks.length}
              </p>
            </div>

            <CircularTimer
              progress={progress}
              remainingSeconds={remainingSeconds}
              isRunning={isRunning}
              onToggle={() => setIsRunning((v) => !v)}
            />

            <label className="flex w-full cursor-pointer items-center justify-between rounded-md border border-border-subtle bg-surface px-4 py-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">ループ</span>
                <span className="text-xs text-muted">全タスク終了後、最初から繰り返す</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={config.loop}
                onClick={toggleLoop}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${config.loop ? "bg-accent" : "bg-border-subtle"}`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${config.loop ? "translate-x-5" : ""}`}
                />
              </button>
            </label>
          </>
        )}
        </div>
      </main>
    </div>
  );
}
