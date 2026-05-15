"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error(error.message);
    }
  }, [error]);

  return (
    <main className="min-h-screen bg-graphite-950 px-4 py-8 text-bone">
      <div className="mx-auto max-w-2xl rounded-[1.75rem] border border-white/10 bg-white/[0.055] p-6 shadow-ambient backdrop-blur-xl">
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-oracle">
          Drive Oracle
        </p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight">
          Something slipped out of state.
        </h1>
        <p className="mt-4 text-sm leading-6 text-muted">
          The app hit an unexpected error. No profile, prompt, or key is shown here.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-bone px-5 text-sm font-semibold text-graphite-950 transition hover:bg-white"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
