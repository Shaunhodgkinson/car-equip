import Link from "next/link";
import { ArrowRight, CarFront, Fingerprint, Route } from "lucide-react";
import AppShell from "@/components/AppShell";
import Hero from "@/components/Hero";
import PremiumCard from "@/components/PremiumCard";

const howItWorks = [
  {
    icon: Fingerprint,
    title: "Create your profile",
    body: "Give the voice your patterns, pressure tells, current focus, and the state you want before arrival.",
  },
  {
    icon: Route,
    title: "Connect the Shortcut",
    body: "A manual Apple Shortcuts automation posts profile and context when CarPlay connects.",
  },
  {
    icon: CarFront,
    title: "Hear the briefing",
    body: "Speak Text reads a concise briefing designed for transition, not screen time.",
  },
];

const differences = [
  {
    title: "Pattern-aware",
    body: "It remembers the shape of your pressure, not just the next task.",
  },
  {
    title: "Emotionally restrained",
    body: "No pep talk voice. No fake closeness. No motivational gloss.",
  },
  {
    title: "Built for transition",
    body: "It helps you enter the next environment with a cleaner internal state.",
  },
];

export default function Home() {
  return (
    <AppShell>
      <Hero />

      <section className="mt-12 border-t border-white/10 pt-12">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-oracle">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-medium tracking-tight text-bone sm:text-5xl">
              CarPlay becomes the trigger, not the product.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-muted">
            The magic is the state it helps you enter before the next room gets a
            vote.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {howItWorks.map((item) => {
            const Icon = item.icon;
            return (
              <PremiumCard key={item.title} className="min-h-64">
                <Icon className="text-oracle" size={22} strokeWidth={1.7} />
                <h3 className="mt-8 text-2xl font-medium text-bone">{item.title}</h3>
                <p className="mt-4 text-sm leading-6 text-muted">{item.body}</p>
              </PremiumCard>
            );
          })}
        </div>
      </section>

      <section className="mt-16 grid gap-8 border-t border-white/10 pt-12 lg:grid-cols-[0.8fr_1fr]">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-oracle">
            Why it feels different
          </p>
          <h2 className="mt-3 text-3xl font-medium tracking-tight text-bone sm:text-5xl">
            Not motivation. Calibration.
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {differences.map((item) => (
            <div
              key={item.title}
              className="rounded-[1.4rem] border border-white/10 bg-white/[0.045] p-5"
            >
              <h3 className="text-xl font-medium text-bone">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-[2rem] border border-white/10 bg-soft-radial p-6 sm:p-10">
        <div className="max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-oracle">
            Begin
          </p>
          <h2 className="mt-4 text-3xl font-medium tracking-tight text-bone sm:text-5xl">
            Your car, with a memory for who you are becoming.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted">
            Start with a local profile, test the voice, then wire the Shortcut when
            the briefing feels like it belongs to you.
          </p>
          <Link
            href="/setup"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-bone px-5 text-sm font-semibold text-graphite-950 transition hover:bg-white"
          >
            Create your briefing
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
