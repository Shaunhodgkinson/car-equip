"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AudioLines,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  KeyRound,
  Server,
  Smartphone,
} from "lucide-react";
import CopyButton from "@/components/CopyButton";
import PremiumCard from "@/components/PremiumCard";
import {
  createShortcutPayload,
  defaultProfile,
  type ProfileFormState,
} from "@/lib/briefing/clientProfile";
import { PROFILE_STORAGE_KEY } from "@/lib/utils";

type KeyMode = "owner" | "byo";

const steps = [
  "Open Shortcuts on the iPhone.",
  "Tap Automation, then create a new Personal Automation.",
  "Choose CarPlay, then When CarPlay Connects.",
  "Choose Run Immediately if the option appears.",
  "Add Wait and set it to 2 or 3 seconds.",
  "Add Get Contents of URL.",
  "Paste the text-mode endpoint as the URL.",
  "Set Method to POST.",
  "Add the headers shown on this page.",
  "Set Request Body to JSON and paste the body shown on this page.",
  "Add Speak Text.",
  "Set Speak Text to speak the Contents of URL result.",
];

const simpleSteps = [
  "Install the starter Shortcut if your beta link is configured.",
  "Paste the endpoint, headers, and body from the cards on this page.",
  "Connect to CarPlay and listen. You should not need to read anything while driving.",
];

const troubleshooting = [
  "No sound: open the automation and confirm Speak Text is using Contents of URL.",
  "401 error: the Shortcut token does not match DRIVE_ORACLE_SHORTCUT_SECRET.",
  "400 audio error: use Speak Text first. OpenAI audio is the experimental path.",
  "Nothing runs: confirm the automation is set to Run Immediately.",
];

function shellQuoteJson(json: string) {
  return json.replace(/'/g, "'\"'\"'");
}

