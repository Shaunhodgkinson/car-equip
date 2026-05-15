"use client";

import { AudioLines, Clock3 } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import PremiumCard from "@/components/PremiumCard";
import type { BriefingOutput } from "@/lib/briefing/schema";

export default function BriefingPreviewCard({
  briefing,
  audioUrl,
  emptyLabel = "Generate a briefing to hear the state change.",
}: {
  briefing?: BriefingOutput | null;
  audioUrl?: string | null;
  emptyLabel?: string;
}) {
  if (!briefing) {
    return (
      <PremiumCard className="flex min-h-[18rem] flex-col justify-between">
        <div>
          <div className="mb-5 h-2 w-16 rounded-full bg-oracle/50" />
          <p className="max-w-md text-2xl font-medium leading-tight text-bone">
            {emptyLabel}
          </p>
        </div>
        <p className="text-sm leading-6 text-muted">
          The first version should feel useful even before the model is connected.
        </p>
      </PremiumCard>
    );
  }

  return (
    <PremiumCard className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-oracle">
            Drive Briefing
          </p>
          <h2 className="mt-3 text-3xl font-medium tracking-tight text-bone">
            {briefing.title}
          </h2>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-2 text-sm text-muted">
          <Clock3 size={15} />
          {briefing.estimatedDurationSeconds}s
          {briefing.mock ? <span className="text-oracle">Mock</span> : null}
        </div>
      </div>
      <p className="text-balance text-2xl leading-[1.42] tracking-tight text-bone sm:text-3xl">
        {briefing.briefingText}
      </p>
      <div className="rounded-3xl border border-white/10 bg-black/20 p-4 text-sm leading-6 text-muted">
        <span className="text-bone">Voice direction:</span> {briefing.voiceDirection}
      </div>
      {audioUrl ? (
        <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-4">
          <div className="mb-3 flex items-center gap-2 text-sm text-muted">
            <AudioLines size={16} />
            Audio preview
          </div>
          <audio controls src={audioUrl} className="w-full" />
        </div>
      ) : null}
      <CopyButton text={briefing.briefingText} label="Copy briefing" />
    </PremiumCard>
  );
}
