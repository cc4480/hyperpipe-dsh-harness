"use client";

import Image from "next/image";
import { cx } from "./harness/ui";

export function AnythingWordmark({ mode }: { mode: "light" | "dark" }) {
  const light = mode === "light";
  return (
    <span className={cx("sa-wordmark")}>
      <Image
        src="/anything-mark.png"
        alt="Anything"
        width={24}
        height={24}
        className="sa-wordmark-img"
      />
      <span
        className="sa-wordmark-text"
        data-mode={mode}
        style={{ color: light ? "#0b0f14" : "var(--sa-fog)" }}
      >
        anything
      </span>
      <span
        className="sa-wordmark-badge"
        style={{ color: light ? "#0b8f55" : "var(--sa-signal)" }}
      >
        OpenUI
      </span>
    </span>
  );
}
