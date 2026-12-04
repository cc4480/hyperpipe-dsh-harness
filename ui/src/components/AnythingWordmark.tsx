"use client";

import Image from "next/image";

export function AnythingWordmark({ mode }: { mode: "light" | "dark" }) {
  return (
    <span className="sa-wordmark">
      <Image
        src="/anything-mark.png"
        alt="Anything"
        width={24}
        height={24}
        className="sa-wordmark-img"
      />
      <span className="sa-wordmark-text" data-mode={mode}>
        anything
      </span>
      <span className="sa-wordmark-badge">OpenUI</span>
    </span>
  );
}
