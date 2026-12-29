'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search, ArrowUpRight, X, Clock } from 'lucide-react';
import type { CompanySummary, DatasetMeta } from '@/lib/types';

type SortKey = 'total' | 'recent' | 'name';

const INITIAL_VISIBLE = 48;

export function CompanyDirectory({
  meta,
  companies,
}: {
  meta: DatasetMeta;
  companies: CompanySummary[];
}) {
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('total');
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? companies.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.topTopics.some((t) => t.topic.toLowerCase().includes(q))
        )
      : companies;

    const sorted = [...list];
    if (sortBy === 'recent') {
      sorted.sort((a, b) => b.recent - a.recent || b.total - a.total);
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
    }
    return sorted;
  }, [companies, query, sortBy]);

  const isFiltering = query.trim().length > 0;
  const visible = isFiltering || showAll ? filtered : filtered.slice(0, INITIAL_VISIBLE);
  const hasMore = !isFiltering && !showAll && filtered.length > INITIAL_VISIBLE;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero */}
      <section className="max-w-3xl">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {meta.companyCount} companies · {meta.uniqueQuestionCount.toLocaleString()} unique LeetCode problems
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
          Company-wise DSA Questions
        </h1>
        <p className="mt-3 text-base text-zinc-600 sm:text-lg dark:text-zinc-400">
          Pick a company to view its LeetCode questions ranked by frequency, with level, topics, and direct solve links.
        </p>
      </section>

      {/* Stats Strip */}
      <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Companies" value={meta.companyCount.toLocaleString()} />
        <StatCard label="Total Entries" value={meta.totalQuestionRows.toLocaleString()} />
        <StatCard label="Unique Questions" value={meta.uniqueQuestionCount.toLocaleString()} />
        <StatCard label="Data Updated" value={meta.generatedAt} mono />
      </section>

      {/* Search + Sort Controls */}
      <section className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${meta.companyCount} companies: Google, Amazon, Flipkart…`}
            className="h-11 w-full rounded-xl border border-zinc-200 bg-white pl-10 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200/70 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-600 dark:focus:ring-zinc-800"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">Sort:</span>
          {(
            [
              ['total', 'Most questions'],
              ['recent', 'Most recent'],
              ['name', 'A–Z'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSortBy(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                sortBy === key
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Result Count */}
      <div className="mt-4 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span className="tabular-nums">
          Showing {visible.length} of {filtered.length} companies
          {isFiltering ? ` matching “${query.trim()}”` : ''}
        </span>
      </div>

      {/* Company Grid */}
      {visible.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            No companies matched “{query}”
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-3 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Clear search
          </button>
        </div>
      ) : (
        <section className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((company) => {
            const easyPct = (company.easy / company.total) * 100;
            const medPct = (company.medium / company.total) * 100;
            const hardPct = (company.hard / company.total) * 100;

            return (
              <Link
                key={company.slug}
                href={`/companies/${company.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 transition-all hover:border-zinc-400 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-zinc-600"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="truncate text-[15px] font-semibold text-zinc-900 group-hover:text-zinc-950 dark:text-zinc-100 dark:group-hover:text-white">
                      {company.name}
                    </h2>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" />
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-mono font-medium text-zinc-900 tabular-nums dark:text-zinc-200">
                      {company.total} {company.total === 1 ? 'question' : 'questions'}
                    </span>
                    {company.recent > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 tabular-nums dark:bg-emerald-950/60 dark:text-emerald-400">
                        <Clock className="h-3 w-3" />
                        {company.recent} recent
                      </span>
                    )}
                  </div>

                  {/* Thin difficulty distribution bar */}
                  <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    {easyPct > 0 && (
                      <div
                        className="bg-emerald-500"
                        style={{ width: `${easyPct}%` }}
                        title={`Easy: ${company.easy}`}
                      />
                    )}
                    {medPct > 0 && (
                      <div
                        className="bg-amber-500"
                        style={{ width: `${medPct}%` }}
                        title={`Medium: ${company.medium}`}
                      />
                    )}
                    {hardPct > 0 && (
                      <div
                        className="bg-rose-500"
                        style={{ width: `${hardPct}%` }}
                        title={`Hard: ${company.hard}`}
                      />
                    )}
                  </div>

                  <div className="mt-1.5 flex items-center gap-3 font-mono text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">
                    <span className="text-emerald-700 dark:text-emerald-400">E {company.easy}</span>
                    <span className="text-amber-700 dark:text-amber-400">M {company.medium}</span>
                    <span className="text-rose-700 dark:text-rose-400">H {company.hard}</span>
                  </div>
                </div>

                {company.topTopics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {company.topTopics.slice(0, 3).map((t) => (
                      <span
                        key={t.topic}
                        className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        {t.topic}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            );
          })}
        </section>
      )}

      {/* Load All Button */}
      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Show all {filtered.length} companies
          </button>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {label}
      </div>
      <div
        className={`mt-1 text-xl font-bold text-zinc-900 tabular-nums dark:text-zinc-100 ${
          mono ? 'font-mono text-base sm:text-lg' : ''
        }`}
      >
        {value}
      </div>
    </div>
  );
}
