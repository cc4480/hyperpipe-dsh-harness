"use client";
/**
 * Shared host seam for the resource model's standard `useResource` prop
 * (Agent AQ stage 2 ripple fix). The alpha.4 resources contract adds
 * `useResource` to GlobalStandardProps, so every hand-built host face in
 * this app must supply it. No resource providers are registered in this
 * app except the remote-connection host's device-pairing feed, so the
 * faithful answer for any other address is the model's own `none` state:
 * no provider is registered for the address's protocol.
 */
import type { ResourceSnapshot } from "@deepseek-ai/dsh-client-resources/client";

const NONE_SNAPSHOT: ResourceSnapshot<never> = {
  status: "none",
  value: undefined,
  failure: undefined,
};

/** useResource for hosts with no registered providers: always the `none` snapshot. */
export function useResourceNone(_address: string): ResourceSnapshot<never> {
  return NONE_SNAPSHOT;
}
