"use client";

// Non-interactive header readout that replaces the removed ChatModelPicker
// (Carlos's order: the model choice lives in ONE control — the composer
// seat). This only NAMES the model /api/config currently serves; it is not
// a control. It re-reads on an interval so it follows seat picks.
import { useEffect, useState } from "react";
import { STUDIO_CONFIG_CHANGED } from "@/lib/seatRouting";

export default function CurrentModelIndicator() {
  const [label, setLabel] = useState<string>("");

  useEffect(() => {
    let live = true;
    const load = () => {
      fetch("/api/config")
        .then((r) => (r.ok ? r.json() : null))
        .then((c: { model?: unknown } | null) => {
          if (live && c && typeof c.model === "string") setLabel(c.model);
        })
        .catch(() => undefined);
    };
    load();
    const iv = setInterval(load, 15000);
    window.addEventListener(STUDIO_CONFIG_CHANGED, load);
    return () => {
      live = false;
      clearInterval(iv);
      window.removeEventListener(STUDIO_CONFIG_CHANGED, load);
    };
  }, []);

  if (!label) return null;
  return (
    <span
      title="Model currently serving the chat — change it in the model picker by the message box"
      style={{
        fontSize: 12,
        opacity: 0.65,
        whiteSpace: "nowrap",
        userSelect: "none",
      }}
    >
      {label}
    </span>
  );
}
