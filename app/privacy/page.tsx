import AppShell from "@/components/AppShell";
import PremiumCard from "@/components/PremiumCard";

const notes = [
  "No Apple ID username or password is requested.",
  "No Apple account login is automated.",
  "Profiles are stored locally in this browser for the MVP.",
  "Briefing generation sends profile and context to the backend only when you generate or when the Shortcut calls the endpoint.",
  "If a bring-your-own OpenAI key is used, it is sent to the backend only for that request and is not stored by the server.",
  "Do not include highly sensitive personal information in the profile during the MVP.",
  "Drive Oracle is not therapy, medical advice, or crisis support.",
  "Production should use encrypted storage, account billing, or app-owner billing rather than raw keys in Shortcuts.",
  "The app is audio-first and should not require reading while driving.",
  "If you are in immediate danger or crisis, contact local emergency support rather than relying on the app.",
];

export default function PrivacyPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-oracle">
          Privacy
        </p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight text-bone sm:text-6xl">
          Quiet by design.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
          Drive Oracle should feel private because the product is narrow, explicit,
          and honest about where information goes.
        </p>
        <PremiumCard className="mt-8">
          <ul className="space-y-4">
            {notes.map((note) => (
              <li
                key={note}
                className="rounded-3xl border border-white/10 bg-black/20 p-4 text-sm leading-6 text-muted"
              >
                {note}
              </li>
            ))}
          </ul>
        </PremiumCard>
      </div>
    </AppShell>
  );
}
