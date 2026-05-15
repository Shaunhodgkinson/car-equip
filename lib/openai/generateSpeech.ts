import type { SpeechCreateParams } from "openai/resources/audio/speech";
import { createOpenAIClient } from "./client";
import { withOpenAIRetry } from "./errors";
import type { Voice } from "@/lib/briefing/schema";

const DEFAULT_TTS_MODEL = "gpt-4o-mini-tts";

const speechInstructions =
  "Calm, restrained, intimate but not overfamiliar. Slightly cinematic. Avoid cheerful assistant energy. Give the words space.";

export async function generateSpeech(args: {
  apiKey: string;
  briefingText: string;
  voice: Voice;
}) {
  const client = createOpenAIClient(args.apiKey);
  const speech = await withOpenAIRetry(
    (signal) =>
      client.audio.speech.create(
        {
          model: process.env.OPENAI_TTS_MODEL?.trim() || DEFAULT_TTS_MODEL,
          voice: args.voice as SpeechCreateParams["voice"],
          input: args.briefingText,
          instructions: speechInstructions,
          response_format: "mp3",
        },
        { signal },
      ),
    { timeoutMs: 25_000 },
  );

  return speech.arrayBuffer();
}
