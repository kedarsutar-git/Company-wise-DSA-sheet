'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Search,
  X,
  RotateCcw,
} from 'lucide-react';
import type { CompanyData, Difficulty } from '@/lib/types';
import { useSolvedQuestions } from '@/lib/progress';

type LevelFilter = 'All' | Difficulty;
type RecencyFilter = 'all' | '30d' | '3m' | '6m';
type StatusFilter = 'all' | 'unsolved' | 'solved';
type SortKey = 'rank' | 'frequency' | 'level' | 'title';

const LEVEL_WEIGHT: Record<Difficulty, number> = { Easy: 1, Medium: 2, Hard: 3 };
const PAGE_SIZE = 100;

export function CompanyQuestionsTable({ company }: { company: CompanyData }) {
  const { solved, ready, toggleSolved } = useSolvedQuestions();
  const [level, setLevel] = useState<LevelFilter>('All');
  const [recency, setRecency] = useState<RecencyFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('frequency');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showAllTopics, setShowAllTopics] = useState(false);

  const solvedInCompany = useMemo(() => {
    if (!ready) return 0;
    let count = 0;
    for (const q of company.questions) {
      if (solved.has(q.link)) count++;
    }
    return count;
  }, [company.questions, solved, ready]);

  const filtered = useMemo(() => {
    const qText = search.trim().toLowerCase();
    const list = company.questions.filter((item) => {
      if (level !== 'All' && item.level !== level) return false;
      if (recency === '30d' && !item.thirtyDays) return false;
      if (recency === '3m' && !item.recent) return false;
      if (recency === '6m' && !item.sixMonths) return false;
      if (status === 'solved' && !solved.has(item.link)) return false;
      if (status === 'unsolved' && solved.has(item.link)) return false;
      if (activeTopic && !item.topics.includes(activeTopic)) return false;
      if (qText) {
        const hitTitle = item.title.toLowerCase().includes(qText);
        const hitRank = String(item.rank) === qText || `#${item.rank}` === qText;
        const hitTopic = item.topics.some((t) => t.toLowerCase().includes(qText));
        if (!hitTitle && !hitRank && !hitTopic) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'frequency') {
      sorted.sort((a, b) => b.frequency - a.frequency || a.rank - b.rank);
    } else if (sortBy === 'level') {
      sorted.sort((a, b) => LEVEL_WEIGHT[a.level] - LEVEL_WEIGHT[b.level] || b.frequency - a.frequency);
    } else if (sortBy === 'title') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      sorted.sort((a, b) => a.rank - b.rank);
    }
    return sorted;
  }, [company.questions, level, recency, status, activeTopic, search, sortBy, solved]);

  const visibleRows = filtered.slice(0, visibleCount);
  const hasFilters =
    level !== 'All' ||
    recency !== 'all' ||
    status !== 'all' ||
    activeTopic !== null ||
    search.trim() !== '';

  const resetFilters = () => {
    setLevel('All');
    setRecency('all');
    setStatus('all');
    setActiveTopic(null);
    setSearch('');
    setVisibleCount(PAGE_SIZE);
  };

  const firstQ = company.questions[0];
  const easyPct = (company.easy / company.total) * 100;
  const medPct = (company.medium / company.total) * 100;
  const hardPct = (company.hard / company.total) * 100;
  const solvedPct = company.total > 0 ? (solvedInCompany / company.total) * 100 : 0;

  const shownTopics = showAllTopics ? company.topics : company.topics.slice(0, 12);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        <ArrowLeft className="h-4 w-4" />
        All companies
      </Link>

      {/* Header */}
      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            {company.name}
          </h1>
          <p className="mt-1.5 font-mono text-xs text-zinc-500 tabular-nums sm:text-sm dark:text-zinc-400">
            {company.total} questions · {company.recent} in last 3 months
            {company.thirtyDays > 0 ? ` · ${company.thirtyDays} in last 30 days` : ''}
          </p>
        </div>

        {firstQ && (
          <a
            href={firstQ.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
          >
            <span className="truncate max-w-[220px]">Start #1: {firstQ.title}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" />
          </a>
        )}
      </div>

      {/* Difficulty Mix + Solved Progress */}
      <section className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 md:col-span-2 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
            <span className="text-zinc-500 dark:text-zinc-400">Difficulty breakdown (click to filter)</span>
            <div className="flex items-center gap-3 font-mono tabular-nums">
              <button
                type="button"
                onClick={() => setLevel(level === 'Easy' ? 'All' : 'Easy')}
                className="text-emerald-700 hover:underline dark:text-emerald-400"
              >
                Easy {company.easy}
              </button>
              <button
                type="button"
                onClick={() => setLevel(level === 'Medium' ? 'All' : 'Medium')}
                className="text-amber-700 hover:underline dark:text-amber-400"
              >
                Medium {company.medium}
              </button>
              <button
                type="button"
                onClick={() => setLevel(level === 'Hard' ? 'All' : 'Hard')}
                className="text-rose-700 hover:underline dark:text-rose-400"
              >
                Hard {company.hard}
              </button>
            </div>
          </div>
          <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            {easyPct > 0 && (
              <div className="bg-emerald-500 transition-all" style={{ width: `${easyPct}%` }} />
            )}
            {medPct > 0 && (
              <div className="bg-amber-500 transition-all" style={{ width: `${medPct}%` }} />
            )}
            {hardPct > 0 && (
              <div className="bg-rose-500 transition-all" style={{ width: `${hardPct}%` }} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-zinc-500 dark:text-zinc-400">Your progress</span>
            <span className="font-mono text-zinc-900 tabular-nums dark:text-zinc-100">
              {ready ? `${solvedInCompany} / ${company.total}` : `— / ${company.total}`}
            </span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${solvedPct}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
            Saved automatically in this browser
          </p>
        </div>
      </section>

      {/* Topic Pills */}
      {company.topics.length > 0 && (
        <section className="mt-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {shownTopics.map((t) => {
              const active = activeTopic === t.topic;
              return (
                <button
                  key={t.topic}
                  type="button"
                  onClick={() => {
                    setActiveTopic(active ? null : t.topic);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-600'
                  }`}
                >
                  <span>{t.topic}</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      active ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
            {company.topics.length > 12 && (
              <button
                type="button"
                onClick={() => setShowAllTopics(!showAllTopics)}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                {showAllTopics ? 'Show less' : `+${company.topics.length - 12} more`}
              </button>
            )}
          </div>
        </section>
      )}

      {/* Filter Toolbar */}
      <section className="mt-6 flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-3 sm:p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Search input */}
          <div className="relative flex-1 md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search question, #, or topic…"
              className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-8 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-400 focus:bg-white dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear question search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Sort & Status */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={recency}
              onChange={(e) => {
                setRecency(e.target.value as RecencyFilter);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by timeframe"
              className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="all">All time</option>
              <option value="30d">Last 30 days ({company.thirtyDays})</option>
              <option value="3m">Last 3 months ({company.recent})</option>
              <option value="6m">Last 6 months</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as StatusFilter)}
              aria-label="Filter by solved status"
              className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="all">All status</option>
              <option value="unsolved">Unsolved</option>
              <option value="solved">Solved</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort questions"
              className="h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 outline-none focus:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="frequency">Sort: Frequency ↓</option>
              <option value="rank">Sort: Rank #</option>
              <option value="level">Sort: Level</option>
              <option value="title">Sort: Title A–Z</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Level pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Easy', 'Medium', 'Hard'] as const).map((lvl) => {
              const active = level === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setLevel(lvl);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              {filtered.length} {filtered.length === 1 ? 'question' : 'questions'}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Questions Table */}
      <section className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                <th className="w-10 py-3 pl-4 pr-2 text-center" aria-label="Solved">
                  ✓
                </th>
                <th className="w-14 px-2 py-3">#</th>
                <th className="px-3 py-3">Question</th>
                <th className="w-24 px-3 py-3">Level</th>
                <th className="w-32 px-3 py-3">Frequency</th>
                <th className="px-3 py-3">Topics</th>
                <th className="w-20 py-3 pl-2 pr-4 text-right">Solve</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-14 text-center">
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      No questions match the current filters.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-3 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      Reset filters
                    </button>
                  </td>
                </tr>
              ) : (
                visibleRows.map((q) => {
                  const isSolved = ready && solved.has(q.link);
                  return (
                    <tr
                      key={q.link}
                      className={`transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/40 ${
                        isSolved ? 'bg-emerald-50/30 dark:bg-emerald-950/15' : ''
                      }`}
                    >
                      <td className="py-3 pl-4 pr-2 text-center">
                        <button
                          type="button"
                          onClick={() => toggleSolved(q.link)}
                          aria-label={isSolved ? `Mark ${q.title} unsolved` : `Mark ${q.title} solved`}
                          className={`mx-auto flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                            isSolved
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-zinc-300 bg-white text-transparent hover:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:hover:border-zinc-500'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                        </button>
                      </td>

                      <td className="px-2 py-3 font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                        {q.rank}
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={q.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`font-medium transition-colors hover:text-zinc-950 hover:underline dark:hover:text-white ${
                              isSolved
                                ? 'text-zinc-500 line-through decoration-zinc-400 dark:text-zinc-400'
                                : 'text-zinc-900 dark:text-zinc-100'
                            }`}
                          >
                            {q.title}
                          </a>
                          {q.thirtyDays ? (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                              30d
                            </span>
                          ) : q.recent ? (
                            <span className="rounded bg-sky-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-sky-800 dark:bg-sky-950/80 dark:text-sky-300">
                              3m
                            </span>
                          ) : null}
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        <LevelBadge level={q.level} />
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-9 font-mono text-xs font-medium text-zinc-800 tabular-nums dark:text-zinc-200">
                            {Math.round(q.frequency)}
                          </span>
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                            <div
                              className="h-full rounded-full bg-zinc-900 dark:bg-zinc-200"
                              style={{ width: `${Math.min(100, Math.max(2, q.frequency))}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          {q.topics.slice(0, 4).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => {
                                setActiveTopic(activeTopic === t ? null : t);
                                setVisibleCount(PAGE_SIZE);
                              }}
                              className={`rounded-md px-1.5 py-0.5 text-[11px] transition-colors ${
                                activeTopic === t
                                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                          {q.topics.length > 4 && (
                            <span
                              className="px-1 py-0.5 text-[11px] text-zinc-400"
                              title={q.topics.slice(4).join(', ')}
                            >
                              +{q.topics.length - 4}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 pl-2 pr-4 text-right">
                        <a
                          href={q.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-white"
                        >
                          Open
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Load More / Show All */}
      {filtered.length > visibleCount && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Load {Math.min(PAGE_SIZE, filtered.length - visibleCount)} more
          </button>
          <button
            type="button"
            onClick={() => setVisibleCount(filtered.length)}
            className="rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Show all {filtered.length}
          </button>
        </div>
      )}
    </div>
  );
}

function LevelBadge({ level }: { level: Difficulty }) {
  const styles =
    level === 'Easy'
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:ring-emerald-900/60'
      : level === 'Hard'
        ? 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:ring-rose-900/60'
        : 'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:ring-amber-900/60';

  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${styles}`}>
      {level}
    </span>
  );
}
