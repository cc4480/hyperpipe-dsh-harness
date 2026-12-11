"use client";
/**
 * Host composition for the remote-connection clone (Agent AQ stage 2).
 *
 * Replicates, line for line in structure, the composition the clone's own
 * cordis registration performs in index.ts `apply()` — same controllers,
 * same constructor arguments, same login-address subscription, same merged
 * face — with the framework services replaced by this app's seams:
 * - `remote.remoteConnection`  → ./seam.ts remoteConnectionFace (harness RPC)
 * - `writeClipboard`           → the vendored primitives seam
 * - `remoteAccess.whenAccess`  → activated unconditionally: in this app the
 *   RPC channel itself is owner-authenticated server-side and the app has a
 *   single owner operator, so owner access is present whenever the app runs.
 *   (Documented seam, per the stage-1 wiring note §5.1.5 — the gate is bound
 *   to the app's owner session, never faked per-request.)
 * - resources service          → ./seam.ts usePairingRequests polling feed
 *
 * Controllers live for the app's lifetime (plugin lifetime in the original);
 * nothing here persists credentials — the clone's stores are in-memory by
 * design, and disposal is the plugin-unload path that never occurs in-app.
 */
import { useEffect, useState } from "react";
import { writeClipboard } from "@deepseek-ai/dsh-client-ui-primitives/client";
import { RemoteConnectionController } from "../remote-connection/src/client/remote-connection-controller.ts";
import { LoginLinkController } from "../remote-connection/src/client/login-link-controller.ts";
import { PairingApproval } from "../remote-connection/src/client/pairing-approval.ts";
import {
  isEngineAddress,
  makeSnapshotHook,
  notifyPairingConfirmed,
  remoteConnectionFace,
  translateRemoteConnection,
  useResource,
} from "./seam";

export interface RemoteConnectionHost {
  controller: RemoteConnectionController;
  link: LoginLinkController;
  approval: PairingApproval;
  /** The merged slot face: actions + selector hooks + `t`, as the renderer would inject. */
  face: Record<string, unknown>;
}

let host: RemoteConnectionHost | null = null;
let started = false;
/** Shared exactly as in apply(): the current login address, or null while none is published. */
let loginAddress: string | null = null;

/** Create (once) the controllers and the merged face, exactly as apply() wires them. */
export function getRemoteConnectionHost(): RemoteConnectionHost {
  if (host !== null) return host;
  const controller = new RemoteConnectionController(remoteConnectionFace);
  const link = new LoginLinkController(
    remoteConnectionFace,
    writeClipboard,
    // The clean access address is copyable only when it is a real configured
    // address; an engine (gateway listen) address is never handed out.
    () => {
      const url = controller.store.getSnapshot().deployment?.url ?? null;
      return url !== null && !isEngineAddress(url) ? url : null;
    },
    () => loginAddress !== null,
  );
  const approval = new PairingApproval(remoteConnectionFace, async (id) => {
    notifyPairingConfirmed(id);
  });
  const invitationFace = controller.inject();
  const linkFace = link.inject();
  const face: Record<string, unknown> = {
    t: translateRemoteConnection,
    useRemoteConnection: makeSnapshotHook(controller.store),
    useLoginLink: makeSnapshotHook(link.store),
    useApproval: makeSnapshotHook(approval.state),
    useResource,
    ...invitationFace,
    ...linkFace,
    decide: (id: never, decision: never) => approval.decide(id, decision),
    dismiss: () => { approval.dismiss(); },
    hooks: { ...invitationFace.hooks, ...linkFace.hooks, approval: approval.state },
  };
  host = { controller, link, approval, face };
  return host;
}

/**
 * Start the host's live behavior once, on the client: the deployment
 * subscription that keeps the login link current (from apply()), owner
 * access activation, and the initial status load.
 */
export function startRemoteConnectionHost(): void {
  if (started) return;
  started = true;
  const { controller, link, approval } = getRemoteConnectionHost();
  controller.store.subscribe(() => {
    const deployment = controller.store.getSnapshot().deployment;
    const address = deployment?.loginUrlAllowed ? deployment.url : null;
    if (address === loginAddress) return;
    loginAddress = address;
    link.invalidate();
    if (address !== null) void link.load();
  });
  approval.activate();
  void controller.load();
}

/** React binding: the shared host + a mount effect that starts it once. */
export function useRemoteConnectionHost(): RemoteConnectionHost {
  const [instance] = useState(getRemoteConnectionHost);
  useEffect(() => { startRemoteConnectionHost(); }, []);
  return instance;
}

/** The settings section's leave cleanup, from apply(): clear the copy warning. */
export function remoteConnectionOnLeave(): void {
  getRemoteConnectionHost().link.resetCopyWarning();
}
