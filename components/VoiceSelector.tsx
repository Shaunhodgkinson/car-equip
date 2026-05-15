"use client";

import { VOICES, type Voice } from "@/lib/briefing/schema";
import { cn } from "@/lib/utils";

const voiceLabels: Record<Voice, string> = {
  marin: "Marin",
  cedar: "Cedar",
  coral: "Coral",
  sage: "Sage",
  onyx: "Onyx",
  nova: "Nova",
};

export default function VoiceSelector({
  value,
  onChange,
}: {
  value: Voice;
  onChange: (voice: Voice) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {VOICES.map((voice) => (
        <button
          key={voice}
          type="button"
          onClick={() => onChange(voice)}
          className={cn(
            "min-h-12 rounded-2xl border px-4 text-left text-sm transition",
            value === voice
              ? "border-oracle/50 bg-oracle/[0.14] text-bone"
              : "border-white/10 bg-white/[0.045] text-muted hover:bg-white/[0.075] hover:text-bone",
          )}
        >
          {voiceLabels[voice]}
        </button>
      ))}
    </div>
  );
}
