"use client";

import { useEffect, useMemo, useState } from "react";
import { AudioLines, RotateCcw, Wand2 } from "lucide-react";
import BriefingPreviewCard from "@/components/BriefingPreviewCard";
import Field from "@/components/Field";
import PremiumCard from "@/components/PremiumCard";
import {
  defaultProfile,
  toApiProfile,
  type ProfileFormState,
} from "@/lib/briefing/clientProfile";
import type { BriefingContext, BriefingOutput } from "@/lib/briefing/schema";
import { OPENAI_KEY_STORAGE_KEY, PROFILE_STORAGE_KEY } from "@/lib/utils";

type ContextState = Required<Record<keyof BriefingContext, string>>;

const defaultContext: ContextState = {
  localTime: "",
  drivePurpose: "",
  destination: "",
  weatherSummary: "",
  calendarSummary: "",
  recentReflection: "",
  currentEmotionalState: "",
};

const contextFields: Array<{
  key: keyof ContextState;
  label: string;
  placeholder: string;
  textarea?: boolean;
}> = [
  {
    key: "localTime",
    label: "Local time",
    placeholder: "Friday, 8:10 AM",
  },
  {
    key: "drivePurpose",
    label: "Drive purpose",
    placeholder: "Heading to the office, school pickup, arriving home...",
  },
  {
    key: "destination",
    label: "Destination",
    placeholder: "Studio, office, home, client meeting...",
  },
  {
    key: "weatherSummary",
    label: "Weather summary",
    placeholder: "Clear and warm, rain starting later...",
  },
  {
    key: "calendarSummary",
    label: "Calendar summary",
    placeholder: "Two meetings, one difficult call, open afternoon.",
    textarea: true,
  },
  {
    key: "recentReflection",
    label: "Recent reflection",
    placeholder: "A sentence from the last thing you noticed about yourself.",
    textarea: true,
  },
  {
    key: "currentEmotionalState",
    label: "Current emotional state",
    placeholder: "Quietly charged, flat, focused, scattered...",
  },
];

function compactContext(context: ContextState): BriefingContext {
  return Object.fromEntries(
    Object.entries(context)
      .map(([key, value]) => [key, value.trim()])
      .filter(([, value]) => value.length > 0),
  ) as BriefingContext;
}

function responseErrorMessage(data: unknown, fallback: string) {
  if (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof (data as { error?: unknown }).error === "object" &&
    (data as { error?: { message?: unknown } }).error !== null &&
    typeof (data as { error: { message?: unknown } }).error.message === "string"
  ) {
    return (data as { error: { message: string } }).error.message;
  }

  if (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof (data as { error?: unknown }).error === "string"
  ) {
    return (data as { error: string }).error;
  }

  return fallback;
}

export default function BriefingTestPanel() {
  const [profile, setProfile] = useState<ProfileFormState>(defaultProfile);
  const [context, setContext] = useState<ContextState>(defaultContext);
  const [briefing, setBriefing] = useState<BriefingOutput | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [loadingText, setLoadingText] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    const storedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (storedProfile) {
      try {
        setProfile({ ...defaultProfile, ...JSON.parse(storedProfile) });
        setHasProfile(true);
      } catch {
        setHasProfile(false);
      }
    }

    setContext((current) => ({
      ...current,
      localTime: new Date().toLocaleString([], {
        weekday: "long",
        hour: "numeric",
        minute: "2-digit",
      }),
    }));
  }, []);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const apiProfile = useMemo(() => toApiProfile(profile), [profile]);

  function requestHeaders() {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (profile.useOwnOpenAIKey) {
      const key = window.localStorage.getItem(OPENAI_KEY_STORAGE_KEY)?.trim();
      if (key) headers.Authorization = `Bearer ${key}`;
    }

    return headers;
  }

  async function generateText() {
    setLoadingText(true);
    setError(null);

    try {
      const response = await fetch("/api/briefing/text", {
        method: "POST",
        headers: requestHeaders(),
        body: JSON.stringify({
          profile: apiProfile,
          context: compactContext(context),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(responseErrorMessage(data, "Briefing generation failed."));
      }

      setBriefing(data);
      setAudioUrl(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Briefing generation failed.");
    } finally {
      setLoadingText(false);
    }
  }

  async function generateAudio() {
    if (!briefing?.briefingText) {
      await generateText();
      return;
    }

    setLoadingAudio(true);
    setError(null);

    try {
      const response = await fetch("/api/briefing/audio", {
        method: "POST",
        headers: requestHeaders(),
        body: JSON.stringify({
          briefingText: briefing.briefingText,
          voice: apiProfile.preferredVoice,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(responseErrorMessage(data, "Audio generation failed."));
      }

      const blob = await response.blob();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      setAudioUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Audio generation failed.");
    } finally {
      setLoadingAudio(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.72fr_0.58fr]">
      <PremiumCard className="space-y-6">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-oracle">
            Test drive
          </p>
          <h1 className="mt-3 text-4xl font-medium tracking-tight text-bone sm:text-5xl">
            Generate the briefing before the road does.
          </h1>
          <p className="mt-4 text-base leading-7 text-muted">
            Text falls back to a deterministic mock when no API key is available.
            Audio requires a real OpenAI key. In protected production owner mode,
            use the Shortcut or BYO key mode for live tests.
          </p>
        </div>

        {!hasProfile ? (
          <div className="rounded-3xl border border-oracle/20 bg-oracle/[0.08] p-4 text-sm leading-6 text-bone">
            No saved profile found yet. This page will use a neutral Driver profile
            until you save one on Setup.
          </div>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          {contextFields.map((field) => (
            <Field
              key={field.key}
              label={field.label}
              className={field.textarea ? "sm:col-span-2" : undefined}
            >
              {field.textarea ? (
                <textarea
                  className="field-control min-h-28 resize-y"
                  value={context[field.key]}
                  onChange={(event) =>
                    setContext((current) => ({
                      ...current,
                      [field.key]: event.target.value,
                    }))
                  }
                  placeholder={field.placeholder}
                />
              ) : (
                <input
                  className="field-control"
                  value={context[field.key]}
                  onChange={(event) =>
                    setContext((current) => ({
                      ...current,
                      [field.key]: event.target.value,
                    }))
                  }
                  placeholder={field.placeholder}
                />
              )}
            </Field>
          ))}
        </div>

        {error ? (
          <div className="rounded-3xl border border-red-400/20 bg-red-400/[0.08] p-4 text-sm leading-6 text-red-100">
            {error}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={generateText}
            disabled={loadingText}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-bone px-5 text-sm font-semibold text-graphite-950 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Wand2 size={16} />
            {loadingText ? "Generating" : "Generate text briefing"}
          </button>
          <button
            type="button"
            onClick={generateAudio}
            disabled={loadingAudio || loadingText}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-5 text-sm font-semibold text-bone transition hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <AudioLines size={16} />
            {loadingAudio ? "Creating audio" : "Generate audio preview"}
          </button>
          <button
            type="button"
            onClick={generateText}
            disabled={loadingText}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/10 px-5 text-sm font-semibold text-muted transition hover:bg-white/[0.07] hover:text-bone disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RotateCcw size={16} />
            Regenerate
          </button>
        </div>
      </PremiumCard>

      <BriefingPreviewCard
        briefing={briefing}
        audioUrl={audioUrl}
        emptyLabel="The right briefing should sound like it noticed the room you are about to enter."
      />
    </div>
  );
}