export default function ShortcutSetupGuide() {
  const [profile, setProfile] = useState<ProfileFormState>(defaultProfile);
  const [origin, setOrigin] = useState(
    process.env.NEXT_PUBLIC_APP_URL || "https://YOUR-VERCEL-DOMAIN.com",
  );
  const [keyMode, setKeyMode] = useState<KeyMode>("owner");
  const shortcutInstallUrl = process.env.NEXT_PUBLIC_SHORTCUT_INSTALL_URL || "";

  useEffect(() => {
    const storedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (storedProfile) {
      try {
        setProfile({ ...defaultProfile, ...JSON.parse(storedProfile) });
      } catch {
        setProfile(defaultProfile);
      }
    }

    if (!process.env.NEXT_PUBLIC_APP_URL && window.location.origin) {
      setOrigin(window.location.origin);
    }
  }, []);

  const jsonEndpoint = `${origin.replace(/\/$/, "")}/api/briefing/text`;
  const textEndpoint = `${origin.replace(/\/$/, "")}/api/briefing/text?format=text`;
  const audioEndpoint = `${origin.replace(/\/$/, "")}/api/briefing/audio`;
  const payload = useMemo(
    () => JSON.stringify(createShortcutPayload(profile), null, 2),
    [profile],
  );
  const shortcutSequence = useMemo(
    () => steps.map((step, index) => `${index + 1}. ${step}`).join("\n"),
    [],
  );
  const headers = useMemo(
    () =>
      JSON.stringify(
        keyMode === "byo"
          ? {
              "Content-Type": "application/json",
              Authorization: "Bearer YOUR_OPENAI_API_KEY",
            }
          : {
              "Content-Type": "application/json",
              "X-Drive-Oracle-Token": "YOUR_SHORTCUT_SECRET",
            },
        null,
        2,
      ),
    [keyMode],
  );
  const curl = useMemo(() => {
    const auth =
      keyMode === "byo"
        ? " \\\n  -H 'Authorization: Bearer YOUR_OPENAI_API_KEY'"
        : " \\\n  -H 'X-Drive-Oracle-Token: YOUR_SHORTCUT_SECRET'";
    return `curl -X POST '${textEndpoint}' \\\n  -H 'Content-Type: application/json'${auth} \\\n  --data '${shellQuoteJson(payload)}'`;
  }, [keyMode, payload, textEndpoint]);
  const setupPack = useMemo(
    () =>
      [
        "Drive Oracle Shortcut Setup",
        "",
        "Use this endpoint:",
        textEndpoint,
        "",
        "Headers:",
        headers,
        "",
        "Body:",
        payload,
        "",
        "Shortcut steps:",
        shortcutSequence,
      ].join("\n"),
    [headers, payload, shortcutSequence, textEndpoint],
  );
  const actionRows = useMemo(
    () => [
      {
        action: "Wait",
        field: "Seconds",
        value: "2 or 3",
      },
      {
        action: "Get Contents of URL",
        field: "URL",
        value: textEndpoint,
      },
      {
        action: "Get Contents of URL",
        field: "Method",
        value: "POST",
      },
      {
        action: "Get Contents of URL",
        field: "Headers",
        value:
          keyMode === "owner"
            ? "Content-Type + X-Drive-Oracle-Token"
            : "Content-Type + Authorization",
      },
      {
        action: "Get Contents of URL",
        field: "Request Body",
        value: "JSON",
      },
      {
        action: "Speak Text",
        field: "Text",
        value: "Contents of URL",
      },
    ],
    [keyMode, textEndpoint],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[0.74fr_0.56fr]">
      <PremiumCard className="space-y-7">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-oracle">
            Shortcut
          </p>
          <h1 className="mt-3 text-4xl font-medium tracking-tight text-bone sm:text-5xl">
            Set it up without becoming a developer.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
            Drive Oracle works through Apple Shortcuts. The web app cannot edit your
            Shortcuts account or ask for Apple ID credentials. It can give you a
            starter install link and exact values to paste.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <PremiumCard className="rounded-[1.4rem] bg-black/20 shadow-none">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-1 text-oracle" size={19} />
              <div>
                <h2 className="text-xl font-medium text-bone">Simplest path</h2>
                <ol className="mt-4 space-y-3">
                  {simpleSteps.map((step, index) => (
                    <li key={step} className="flex gap-3 text-sm leading-6 text-muted">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/[0.07] text-xs text-bone">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </PremiumCard>

          <PremiumCard className="rounded-[1.4rem] bg-black/20 shadow-none">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-medium text-bone">
                  Starter Shortcut install
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Best beta UX: share a starter Shortcut once from an iPhone, set
                  NEXT_PUBLIC_SHORTCUT_INSTALL_URL, then this button opens Apple&apos;s
                  own import screen.
                </p>
              </div>
              {shortcutInstallUrl ? (
                <a
                  href={shortcutInstallUrl}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-bone px-4 text-sm font-semibold text-graphite-950 transition hover:bg-white"
                >
                  Install starter
                  <ExternalLink size={16} />
                </a>
              ) : (
                <a
                  href="shortcuts://"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-4 text-sm font-semibold text-bone transition hover:bg-white/[0.1]"
                >
                  Open Shortcuts
                  <ExternalLink size={16} />
                </a>
              )}
            </div>
            {!shortcutInstallUrl ? (
              <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm leading-6 text-muted">
                No starter link is configured yet, so use the manual setup below.
              </p>
            ) : null}
          </PremiumCard>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setKeyMode("owner")}
            className={`min-h-20 rounded-3xl border p-4 text-left transition ${
              keyMode === "owner"
                ? "border-oracle/50 bg-oracle/[0.12]"
                : "border-white/10 bg-white/[0.045] hover:bg-white/[0.075]"
            }`}
          >
            <Server className="mb-3 text-oracle" size={18} />
            <span className="block font-medium text-bone">Owner mode</span>
            <span className="mt-1 block text-sm leading-5 text-muted">
              Vercel uses OPENAI_API_KEY. Protect it with a Shortcut token.
            </span>
          </button>
          <button
            type="button"
            onClick={() => setKeyMode("byo")}
            className={`min-h-20 rounded-3xl border p-4 text-left transition ${
              keyMode === "byo"
                ? "border-oracle/50 bg-oracle/[0.12]"
                : "border-white/10 bg-white/[0.045] hover:bg-white/[0.075]"
            }`}
          >
            <KeyRound className="mb-3 text-oracle" size={18} />
            <span className="block font-medium text-bone">BYO key prototype</span>
            <span className="mt-1 block text-sm leading-5 text-muted">
              Add Authorization only if you are testing with your own key.
            </span>
          </button>
        </div>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Smartphone className="text-oracle" size={19} />
            <h2 className="text-2xl font-medium text-bone">Manual setup</h2>
            <CopyButton text={shortcutSequence} label="Copy steps" />
          </div>
          <ol className="space-y-3">
            {steps.map((step, index) => (
              <li
                key={step}
                className="flex gap-3 rounded-3xl border border-white/10 bg-black/20 p-4 text-sm leading-6 text-muted"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/[0.07] text-xs text-bone">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <ClipboardList className="text-oracle" size={19} />
            <h2 className="text-2xl font-medium text-bone">Paste map</h2>
            <CopyButton text={setupPack} label="Copy setup pack" />
          </div>
          <div className="overflow-hidden rounded-[1.4rem] border border-white/10 bg-black/20">
            <div className="grid grid-cols-[1fr_0.8fr_1.2fr] border-b border-white/10 bg-white/[0.035] px-4 py-3 text-xs font-medium uppercase tracking-[0.18em] text-oracle">
              <span>Action</span>
              <span>Field</span>
              <span>Value</span>
            </div>
            {actionRows.map((row) => (
              <div
                key={`${row.action}-${row.field}`}
                className="grid grid-cols-[1fr_0.8fr_1.2fr] gap-3 border-b border-white/10 px-4 py-4 text-sm leading-6 text-muted last:border-b-0"
              >
                <span className="text-bone">{row.action}</span>
                <span>{row.field}</span>
                <span className="break-words">{row.value}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <PremiumCard className="rounded-[1.4rem] bg-black/20 shadow-none">
            <h3 className="font-medium text-bone">Recommended MVP route</h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              Use format=text and send the returned plain text straight to Speak
              Text. No dictionary parsing needed.
            </p>
          </PremiumCard>
          <PremiumCard className="rounded-[1.4rem] bg-black/20 shadow-none">
            <h3 className="font-medium text-bone">Advanced and experimental</h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              JSON mode is useful for debugging. OpenAI TTS returns audio/mpeg,
              but Shortcut audio handling needs on-device testing.
            </p>
          </PremiumCard>
        </div>

        <PremiumCard className="rounded-[1.4rem] bg-black/20 shadow-none">
          <h3 className="font-medium text-bone">If it does not work</h3>
          <ul className="mt-3 space-y-2">
            {troubleshooting.map((item) => (
              <li key={item} className="text-sm leading-6 text-muted">
                {item}
              </li>
            ))}
          </ul>
        </PremiumCard>
      </PremiumCard>

      <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
        <PremiumCard className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-bone">Endpoint URL text mode</h2>
            <CopyButton text={textEndpoint} label="Copy" />
          </div>
          <pre className="overflow-auto rounded-3xl border border-white/10 bg-black/35 p-4 text-xs leading-5 text-muted">
            {textEndpoint}
          </pre>
        </PremiumCard>

        <PremiumCard className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-bone">Endpoint URL JSON mode</h2>
            <CopyButton text={jsonEndpoint} label="Copy" />
          </div>
          <pre className="overflow-auto rounded-3xl border border-white/10 bg-black/35 p-4 text-xs leading-5 text-muted">
            {jsonEndpoint}
          </pre>
        </PremiumCard>

        <PremiumCard className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-bone">Required headers</h2>
            <CopyButton text={headers} label="Copy" />
          </div>
          <p className="text-sm leading-6 text-muted">
            Use the token placeholder for owner mode. The app never shows the real
            secret.
          </p>
          <pre className="overflow-auto rounded-3xl border border-white/10 bg-black/35 p-4 text-xs leading-5 text-muted">
            {headers}
          </pre>
        </PremiumCard>

        <PremiumCard className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-bone">JSON body</h2>
            <CopyButton text={payload} label="Copy" />
          </div>
          <pre className="max-h-[24rem] overflow-auto rounded-3xl border border-white/10 bg-black/35 p-4 text-xs leading-5 text-muted">
            {payload}
          </pre>
        </PremiumCard>

        <PremiumCard className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-medium text-bone">curl test</h2>
            <CopyButton text={curl} label="Copy" />
          </div>
          <pre className="max-h-[22rem] overflow-auto rounded-3xl border border-white/10 bg-black/35 p-4 text-xs leading-5 text-muted">
            {curl}
          </pre>
        </PremiumCard>

        <PremiumCard className="space-y-4">
          <div className="flex items-center gap-2 text-oracle">
            <AudioLines size={17} />
            <span className="text-sm font-medium uppercase tracking-[0.2em]">
              Audio endpoint
            </span>
          </div>
          <p className="text-sm leading-6 text-muted">
            Experimental TTS endpoint:
          </p>
          <pre className="overflow-auto rounded-3xl border border-white/10 bg-black/35 p-4 text-xs leading-5 text-muted">
            {audioEndpoint}
          </pre>
        </PremiumCard>
      </aside>
    </div>
  );
}
