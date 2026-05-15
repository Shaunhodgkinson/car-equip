import Link from "next/link";
import AppShell from "@/components/AppShell";
import PremiumCard from "@/components/PremiumCard";

export default function NotFound() {
  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <PremiumCard>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-oracle">
            Not found
          </p>
          <h1 className="mt-3 text-4xl font-medium tracking-tight text-bone">
            This route is quiet.
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted">
            The page is not part of this Drive Oracle build.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-bone px-5 text-sm font-semibold text-graphite-950 transition hover:bg-white"
          >
            Return home
          </Link>
        </PremiumCard>
      </div>
    </AppShell>
  );
}
