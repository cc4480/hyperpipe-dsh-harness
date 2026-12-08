"use client";
/**
 * Settings panel + shell overlays hosting the remote-connection clone
 * (Agent AQ stage 2). The clone's RemoteConnectionSettings renders its two
 * slots; this host supplies them:
 * - 'settings.remoteConnection.content'    → the clone's RemoteConnectionSection
 * - 'settings.remoteConnection.extensions' → AppPhoneAccessCard (the named
 *   Phase-2C addition: pair a phone with the Anything app itself)
 * The two toasts mount at shell level (RemoteConnectionOverlays in page.tsx),
 * as the original registers them into 'shell.overlay'.
 */
import type { ComponentProps, ReactNode } from "react";
import { RemoteConnectionSettings } from "../remote-connection/src/client/RemoteConnectionSettings.tsx";
import {
  RemoteConnectionSection,
  type RemoteConnectionSectionProps,
} from "../remote-connection/src/client/RemoteConnectionSection.tsx";
import { LoginLinkToast } from "../remote-connection/src/client/LoginLinkToast.tsx";
import { PairingToast } from "../remote-connection/src/client/PairingRequests.tsx";
import { SEAT_TOKENS_CSS } from "../messagebox-host/tokens.ts";
import type { PanelProps } from "../registry";
import { remoteConnectionOnLeave, useRemoteConnectionHost } from "./state";
import { AppPhoneAccessCard } from "./AppPhoneAccessCard";

/**
 * The slot `close` owner share. None of the hosted clone components consume
 * it (verified in their prop destructuring — it exists for flows that leave
 * settings altogether); app panels close through PanelHost's header control,
 * so this is a deliberate no-op, not a missing wire.
 */
const closePanel = (): void => {};

export default function RemoteConnectionPanel(_props: PanelProps): ReactNode {
  const { face } = useRemoteConnectionHost();
  const renderSlot = (name: string): ReactNode => {
    if (name === "settings.remoteConnection.content") {
      return <RemoteConnectionSection {...(face as unknown as RemoteConnectionSectionProps)} />;
    }
    if (name === "settings.remoteConnection.extensions") {
      return <AppPhoneAccessCard />;
    }
    return null;
  };
  return (
    <>
      <style>{SEAT_TOKENS_CSS}</style>
      <RemoteConnectionSettings
        {...({
          close: closePanel,
          renderSlot,
          onLeave: remoteConnectionOnLeave,
        } as unknown as ComponentProps<typeof RemoteConnectionSettings>)}
      />
    </>
  );
}

/** Shell-overlay toasts: the login-link copy warning and the pairing decision notice. */
export function RemoteConnectionOverlays(): ReactNode {
  const { face } = useRemoteConnectionHost();
  return (
    <>
      <style>{SEAT_TOKENS_CSS}</style>
      <LoginLinkToast {...(face as unknown as ComponentProps<typeof LoginLinkToast>)} />
      <PairingToast {...(face as unknown as ComponentProps<typeof PairingToast>)} />
    </>
  );
}
