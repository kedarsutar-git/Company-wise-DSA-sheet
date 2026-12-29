'use client';

import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'cwdsa_solved_v1';
const EVENT_NAME = 'cwdsa-solved-change';
const EMPTY_SET = new Set<string>();

let cachedRaw: string | null = null;
let cachedSet: Set<string> = EMPTY_SET;

function getSolvedSnapshot(): Set<string> {
  if (typeof window === 'undefined') return EMPTY_SET;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSet;
    cachedRaw = raw;
    if (!raw) {
      cachedSet = EMPTY_SET;
      return cachedSet;
    }
    const parsed = JSON.parse(raw);
    cachedSet = Array.isArray(parsed)
      ? new Set(parsed.filter((x): x is string => typeof x === 'string'))
      : EMPTY_SET;
    return cachedSet;
  } catch {
    return EMPTY_SET;
  }
}

function getServerSnapshot(): Set<string> {
  return EMPTY_SET;
}

function subscribeSolved(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => {
    cachedRaw = null;
    onChange();
  };
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener('storage', handler);
  };
}

function subscribeHydrated(): () => void {
  return () => {};
}

export function useSolvedQuestions() {
  const solved = useSyncExternalStore(subscribeSolved, getSolvedSnapshot, getServerSnapshot);
  const ready = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );

  const toggleSolved = useCallback((link: string) => {
    const next = new Set(getSolvedSnapshot());
    if (next.has(link)) next.delete(link);
    else next.add(link);
    try {
      const serialized = JSON.stringify(Array.from(next));
      cachedRaw = serialized;
      cachedSet = next;
      window.localStorage.setItem(STORAGE_KEY, serialized);
      window.dispatchEvent(new Event(EVENT_NAME));
    } catch {
      // ignore storage errors
    }
  }, []);

  return { solved, ready, toggleSolved };
}
