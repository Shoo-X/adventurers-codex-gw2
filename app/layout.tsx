import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppNav } from "@/components/app-nav";
import { SpeedInsights } from "@vercel/speed-insights/next";

const inter = Inter({
  subsets: ["latin"],
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://adventurers-codex-gw2.vercel.app"),
  title: {
    default: "Adventurer's Codex for Guild Wars 2: Returner Mode",
    template: "%s | Adventurer's Codex"
  },
  description:
    "A read-only Guild Wars 2 returner companion that explains your account, characters, inventory, priorities, and next session plan.",
  openGraph: {
    title: "Adventurer's Codex for Guild Wars 2: Returner Mode",
    description:
      "Know what you have. Know what it means. Know what to do next. A read-only companion dashboard for returning Guild Wars 2 players.",
    url: "https://adventurers-codex-gw2.vercel.app",
    siteName: "Adventurer's Codex for Guild Wars 2",
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="fine-grid min-h-screen">
          <AppNav />
          <main className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">{children}</main>
        </div>
        <SpeedInsights />
      </body>
    </html>
  );
}
