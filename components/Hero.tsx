import Link from "next/link";
import { ArrowRight, AudioLines, Route } from "lucide-react";
import PremiumCard from "@/components/PremiumCard";

export default function Hero() {
  return (
    <section className="grid items-center gap-8 py-6 lg:grid-cols-[1.02fr_0.98fr] lg:py-12">
      <div className="max-w-3xl">
        <p className="mb-5 text-sm font-medium uppercase tracking-[0.28em] text-oracle">
          Private drive intelligence
        </p>
        <h1 className="text-balance text-5xl font-medium tracking-tight text-bone sm:text-7xl lg:text-8xl">
          The private voice before arrival.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-muted sm:text-xl">
          Drive Oracle gives you a precise personal briefing when CarPlay connects,
          shaped by your patterns, priorities, and the state you need before you arrive.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/setup"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-bone px-5 text-sm font-semibold text-graphite-950 transition hover:bg-white"
          >
            Create your briefing
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/test"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-5 text-sm font-semibold text-bone transition hover:bg-white/[0.1]"
          >
            <AudioLines size={16} />
            Test the voice
          </Link>
        </div>
      </div>

      <div className="dashboard-visual">
        <div className="gauge-ring quiet-pulse" />
        <div className="road-lines" />
        <div className="absolute left-5 top-5 rounded-full border border-white/10 bg-black/25 px-4 py-2 text-xs uppercase tracking-[0.22em] text-oracle backdrop-blur-md">
          Arrival Mode
        </div>
        <div className="absolute bottom-5 left-5 right-5">
          <PremiumCard className="rounded-[1.5rem] bg-black/35 p-4 shadow-none">
            <div className="mb-3 flex items-center gap-2 text-sm text-muted">
              <Route size={16} />
              Preview
            </div>
            <p className="text-lg leading-7 text-bone">
              Do not confuse emotional charge with direction. The day only needs
              one clean axis. Pick it before the noise starts negotiating with you.
            </p>
          </PremiumCard>
        </div>
      </div>
    </section>
  );
}
