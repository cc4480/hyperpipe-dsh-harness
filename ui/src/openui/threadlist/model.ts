/**
 * Pure search / sort / grouping model for the customized thread list.
 *
 * No React and no DOM: everything here is a plain function over the
 * `Thread` records from the chat store, so it can run on the server, in
 * tests, or inside the client component (index.tsx re-exports it all).
 */

import type { Thread } from "@openuidev/react-headless";

/** Ordering applied to the (filtered) thread list. */
export type ThreadSort = "recent" | "oldest" | "title";

/** How threads are arranged: by recency bucket, or one flat group. */
export type ThreadGrouping = "recency" | "none";

/** Recency buckets derived from a thread's `createdAt`. */
export type ThreadTimeGroupKey =
  | "today"
  | "yesterday"
  | "previous-7-days"
  | "previous-30-days"
  | "older";

/** Group key used by the model (`"all"` is the flat, ungrouped list). */
export type ThreadGroupKey = ThreadTimeGroupKey | "all";

export interface ThreadGroup {
  key: ThreadGroupKey;
  label: string;
  threads: Thread[];
}

export interface ThreadListModelOptions {
  threads: readonly Thread[];
  /** Raw search text. Whitespace-separated terms must all match the title. */
  query?: string;
  sort?: ThreadSort;
  grouping?: ThreadGrouping;
  /** Reference time for the recency buckets. Defaults to `Date.now()`. */
  now?: Date | number | string;
}

export interface ThreadListModel {
  /** Raw query, exactly as passed in. */
  query: string;
  /** Lower-cased, non-empty search terms. */
  terms: string[];
  filteredThreads: Thread[];
  groups: ThreadGroup[];
  totalCount: number;
  matchCount: number;
  /** True when the query contains at least one search term. */
  isFiltering: boolean;
}

/** Display label for every group key. */
export const THREAD_GROUP_LABELS: Record<ThreadGroupKey, string> = {
  all: "All chats",
  today: "Today",
  yesterday: "Yesterday",
  "previous-7-days": "Previous 7 days",
  "previous-30-days": "Previous 30 days",
  older: "Older",
};

/** Rendering order of the recency buckets. */
export const THREAD_TIME_GROUP_ORDER: readonly ThreadTimeGroupKey[] = [
  "today",
  "yesterday",
  "previous-7-days",
  "previous-30-days",
  "older",
];

const DAY_MS = 86_400_000;

function toTimestamp(value: string | number | Date): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  return new Date(value).getTime();
}

function startOfDay(timestamp: number): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

/** Lower-cased, non-empty search terms. */
export function searchTerms(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

/** True when every search term appears in the thread title. */
export function threadMatchesQuery(thread: Thread, query: string): boolean {
  const terms = searchTerms(query);
  if (terms.length === 0) return true;
  const title = thread.title.toLowerCase();
  return terms.every((term) => title.includes(term));
}

/** Case-insensitive, multi-term filter over thread titles. */
export function filterThreads(threads: readonly Thread[], query: string): Thread[] {
  const terms = searchTerms(query);
  if (terms.length === 0) return [...threads];
  return threads.filter((thread) => {
    const title = thread.title.toLowerCase();
    return terms.every((term) => title.includes(term));
  });
}

/**
 * Which recency bucket a thread falls into. Uses calendar-day boundaries, not
 * rolling 24h windows, so "Yesterday" means yesterday's date. Invalid or
 * missing timestamps land in "older"; future timestamps count as "today".
 *
 * `createdAt` strings must be Date-parsable (e.g. ISO 8601); epoch values
 * should be passed as numbers, since a numeric string is not read as millis.
 */
export function groupKeyForDate(
  createdAt: Thread["createdAt"],
  now: Date | number | string = Date.now(),
): ThreadTimeGroupKey {
  const time = toTimestamp(createdAt);
  const reference = toTimestamp(now);
  if (!Number.isFinite(time) || !Number.isFinite(reference)) return "older";

  const daysAgo = Math.round((startOfDay(reference) - startOfDay(time)) / DAY_MS);
  if (daysAgo <= 0) return "today";
  if (daysAgo === 1) return "yesterday";
  if (daysAgo <= 7) return "previous-7-days";
  if (daysAgo <= 30) return "previous-30-days";
  return "older";
}

function compareByTitle(a: Thread, b: Thread): number {
  const aTitle = a.title.toLowerCase();
  const bTitle = b.title.toLowerCase();
  if (aTitle !== bTitle) return aTitle < bTitle ? -1 : 1;
  if (a.id === b.id) return 0;
  return a.id < b.id ? -1 : 1;
}

function compareThreads(a: Thread, b: Thread, sort: ThreadSort): number {
  if (sort === "title") return compareByTitle(a, b);

  const aTime = toTimestamp(a.createdAt);
  const bTime = toTimestamp(b.createdAt);
  const aValid = Number.isFinite(aTime);
  const bValid = Number.isFinite(bTime);

  if (aValid && bValid && aTime !== bTime) {
    return sort === "oldest" ? aTime - bTime : bTime - aTime;
  }
  // Threads without a usable date sort last, alphabetically among themselves.
  if (aValid !== bValid) return aValid ? -1 : 1;
  return compareByTitle(a, b);
}

/** Copy of the threads sorted by the requested order (deterministic ties). */
export function sortThreads(threads: readonly Thread[], sort: ThreadSort = "recent"): Thread[] {
  return [...threads].sort((a, b) => compareThreads(a, b, sort));
}

/**
 * Bucket threads into recency groups, preserving their order inside each
 * bucket. Empty buckets are omitted and the bucket order is fixed (newest
 * first).
 */
export function groupThreadsByRecency(
  threads: readonly Thread[],
  now: Date | number | string = Date.now(),
): ThreadGroup[] {
  const buckets = new Map<ThreadTimeGroupKey, Thread[]>();
  for (const thread of threads) {
    const key = groupKeyForDate(thread.createdAt, now);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(thread);
    else buckets.set(key, [thread]);
  }

  return THREAD_TIME_GROUP_ORDER.flatMap((key) => {
    const grouped = buckets.get(key);
    if (!grouped || grouped.length === 0) return [];
    const group: ThreadGroup = { key, label: THREAD_GROUP_LABELS[key], threads: grouped };
    return [group];
  });
}

/** Filter, sort and group a thread collection in one pure call. */
export function buildThreadListModel({
  threads,
  query = "",
  sort = "recent",
  grouping = "recency",
  now,
}: ThreadListModelOptions): ThreadListModel {
  const terms = searchTerms(query);
  const filteredThreads = sortThreads(filterThreads(threads, query), sort);
  const groups: ThreadGroup[] =
    grouping === "none"
      ? filteredThreads.length > 0
        ? [{ key: "all", label: THREAD_GROUP_LABELS.all, threads: filteredThreads }]
        : []
      : groupThreadsByRecency(filteredThreads, now);

  return {
    query,
    terms,
    filteredThreads,
    groups,
    totalCount: threads.length,
    matchCount: filteredThreads.length,
    isFiltering: terms.length > 0,
  };
}

