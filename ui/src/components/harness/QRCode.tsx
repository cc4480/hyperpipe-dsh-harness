"use client";

import { encodeQr } from "@/lib/qr";

/**
 * Renders `value` as a QR code using the dependency-free encoder in
 * src/lib/qr.ts. The matrix is drawn as a single SVG path (one sub-path per
 * run of dark modules) with crisp edges and the standard 4-module quiet zone.
 * If the value is too long to encode, it falls back to plain text.
 */
export function QRCode({
  value,
  size = 240,
  label,
}: {
  value: string;
  size?: number;
  label?: string;
}) {
  const accessibleLabel = label ?? `QR code for ${value}`;

  let qr: ReturnType<typeof encodeQr> | null = null;
  try {
    qr = encodeQr(value);
  } catch {
    qr = null;
  }

  if (qr === null) {
    return (
      <div
        role="img"
        aria-label={accessibleLabel}
        style={{
          width: size,
          height: size,
          maxWidth: "100%",
          display: "grid",
          placeItems: "center",
          border: "1px dashed rgba(128,128,128,.4)",
          borderRadius: 8,
          fontSize: 11,
          wordBreak: "break-all",
          padding: 8,
          overflow: "auto",
        }}
      >
        {value}
      </div>
    );
  }

  const quiet = 4;
  const total = qr.size + quiet * 2;

  // One sub-path per horizontal run of dark modules keeps the output compact.
  const segments: string[] = [];
  for (let row = 0; row < qr.size; row++) {
    const line = qr.modules[row];
    let col = 0;
    while (col < qr.size) {
      if (!line[col]) {
        col++;
        continue;
      }
      let run = 1;
      while (col + run < qr.size && line[col + run]) run++;
      segments.push(`M${col + quiet} ${row + quiet}h${run}v1h-${run}z`);
      col += run;
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${total} ${total}`}
      role="img"
      aria-label={accessibleLabel}
      shapeRendering="crispEdges"
      style={{ maxWidth: "100%", height: "auto", display: "block" }}
    >
      <title>{accessibleLabel}</title>
      <rect width={total} height={total} fill="#ffffff" />
      <path d={segments.join("")} fill="#000000" />
    </svg>
  );
}

export default QRCode;
