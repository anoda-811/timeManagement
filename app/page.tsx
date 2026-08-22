import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col items-center justify-center px-6 py-12">
      <main className="flex w-full max-w-sm flex-col items-center gap-14 text-center">
        <div className="flex flex-col items-center gap-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-md bg-accent text-2xl font-black tracking-tighter shadow-[0_0_40px_rgba(229,9,20,0.45)]">
            TM
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-[0.25em] text-accent uppercase">
              Time Manager
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-white">
              タイムマネジメント
            </h1>
            <p className="text-sm leading-relaxed text-muted">
              タスクを設定して、集中して取り組もう
            </p>
          </div>
        </div>

        <Link
          href="/setup"
          className="flex h-12 w-full items-center justify-center rounded bg-accent text-base font-bold text-white shadow-[0_4px_24px_rgba(229,9,20,0.35)] transition-all hover:bg-accent-hover active:scale-[0.98]"
        >
          スタート
        </Link>
      </main>
    </div>
  );
}
