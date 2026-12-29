'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { Code2, Moon, Sun, CheckCircle2 } from 'lucide-react';
import { useSolvedQuestions } from '@/lib/progress';

const THEME_EVENT = 'cwdsa-theme-change';

function subscribeTheme(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
}

function getIsDark(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

function subscribeHydrated(): () => void {
  return () => {};
}

export function Navbar({ totalCompanies }: { totalCompanies: number }) {
  const dark = useSyncExternalStore(subscribeTheme, getIsDark, () => false);
  const mounted = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );
  const { solved, ready } = useSolvedQuestions();

  const toggleTheme = () => {
    const next = !getIsDark();
    document.documentElement.classList.toggle('dark', next);
    try {
      window.localStorage.setItem('cwdsa_theme', next ? 'dark' : 'light');
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold tracking-tight text-zinc-900 transition-opacity hover:opacity-80 dark:text-zinc-100"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
            <Code2 className="h-4 w-4" />
          </span>
          <span className="text-sm sm:text-[15px]">Company-wise DSA</span>
          <span className="hidden rounded-full border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-600 sm:inline-block dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            {totalCompanies}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {ready && solved.size > 0 && (
            <span
              className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 sm:inline-flex dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-400"
              title="Unique questions marked solved in this browser"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span className="tabular-nums">{solved.size} solved</span>
            </span>
          )}

          <Link
            href="/"
            className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
          >
            Companies
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
          >
            {mounted ? (
              dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />
            ) : (
              <span className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
