"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookMarked, Compass, FileText, Home, KeyRound, PackageSearch, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/setup", label: "API Key", icon: KeyRound },
  { href: "/dashboard", label: "Dashboard", icon: Compass },
  { href: "/inventory", label: "Inventory", icon: PackageSearch },
  { href: "/report", label: "Report", icon: FileText },
  { href: "/planner", label: "Planner", icon: BookMarked },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-parchment/10 bg-ink/86 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-umber/40 bg-umber/15 text-umber">
            <BookMarked className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <p className="text-sm font-semibold text-parchment">Adventurer&apos;s Codex</p>
            <p className="text-xs text-parchment/55">Guild Wars 2 Returner Mode</p>
          </div>
        </Link>
        <div className="flex gap-1 overflow-x-auto rounded-md border border-parchment/10 bg-midnight/76 p-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-2 whitespace-nowrap rounded px-3 py-2 text-sm text-parchment/68 transition",
                  active && "bg-umber/18 text-parchment",
                  !active && "hover:bg-parchment/8 hover:text-parchment"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
