"use client";

type CircularTimerProps = {
  progress: number;
  remainingSeconds: number;
  isRunning: boolean;
  onToggle: () => void;
};

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function CircularTimer({
  progress,
  remainingSeconds,
  isRunning,
  onToggle,
}: CircularTimerProps) {
  const size = 280;
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center gap-10">
      <div className="relative" style={{ width: size, height: size }}>
        <div className="absolute inset-4 rounded-full bg-surface-elevated/60 shadow-[inset_0_0_40px_rgba(0,0,0,0.6)]" />

        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-border-subtle"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="text-accent drop-shadow-[0_0_8px_rgba(229,9,20,0.6)] transition-[stroke-dashoffset] duration-300 ease-linear"
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-5xl font-light tabular-nums tracking-wider text-white">
            {formatTime(remainingSeconds)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-label={isRunning ? "一時停止" : "再生"}
        className="group flex h-[72px] w-[72px] items-center justify-center rounded-full border border-white/20 bg-white/95 text-black shadow-[0_8px_32px_rgba(0,0,0,0.5)] transition-all hover:scale-105 hover:bg-white active:scale-95"
      >
        {isRunning ? (
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
        )}
      </button>
    </div>
  );
}
