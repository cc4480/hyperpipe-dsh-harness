"use client";
/**
 * Runtime seam for the remote-connection clone (Agent AQ stage 2).
 *
 * - `remoteConnectionFace`: the generated typert client face the clone's
 *   controllers consume, implemented over the app's existing harness RPC
 *   client (the same wire methods the retired SettingsRemote used live).
 * - `makeSnapshotHook`: binds a clone SnapshotStore to React, mirroring the
 *   trajectory host's selector-hook pattern (useSyncExternalStore; the store
 *   seam swaps the snapshot reference on every update).
 * - `usePairingRequests`: the host-side feed behind PairingRequests'
 *   `useResource('device-pairing')` prop. The clone's own requestsResource
 *   is cordis registration glue and, like the clone's index.ts, is not
 *   hosted; this hook reproduces its observable semantics (poll at the
 *   host-provided interval, drop owner-confirmed rows immediately, surface
 *   read failures as status 'failed') over the same RPC method.
 * - `translateRemoteConnection`: the `t` seat, bound to the clone's own
 *   English dictionary (the app's locale is English; dictionaries for the
 *   other seven locales ship in the clone unchanged).
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ObservableSnapshot } from "@deepseek-ai/dsh-client-store";
import type { RemoteResult, TypertClientRemote } from "@deepseek-ai/dsh-typert-protocol";
import type {
  PairingRequestId,
  PairingRequestsValue,
  RemoteConnectionStatus,
  RemoteLoginId,
} from "../remote-connection/src/types.ts";
import { harness, type HarnessResult } from "../useHarness";
import { en } from "../remote-connection/src/client/locales.ts";

type RemoteConnectionApi = TypertClientRemote["remoteConnection"];

/** Adapt the app's harness result to the typert RemoteResult shape. */
async function toRemote<T>(call: Promise<HarnessResult<T>>): Promise<RemoteResult<T>> {
  const result = await call;
  if (result.ok) return { ok: true, value: result.value };
  return {
    ok: false,
    error: { code: result.error.code, message: result.error.message, details: {} } as never,
  };
}

/**
 * Engine addresses are the harness gateway's own listen origins (loopback or
 * unspecified hosts). Until a publicUrl is configured, the gateway advertises
 * its listener origin, and while it marks such deployments unreachable for
 * QR login, it still permits the owner token link — a same-machine
 * convenience designed for the gateway's own UI, where the panel and the
 * destination are the same product. In this app the gateway is an engine
 * behind the app (one app, one connection: the user stays in Anything), so
 * an engine deployment address is an UNCONFIGURED deployment: no user-facing
 * link may point at it, and the surface presents the designed unconfigured
 * state until a reachable, trusted URL is configured on the gateway.
 */
export function isEngineAddress(rawUrl: string): boolean {
  let hostname: string;
  try {
    hostname = new URL(rawUrl).hostname.toLowerCase();
  } catch {
    return false;
  }
  if (hostname.startsWith("[") && hostname.endsWith("]")) hostname = hostname.slice(1, -1);
  return (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === "::1" ||
    hostname === "::" ||
    hostname === "0.0.0.0" ||
    /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)
  );
}

/**
 * Status read with the app-side deployment projection: an engine address
 * (see isEngineAddress) never permits credential links in this app, whatever
 * the gateway's same-machine allowance says. Availability is passed through
 * untouched — the gateway already reports loopback as 'unreachable-host'.
 */
async function readStatus(id: RemoteLoginId | null): Promise<RemoteResult<RemoteConnectionStatus>> {
  const result = await toRemote(harness("remoteConnection/status", { id }));
  if (result.ok && result.value.loginUrlAllowed && isEngineAddress(result.value.url)) {
    return { ok: true, value: { ...result.value, loginUrlAllowed: false } };
  }
  return result;
}

/** The remoteConnection face over POST /api/harness/rpc (owner-authenticated server-side). */
export const remoteConnectionFace: RemoteConnectionApi = {
  status: (id) => readStatus(id),
  create: () => toRemote(harness("remoteConnection/create", {})),
  cancel: (id) => toRemote(harness("remoteConnection/cancel", { id })),
  loginUrl: async () => {
    // Never hand the user an engine address: while the deployment advertises
    // one, the login link is the designed unavailable error, exactly as the
    // gateway itself answers remoteConnection/create in this state.
    const status = await readStatus(null);
    if (status.ok && isEngineAddress(status.value.url)) {
      return {
        ok: false,
        error: {
          code: "remote-connection/unavailable",
          message: "Configure a reachable, trusted URL before signing in remotely.",
          details: { reason: status.value.availability },
        } as never,
      };
    }
    return toRemote(harness("remoteConnection/loginUrl", {}));
  },
  pairingRequests: (signal) =>
    toRemote(harness("remoteConnection/pairingRequests", {}, { signal })),
  decidePairing: (id, decision, signal) =>
    toRemote(harness("remoteConnection/decidePairing", { id, decision }, { signal })),
};

