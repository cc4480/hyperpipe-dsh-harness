"use client";

import { useEffect } from "react";

type UUID = `${string}-${string}-${string}-${string}-${string}`;

function fallbackRandomUUID(): UUID {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 10
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * crypto.randomUUID only exists in secure contexts; the Studio is also opened
 * over plain-http LAN addresses, where sending a chat would otherwise crash.
 * Patching it from a client component keeps an inline <script> (and the CSP
 * exemption it needs) out of the document.
 */
export function CryptoPolyfill() {
  useEffect(() => {
    if (typeof crypto === "undefined") return;
    if (typeof crypto.randomUUID === "function") return;
    Object.defineProperty(crypto, "randomUUID", {
      configurable: true,
      value: fallbackRandomUUID,
    });
  }, []);

  return null;
}
