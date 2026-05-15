import Link from "next/link";
import { Gauge } from "lucide-react";
import { APP_NAME } from "@/lib/utils";

const navItems = [
  { href: "/setup", label: "Setup" },
  { href: "/test", label: "Test" },
  { href: "/shortcut", label: "Shortcut" },
  { href: "/privacy", label: "Privacy" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen overflow-hidden">
      <div className="mx-auto flex w-full max-w-7xl flex-col px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-[1.6rem] border border-white/10 bg-black/20 px-4 py-3 backdrop-blur-xl">
          <Link href="/" className="flex min-h-11 items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl border border-white/10 bg-white/[0.06] text-oracle">
              <Gauge size={19} strokeWidth={1.75} />
            </span>
            <span className="text-sm font-medium tracking-[0.18em] text-bone">
              {APP_NAME.toUpperCase()}
            </span>
          </Link>
          <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="min-h-10 rounded-full px-4 py-2 transition hover:bg-white/[0.065] hover:text-bone"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        {children}
      </div>
    </main>
  );
}
