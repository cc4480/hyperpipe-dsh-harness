import { CryptoPolyfill } from "@/components/CryptoPolyfill";
import { listCapabilities } from "@/lib/super-anything";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  fallback: ["system-ui", "Segoe UI", "Helvetica Neue", "Arial", "sans-serif"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
});

/** Live catalog counts, or null when the catalog is unavailable (e.g. outside the repo checkout). */
function catalogCounts(): { tools: number; apps: number } | null {
  try {
    const { totals } = listCapabilities();
    if (totals.entries > 0 && totals.apps > 0) {
      return { tools: totals.entries, apps: totals.apps };
    }
  } catch {
    // Fall through to the generic copy.
  }
  return null;
}

const counts = catalogCounts();

export const metadata: Metadata = {
  title: counts ? `Anything · ${counts.apps} apps, ${counts.tools} tools` : "Anything · OpenUI Studio",
  description: counts
    ? `${counts.tools} tools across ${counts.apps} capability apps · Superagent & Autonomy-Anything rendered with OpenUI`
    : "Superagent & Autonomy-Anything rendered with OpenUI",
  applicationName: "Anything",
  icons: {
    icon: "/anything-mark.png",
    apple: "/anything-mark.png",
  },
};

// Theme color follows the system preference; the in-app toggle only changes
// `data-mode` on the shell, so the meta tag stays a static pair of media queries.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0f14" },
    { media: "(prefers-color-scheme: light)", color: "#f5f7f9" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // No inline theme script: the shell starts in dark mode and page.tsx applies
  // the stored preference from a client effect, which keeps the document free
  // of script tags that a strict CSP would have to exempt.
  return (
    <html lang="en" dir="ltr">
      <body className={`${inter.variable} ${jetbrainsMono.variable} ${inter.className}`}>
        <CryptoPolyfill />
        {children}
      </body>
    </html>
  );
}
