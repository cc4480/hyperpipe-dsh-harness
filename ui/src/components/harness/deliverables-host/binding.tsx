"use client";

/**
 * Host binding for the cloned alpha.4 ui-deliverables package
 * (Agent AR, Phase 4) — the Artifacts conversation tab.
 *
 * The clone under ../deliverables is bit-identical to
 * packages/client/ui-deliverables. Its turn-tail placement inside the
 * conversation has no host surface in this app (the chat transcript is
 * OpenUI-rendered), so the host mounts the package's own `Deliverables`
 * component per turn inside this tab, and the package's `ReviewTab`
 * when a turn's changes are opened for review — the same components,
 * the same stores, the same host routes (served by the app-side proxy
 * routes under /api/changes.* and /api/present.*).
 *
 * Turn data is computed by driving the package's own
 * `deliverablesDefinition` reducer over the session's durable event
 * log (GET /api/harness/session-deliverables), exactly as the real
 * client's conversation framework does. One adaptation: the durable
 * record carries no `surfaceOp` marker (the session projection layer
 * synthesizes it), so record `tool/result` events are stamped
 * `surfaceOp: 'append'` before they reach the definition — in the log
 * they are the appends; replacement copies are separate events.
 *
 * Named host simplifications: the file-actions slot's registered
 * package (ui-open-in-app) is not part of this clone, so the slot is
 * rendered as host Open/Reveal buttons with the same callbacks; the
 * presented cards' context menu has no menu surface in this tab
 * (inert trigger props); `showCodeDiff` is fixed on (the app has no
 * developer-tools config toggle); `openFile` reports the path in a
 * notice (the app has no sidebar file-preview tab to open it in —
 * the cards' own Open action performs the real native open through
 * the present.open route).
 */
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FC,
  type ReactNode,
} from "react";
import type { SessionId } from "@deepseek-ai/dsh-session/types";
import { useStudioSessionId } from "../useStudioSession";
import { selectorHookFor, useSessions } from "../session-panel-host/binding";
import { Deliverables } from "../deliverables/src/client/Deliverables.tsx";
import { ReviewTab } from "../deliverables/src/client/ReviewTab.tsx";
import { ChangesSummaryStore } from "../deliverables/src/client/changes-summary.ts";
import { ChangesDiffStore } from "../deliverables/src/client/changes-diff.ts";
import { PresentedOpenController } from "../deliverables/src/client/present-open.ts";
import { createReviewStore } from "../deliverables/src/client/review-store.ts";
import {
  deliverablesDefinition,
  producedForClosing,
  type DeliverablesTurnData,
} from "../deliverables/src/client/turn-deliverables.ts";
import { selectDeliverables } from "../deliverables/src/client/Deliverables.tsx";
import {
  changesReviewAddress,
  type ChangesReviewCoordinates,
} from "../deliverables/src/changes.ts";
import { en } from "../deliverables/src/client/locales.ts";

/* ------------------------------------------------------------------ */
/* Translate (the clone's own English dictionary)                      */
/* ------------------------------------------------------------------ */

const EN = en as unknown as Record<string, string>;

