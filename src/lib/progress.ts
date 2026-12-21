"use client";

// Each visitor's read / unread marks, kept in their own browser (localStorage).
// No account or backend: clearing site data resets it.

import { useCallback, useSyncExternalStore } from "react";

const KEY = "ai-native-course:read";
const EVENT = "ai-native-course:read-changed";
const EMPTY: string[] = [];

let cache: { raw: string | null; value: string[] } = { raw: null, value: EMPTY };

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.value;
  let value = EMPTY;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) value = parsed.filter((s): s is string => typeof s === "string");
  } catch {
    /* corrupted value: treat as empty */
  }
  cache = { raw, value };
  return value;
}

function write(slugs: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(slugs));
  } catch {
    /* storage full or blocked: ignore */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) onChange();
  };
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onStorage); // other tabs
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** The slugs this visitor has marked as read, plus a toggle. */
export function useReadProgress() {
  const readSlugs = useSyncExternalStore(subscribe, read, () => EMPTY);

  const setRead = useCallback((slug: string, value: boolean) => {
    const current = read();
    const next = value ? Array.from(new Set([...current, slug])) : current.filter((s) => s !== slug);
    write(next);
  }, []);

  return { readSlugs, isRead: (slug: string) => readSlugs.includes(slug), setRead };
}