/** Build a selector hook over a clone snapshot store (trajectory-host pattern). */
export function makeSnapshotHook<T>(source: ObservableSnapshot<T>) {
  return function useSnapshot<R>(selector: (state: T) => R): R {
    const cache = useRef<{ state: T; value: R } | null>(null);
    const getSelection = (): R => {
      const state = source.getSnapshot();
      if (cache.current !== null && cache.current.state === state) return cache.current.value;
      const value = selector(state);
      cache.current = { state, value };
      return value;
    };
    return useSyncExternalStore(source.subscribe, getSelection, getSelection);
  };
}

/** Translate one remoteConnection dictionary key with `{name}` params. */
export function translateRemoteConnection(
  key: string,
  params?: Record<string, unknown>,
): string {
  const dict = en as Record<string, string>;
  let text = dict[key] ?? key;
  if (params !== undefined) {
    for (const [name, value] of Object.entries(params)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

/* ------------------------------------------------------------------ */
/* Pairing-requests feed (the useResource prop for 'device-pairing').  */
/* ------------------------------------------------------------------ */

export interface PairingResourceState {
  status: "loading" | "live" | "failed" | "none";
  value?: PairingRequestsValue;
  /** ResourceSnapshot parity: this feed reports failures through `status` alone. */
  failure?: undefined;
}

const confirmedListeners = new Set<(id: PairingRequestId) => void>();

/** Called by the host when the owner decides a request: live lists drop the row at once. */
export function notifyPairingConfirmed(id: PairingRequestId): void {
  for (const listener of [...confirmedListeners]) listener(id);
}

const FALLBACK_POLL_MS = 5000;

const NONE_RESOURCE: PairingResourceState = {
  status: "none",
  value: undefined,
  failure: undefined,
};

/**
 * The face's `useResource` standard prop: the device-pairing protocol is
 * served by the polling feed above; every other protocol has no provider
 * registered in this app and reads as the resource model's `none` state.
 */
export function useResource(address: string): PairingResourceState {
  const pairing = usePairingRequests(address);
  if (!address.startsWith("dsh-resource://device-pairing/")) return NONE_RESOURCE;
  return pairing;
}

/**
 * Poll `remoteConnection/pairingRequests` while mounted.
 * The address's `retry` parameter is the component's retry nonce: a change
 * restarts the feed from 'loading', exactly as the resource runtime would.
 */
export function usePairingRequests(address: string): PairingResourceState {
  const [state, setState] = useState<PairingResourceState>({ status: "loading" });
  const valueRef = useRef<PairingRequestsValue | undefined>(undefined);

  useEffect(() => {
    void address;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;
    valueRef.current = undefined;
    setState({ status: "loading" });

    const schedule = (ms: number): void => {
      timer = setTimeout(() => { void poll(); }, ms);
    };
    const poll = async (): Promise<void> => {
      if (!live) return;
      controller = new AbortController();
      const result = await remoteConnectionFace.pairingRequests(controller.signal);
      if (!live) return;
      if (result.ok) {
        valueRef.current = result.value;
        setState({ status: "live", value: result.value });
        schedule(Math.max(250, result.value.pollIntervalMs || FALLBACK_POLL_MS));
      } else {
        setState({ status: "failed" });
      }
    };
    const onConfirmed = (id: PairingRequestId): void => {
      const current = valueRef.current;
      if (current !== undefined) {
        const next = {
          ...current,
          requests: current.requests.filter((row) => row.id !== id),
        };
        valueRef.current = next;
        setState({ status: "live", value: next });
      }
      if (timer !== undefined) clearTimeout(timer);
      controller?.abort();
      void poll();
    };
    confirmedListeners.add(onConfirmed);
    void poll();
    return () => {
      live = false;
      confirmedListeners.delete(onConfirmed);
      if (timer !== undefined) clearTimeout(timer);
      controller?.abort();
    };
  }, [address]);

  return state;
}
