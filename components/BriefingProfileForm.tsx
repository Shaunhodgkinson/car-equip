"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, KeyRound, Save } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import Field from "@/components/Field";
import PremiumCard from "@/components/PremiumCard";
import VoiceSelector from "@/components/VoiceSelector";
import {
  createShortcutPayload,
  defaultProfile,
  type ProfileFormState,
} from "@/lib/briefing/clientProfile";
import { OPENAI_KEY_STORAGE_KEY, PROFILE_STORAGE_KEY } from "@/lib/utils";

const toneOptions: Array<{ value: ProfileFormState["tone"]; label: string }> = [
  { value: "direct", label: "Direct" },
  { value: "grounded", label: "Grounded" },
  { value: "cinematic", label: "Cinematic" },
  { value: "reflective", label: "Reflective" },
  { value: "executive", label: "Executive" },
  { value: "soft-reset", label: "Soft reset" },
];

const lengthOptions: Array<{ value: ProfileFormState["briefingLength"]; label: string }> = [
  { value: "30", label: "30 sec" },
  { value: "60", label: "60 sec" },
  { value: "90", label: "90 sec" },
];

export default function BriefingProfileForm() {
  const [profile, setProfile] = useState<ProfileFormState>(defaultProfile);
  const [openAIKey, setOpenAIKey] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const storedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (storedProfile) {
      try {
        const parsed = { ...defaultProfile, ...JSON.parse(storedProfile) };
        const storedKey = window.localStorage.getItem(OPENAI_KEY_STORAGE_KEY);
        setProfile({
          ...parsed,
          rememberOpenAIKey: Boolean(storedKey) || parsed.rememberOpenAIKey,
        });
      } catch {
        setProfile(defaultProfile);
      }
    }

    const storedKey = window.localStorage.getItem(OPENAI_KEY_STORAGE_KEY);
    if (storedKey) setOpenAIKey(storedKey);
  }, []);

  const shortcutPayload = useMemo(
    () => JSON.stringify(createShortcutPayload(profile), null, 2),
    [profile],
  );

  function updateField<K extends keyof ProfileFormState>(
    key: K,
    value: ProfileFormState[K],
  ) {
    setProfile((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function saveProfile() {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));

    if (profile.useOwnOpenAIKey && profile.rememberOpenAIKey && openAIKey.trim()) {
      window.localStorage.setItem(OPENAI_KEY_STORAGE_KEY, openAIKey.trim());
    } else {
      window.localStorage.removeItem(OPENAI_KEY_STORAGE_KEY);
    }

    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  function exportProfileJson() {
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "drive-oracle-profile.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.92fr_0.48fr]">
      <PremiumCard className="space-y-7">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-oracle">
            Profile
          </p>
          <h1 className="mt-3 text-4xl font-medium tracking-tight text-bone sm:text-5xl">
            Teach the voice what matters before it speaks.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
            This stays in your browser for the MVP. It is sent only when you test a
            briefing or when your Shortcut calls the endpoint.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name">
            <input
              className="field-control"
              value={profile.name}
              onChange={(event) => updateField("name", event.target.value)}
              placeholder="Alex"
            />
          </Field>
          <Field label="What should the voice call you?">
            <input
              className="field-control"
              value={profile.preferredName}
              onChange={(event) => updateField("preferredName", event.target.value)}
              placeholder="Only if different"
            />
          </Field>
        </div>

        <Field label="What kind of intelligence should this feel like?">
          <textarea
            className="field-control min-h-28 resize-y"
            value={profile.assistantStyle}
            onChange={(event) => updateField("assistantStyle", event.target.value)}
            placeholder="Private strategist, calm operator, spare and exact..."
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Tone">
            <select
              className="field-control"
              value={profile.tone}
              onChange={(event) =>
                updateField("tone", event.target.value as ProfileFormState["tone"])
              }
            >
              {toneOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Briefing length">
            <select
              className="field-control"
              value={profile.briefingLength}
              onChange={(event) =>
                updateField(
                  "briefingLength",
                  event.target.value as ProfileFormState["briefingLength"],
                )
              }
            >
              {lengthOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="What season are you in?">
          <textarea
            className="field-control min-h-28 resize-y"
            value={profile.currentSeasonOfLife}
            onChange={(event) =>
              updateField("currentSeasonOfLife", event.target.value)
            }
            placeholder="Building, recovering, simplifying, changing direction..."
          />
        </Field>

        <Field label="What are you trying to make real right now?">
          <textarea
            className="field-control min-h-28 resize-y"
            value={profile.currentFocus}
            onChange={(event) => updateField("currentFocus", event.target.value)}
            placeholder="The work, relationship, decision, or standard that needs cleaner attention."
          />
        </Field>

        <Field label="What should this voice understand about you that normal assistants miss?">
          <textarea
            className="field-control min-h-32 resize-y"
            value={profile.emotionalPatternsToRemember}
            onChange={(event) =>
              updateField("emotionalPatternsToRemember", event.target.value)
            }
            placeholder="The patterns underneath your pace, pressure, avoidance, intensity, or recovery."
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="What pattern should it interrupt?">
            <textarea
              className="field-control min-h-32 resize-y"
              value={profile.patternsToInterrupt}
              onChange={(event) =>
                updateField("patternsToInterrupt", event.target.value)
              }
              placeholder="Urgency, overexplaining, disappearing, proving, rushing."
            />
          </Field>
          <Field label="What should this never become?">
            <textarea
              className="field-control min-h-32 resize-y"
              value={profile.thingsToAvoidSaying}
              onChange={(event) =>
                updateField("thingsToAvoidSaying", event.target.value)
              }
              placeholder="No pep talks. No therapy voice. No fake intimacy."
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Daily anchors">
            <textarea
              className="field-control min-h-28 resize-y"
              value={profile.dailyAnchors}
              onChange={(event) => updateField("dailyAnchors", event.target.value)}
              placeholder="Training, family rhythm, one clean decision, evening reset."
            />
          </Field>
          <Field label="Recurring reminders">
            <textarea
              className="field-control min-h-28 resize-y"
              value={profile.recurringReminders}
              onChange={(event) =>
                updateField("recurringReminders", event.target.value)
              }
              placeholder="Standards worth remembering before the day starts."
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="What state do you want to be in when you arrive?">
            <textarea
              className="field-control min-h-28 resize-y"
              value={profile.arrivalState}
              onChange={(event) => updateField("arrivalState", event.target.value)}
              placeholder="Exact, softened, prepared, less reactive, more deliberate."
            />
          </Field>
          <Field label="What happens to you under pressure?">
            <textarea
              className="field-control min-h-28 resize-y"
              value={profile.pressurePattern}
              onChange={(event) => updateField("pressurePattern", event.target.value)}
              placeholder="Where your energy distorts when stakes rise."
            />
          </Field>
        </div>

        <Field label="Preferred voice">
          <VoiceSelector
            value={profile.preferredVoice}
            onChange={(voice) => updateField("preferredVoice", voice)}
          />
        </Field>

        <PremiumCard className="space-y-4 rounded-[1.4rem] bg-black/20 shadow-none">
          <div className="flex items-start gap-3">
            <KeyRound className="mt-1 text-oracle" size={18} />
            <div>
              <h2 className="text-lg font-medium text-bone">OpenAI key mode</h2>
              <p className="mt-1 text-sm leading-6 text-muted">
                Owner mode uses the Vercel deployment key. BYO keys in Shortcuts are
                convenient for prototyping, not the ideal consumer version.
              </p>
            </div>
          </div>
          <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm text-bone">
            <input
              type="checkbox"
              checked={profile.useOwnOpenAIKey}
              onChange={(event) =>
                updateField("useOwnOpenAIKey", event.target.checked)
              }
              className="h-4 w-4 accent-[#b7c7bd]"
            />
            Use my own OpenAI API key for prototype requests
          </label>
          {profile.useOwnOpenAIKey ? (
            <Field
              label="OpenAI API key"
              hint="Sent only when generating. Stored in localStorage only if you choose to remember it below."
            >
              <input
                className="field-control"
                type="password"
                value={openAIKey}
                onChange={(event) => setOpenAIKey(event.target.value)}
                placeholder="sk-..."
                autoComplete="off"
              />
            </Field>
          ) : null}
          {profile.useOwnOpenAIKey ? (
            <label className="flex min-h-12 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm text-bone">
              <input
                type="checkbox"
                checked={profile.rememberOpenAIKey}
                onChange={(event) =>
                  updateField("rememberOpenAIKey", event.target.checked)
                }
                className="h-4 w-4 accent-[#b7c7bd]"
              />
              Remember this key in this browser for prototype testing
            </label>
          ) : null}
        </PremiumCard>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={saveProfile}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-bone px-5 text-sm font-semibold text-graphite-950 transition hover:bg-white"
          >
            <Save size={16} />
            {saved ? "Saved" : "Save profile"}
          </button>
          <button
            type="button"
            onClick={exportProfileJson}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-5 text-sm font-semibold text-bone transition hover:bg-white/[0.1]"
          >
            <Download size={16} />
            Export profile JSON
          </button>
          <CopyButton text={shortcutPayload} label="Copy Shortcut payload" />
        </div>
      </PremiumCard>

      <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
        <PremiumCard>
          <p className="text-sm font-medium uppercase tracking-[0.22em] text-oracle">
            Stored locally
          </p>
          <p className="mt-4 text-2xl font-medium leading-tight text-bone">
            No Apple ID. No account login. No hidden credential handling.
          </p>
          <p className="mt-4 text-sm leading-6 text-muted">
            The profile is a prototype object in localStorage. Future consumer
            versions should use accounts, billing, encrypted storage, or app-owner
            billing instead of raw keys in Shortcuts.
          </p>
        </PremiumCard>
        <PremiumCard className="bg-black/25">
          <p className="text-sm font-medium text-bone">Payload preview</p>
          <pre className="mt-4 max-h-[32rem] overflow-auto rounded-3xl border border-white/10 bg-black/35 p-4 text-xs leading-5 text-muted">
            {shortcutPayload}
          </pre>
        </PremiumCard>
      </aside>
    </div>
  );
}
