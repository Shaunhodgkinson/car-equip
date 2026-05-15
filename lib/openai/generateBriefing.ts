import type OpenAI from "openai";
import { estimateDurationSeconds } from "@/lib/briefing/estimateDuration";
import {
  buildBriefingSystemPrompt,
  buildBriefingUserPrompt,
} from "@/lib/briefing/prompt";
import { assessBriefingQuality, cleanBriefingText } from "@/lib/briefing/quality";
import {
  briefingOutputSchema,
  type BriefingContext,
  type BriefingOutput,
  type BriefingProfile,
} from "@/lib/briefing/schema";
import { createOpenAIClient } from "./client";
import { withOpenAIRetry } from "./errors";

const DEFAULT_TEXT_MODEL = "gpt-5.4-mini";

const responseFormat = {
  type: "json_schema" as const,
  name: "drive_oracle_briefing",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["title", "briefingText", "voiceDirection"],
    properties: {
      title: {
        type: "string",
        minLength: 1,
        maxLength: 90,
      },
      briefingText: {
        type: "string",
        minLength: 1,
        maxLength: 1800,
      },
      voiceDirection: {
        type: "string",
        minLength: 1,
        maxLength: 300,
      },
    },
  },
};

const tokenBudgetByLength: Record<BriefingProfile["briefingLength"], number> = {
  "30": 260,
  "60": 420,
  "90": 620,
};

function stripCodeFence(text: string) {
  return text
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
}

function parseBriefingJson(text: string): Omit<BriefingOutput, "estimatedDurationSeconds" | "mock"> {
  try {
    const parsed = JSON.parse(stripCodeFence(text));
    return briefingOutputSchema
      .omit({ estimatedDurationSeconds: true, mock: true })
      .parse(parsed);
  } catch {
    return {
      briefingText: stripCodeFence(text).slice(0, 1800),
      title: "Drive Briefing",
      voiceDirection: "Calm, restrained, precise. Leave space between the sentences.",
    };
  }
}

function supportsReasoningEffort(model: string) {
  return /^(gpt-5|o\d|o-|o1|o3|o4)/i.test(model);
}

async function createResponseText(
  client: OpenAI,
  profile: BriefingProfile,
  context: BriefingContext,
  signal: AbortSignal,
  revisionBrief?: string,
  qualityIssues?: string[],
) {
  const systemPrompt = buildBriefingSystemPrompt();
  const input = revisionBrief
    ? [
        "Rewrite the briefing below so it keeps the same intent but removes the quality issues.",
        "Keep it restrained, specific, and safe to hear while driving.",
        qualityIssues?.length ? `Quality issues: ${qualityIssues.join(", ")}` : "",
        "Return only the same JSON schema.",
        "",
        revisionBrief,
      ].join("\n")
    : buildBriefingUserPrompt(profile, context);
  const model = process.env.OPENAI_TEXT_MODEL?.trim() || DEFAULT_TEXT_MODEL;
  const responseParams: Parameters<typeof client.responses.create>[0] = {
    model,
    input,
    instructions: systemPrompt,
    max_output_tokens: tokenBudgetByLength[profile.briefingLength],
    store: false,
    stream: false,
    text: {
      format: responseFormat,
    },
  };

  if (supportsReasoningEffort(model)) {
    responseParams.reasoning = { effort: "low" };
  }

  const response = await client.responses.create(responseParams, { signal });

  return "output_text" in response ? response.output_text : "";
}

export async function generateBriefing(args: {
  apiKey: string;
  profile: BriefingProfile;
  context: BriefingContext;
}): Promise<BriefingOutput> {
  const client = createOpenAIClient(args.apiKey);
  let rawText = await withOpenAIRetry(
    (signal) => createResponseText(client, args.profile, args.context, signal),
    { timeoutMs: 20_000 },
  );
  let parsed = parseBriefingJson(rawText);
  let quality = assessBriefingQuality(parsed.briefingText, args.profile);

  if (!quality.ok) {
    rawText = await withOpenAIRetry(
      (signal) =>
        createResponseText(
          client,
          args.profile,
          args.context,
          signal,
          rawText,
          quality.issues.map((issue) => `${issue.code}:${issue.match}`),
        ),
      { timeoutMs: 20_000 },
    );
    parsed = parseBriefingJson(rawText);
    quality = assessBriefingQuality(parsed.briefingText, args.profile);
  }

  const briefingText = quality.ok
    ? parsed.briefingText
    : cleanBriefingText(parsed.briefingText, args.profile);

  return briefingOutputSchema.parse({
    ...parsed,
    briefingText,
    estimatedDurationSeconds: estimateDurationSeconds(briefingText),
    mock: false,
  });
}