function deliverablesT(key: string, params?: Record<string, unknown>): string {
  let text = EN[key] ?? key;
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

/* ------------------------------------------------------------------ */
/* The package's own stores, instantiated once for this host           */
/* ------------------------------------------------------------------ */

const summaryStore = new ChangesSummaryStore();
const diffStore = new ChangesDiffStore();
const opener = new PresentedOpenController();
const reviewStoreInstance = createReviewStore().create();

const useChangesSummary = selectorHookFor(summaryStore.state);
const useChangesDiff = selectorHookFor(diffStore.state);
const usePresentedOpen = selectorHookFor(opener.state);
const usePresentedHost = selectorHookFor(opener.host);
const useReviewStore = selectorHookFor(reviewStoreInstance);
const useShowCodeDiff = selectorHookFor<boolean>({
  getSnapshot: () => true,
  subscribe: (): (() => void) => () => {},
});

/* ------------------------------------------------------------------ */
/* Turn extraction: the clone's definition over the durable log        */
/* ------------------------------------------------------------------ */

type RawEvent = {
  seq: number;
  type: string;
  data: Record<string, unknown>;
  surfaceOp?: unknown;
};

interface TurnView {
  turn: number;
  data: DeliverablesTurnData;
  produced: readonly string[];
}

function extractTurns(events: RawEvent[]): TurnView[] {
  const states = new Map<string, { state: unknown }>();
  const order: string[] = [];
  for (const raw of events) {
    const event =
      raw.type === "tool/result" && raw.surfaceOp === undefined
        ? { ...raw, surfaceOp: "append" as const }
        : raw;
    const match = deliverablesDefinition.match(event as never);
    if (!match) continue;
    if (match.role === "start") {
      const state = deliverablesDefinition.start({} as never, match as never, {} as never);
      states.set(match.id, { state });
      order.push(match.id);
    } else {
      const ctx = states.get(match.id);
      if (!ctx) continue;
      ctx.state = deliverablesDefinition.update(
        ctx as never,
        match as never,
      );
    }
  }
  const views: TurnView[] = [];
  for (const id of order) {
    const state = states.get(id)?.state as
      | (DeliverablesTurnData & { turn: number })
      | undefined;
    if (!state) continue;
    const data: DeliverablesTurnData = {
      produced: state.produced,
      ...(state.presented ? { presented: state.presented } : {}),
      ...(state.changes ? { changes: state.changes } : {}),
    };
    views.push({ turn: state.turn, data, produced: producedForClosing(data) });
  }
  return views.sort((a, b) => a.turn - b.turn);
}

/* ------------------------------------------------------------------ */
/* The host component                                                  */
/* ------------------------------------------------------------------ */

interface ReviewState {
  coords: ChangesReviewCoordinates;
  index: number;
  revision: number;
}

export const ArtifactsHost: FC = () => {
  const { sessionId, loading } = useStudioSessionId();
  const [events, setEvents] = useState<RawEvent[]>([]);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [review, setReview] = useState<ReviewState | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const reviewAbort = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setEvents([]);
      return;
    }
    let live = true;
    const load = async (): Promise<void> => {
      try {
        const res = await fetch(
          `/api/harness/session-deliverables?sessionId=${encodeURIComponent(sessionId)}`,
          { cache: "no-store" },
        );
        const body = (await res.json()) as {
          ok?: boolean;
          events?: RawEvent[];
          error?: { message?: string };
        };
        if (!live) return;
        if (body.ok) {
          setEvents(body.events ?? []);
          setEventsError(null);
        } else {
          setEventsError(body.error?.message ?? "event log unavailable");
        }
      } catch (err) {
        if (live) {
          setEventsError(err instanceof Error ? err.message : String(err));
        }
      }
    };
    void load();
    const timer = setInterval(() => void load(), 15000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [sessionId]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(t);
  }, [notice]);

  const turns = useMemo(() => extractTurns(events), [events]);

  const openFile = useCallback((path: string) => {
    setNotice(`File: ${path} — use the card's Open action to open it natively.`);
  }, []);

  const openChangesReview = useCallback(
    (coords: ChangesReviewCoordinates, index: number) => {
      reviewAbort.current?.abort();
      reviewAbort.current = new AbortController();
      setReview((prev) => ({
        coords,
        index,
        revision: (prev?.revision ?? 0) + 1,
      }));
    },
    [],
  );

  const closeReview = useCallback(() => {
    reviewAbort.current?.abort();
    reviewAbort.current = null;
    setReview(null);
  }, []);

  const fileActionsSlot = useCallback((key: string, owner: never) => {
    if (
      key !== "deliverables.file.actions" &&
      key !== "deliverables.review.file.actions"
    ) {
      return null;
    }
    const o = owner as unknown as {
      available: boolean;
      pending: boolean;
      onAction: (action: "open" | "reveal") => Promise<unknown>;
    };
    const disabled = !o.available || o.pending;
    return (
      <span className="sa-artifacts-actions">
        <button
          type="button"
          disabled={disabled}
          onClick={() => void o.onAction("open")}
        >
          Open
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => void o.onAction("reveal")}
        >
          Reveal
        </button>
      </span>
    );
  }, []);

  const globalKit = useMemo(
    () => ({
      useSessions,
      useContextMenu: () => ({ getTriggerProps: () => ({}) }),
    }),
    [],
  );

  if (!sessionId) {
    return (
      <div className="sa-artifacts">
        <p className="sa-artifacts-empty">
          {loading
            ? "Resolving this thread's session…"
            : "This thread has no harness session yet — send a message first, then its artifacts will appear here."}
        </p>
      </div>
    );
  }

  if (review) {
    const address = changesReviewAddress(review.coords);
    const reviewProps = {
      useTabInfo: () => ({
        tab: {
          id: "artifacts-review",
          contentId: address,
          signal: reviewAbort.current?.signal ?? new AbortController().signal,
          actions: {
            openResource: (addr: string) => setNotice(`Open: ${addr}`),
          },
          navigation: {
            revision: review.revision,
            address,
            params: { index: review.index },
          },
        },
      }),
      sessionId: sessionId as SessionId,
      useSessions,
      useStore: useReviewStore,
      actions: reviewStoreInstance.actions,
      useChangesSummary,
      useChangesDiff,
      usePresentedOpen,
      usePresentedHost,
      loadChangesSummary: (sid: SessionId, seq: number) =>
        summaryStore.load(sid, seq),
      loadChangesDiff: (sid: SessionId, seq: number, index: number) =>
        diffStore.load(sid, seq, index),
      reloadPresentedHost: () => opener.loadHost(),
      openChanged: (
        sid: SessionId,
        seq: number,
        index: number,
        action?: "open" | "reveal",
        application?: string,
      ) => opener.openChanged(sid, seq, index, action, application),
      t: deliverablesT,
      renderSlot: fileActionsSlot,
    };
    return (
      <div className="sa-artifacts">
        <button type="button" className="sa-artifacts-back" onClick={closeReview}>
          ← All artifacts
        </button>
        {notice && <div className="sa-artifacts-notice" role="status">{notice}</div>}
        <ReviewTab {...(reviewProps as React.ComponentProps<typeof ReviewTab>)} />
      </div>
    );
  }

  const visibleTurns = turns.filter(
    (view) =>
      view.produced.length > 0 ||
      (view.data.presented?.length ?? 0) > 0 ||
      view.data.changes !== undefined,
  );

  return (
    <div className="sa-artifacts">
      {notice && <div className="sa-artifacts-notice" role="status">{notice}</div>}
      {eventsError && (
        <p className="sa-artifacts-empty">
          The session's event log could not be read ({eventsError}).
        </p>
      )}
      {!eventsError && visibleTurns.length === 0 && (
        <p className="sa-artifacts-empty">
          No files produced, presented, or changed yet in this session.
        </p>
      )}
      {visibleTurns.map((view) => {
        const owner = {
          turn: {
            data: {
              get: (key: string) =>
                key === "deliverables" ? view.data : undefined,
            },
          },
          seq: 0,
          openFile,
        };
        const matched = selectDeliverables(owner as never);
        return (
          <section key={view.turn} className="sa-artifacts-turn">
            <h3>Turn {view.turn}</h3>
            {view.produced.length > 0 && (
              <ul className="sa-artifacts-produced">
                {view.produced.map((path) => (
                  <li key={path}>
                    <span className="sa-artifacts-kind">produced</span> {path}
                  </li>
                ))}
              </ul>
            )}
            {matched && (
              <Deliverables
                {...({
                  ...globalKit,
                  matched,
                  openFile,
                  t: deliverablesT,
                  sessionId: sessionId as SessionId,
                  usePresentedOpen,
                  usePresentedHost,
                  useChangesDiff,
                  useChangesSummary,
                  useShowCodeDiff,
                  loadChangesDiff: (sid: SessionId, seq: number, index: number) =>
                    diffStore.load(sid, seq, index),
                  loadChangesSummary: (sid: SessionId, seq: number) =>
                    summaryStore.load(sid, seq),
                  reloadPresentedHost: () => opener.loadHost(),
                  openPresented: (
                    sid: SessionId,
                    seq: number,
                    index: number,
                    action?: "open" | "reveal",
                    application?: string,
                  ) => opener.open(sid, seq, index, action, application),
                  openChangesReview,
                  renderSlot: fileActionsSlot,
                } as React.ComponentProps<typeof Deliverables>)}
              />
            )}
          </section>
        );
      })}
    </div>
  );
};
