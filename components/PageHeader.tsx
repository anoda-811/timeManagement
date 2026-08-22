import Link from "next/link";
import type { ReactNode } from "react";

type PageHeaderProps = {
  backHref: string;
  backLabel: string;
  title?: string;
  right?: ReactNode;
};

export default function PageHeader({ backHref, backLabel, title, right }: PageHeaderProps) {
  return (
    <header className="mx-auto mb-8 grid h-10 w-full max-w-lg grid-cols-[1fr_auto_1fr] items-center">
      <Link
        href={backHref}
        className="flex h-10 items-center text-sm text-muted transition-colors hover:text-white"
      >
        {backLabel}
      </Link>
      {title ? (
        <h1 className="text-base font-bold tracking-wide">{title}</h1>
      ) : (
        <div />
      )}
      <div className="flex h-10 items-center justify-end">
        {right ?? <div className="h-10 w-10" />}
      </div>
    </header>
  );
}
