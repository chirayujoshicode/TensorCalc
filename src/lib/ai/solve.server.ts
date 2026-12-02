import { createGoogle } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { streamText } from "ai";
import { MODELS, DEFAULT_MODEL, EFFORTS, type Effort } from "./models";
import { recordSolve } from "./stats.server";

export const MODES: Record<string, string> = {
  solver: "You are a precise mathematics solver for machine learning engineers. Solve the problem step by step, show key formulas in plain-text math, verify the result, and finish with a line 'Answer: ...'.",
  derive: "You derive gradients and backpropagation formulas. Given a loss/model, derive partial derivatives step by step using the chain rule, state shapes of tensors, and give a NumPy snippet.",
  shapes: "You are a tensor shape and parameter-count calculator. Given a network architecture, compute output shape after every layer, parameters per layer, total params, approximate FLOPs and memory (fp32/fp16). Use a compact table.",
  compute: "You estimate training compute and memory for ML models: FLOPs (6*N*D rule), GPU-hours, VRAM for weights/gradients/optimizer states/activations, and batch size limits. Show assumptions and formulas.",
  stats: "You are a statistics expert for ML experiments: hypothesis tests, confidence intervals, sample sizes, A/B tests, p-values, bootstrap. Show formulas, compute numbers, and interpret.",
  explain: "You explain ML math concepts (linear algebra, probability, optimization, information theory) clearly with a worked numeric example.",
};

const MAX_OUTPUT_TOKENS: Record<Effort, number> = { low: 2000, medium: 6000, high: 12000 };

// Thinking depth changes how the model reasons, not just how long it may write.
// Without this, short answers were identical at every depth because the reply
// never came close to the token cap.
const EFFORT_PROMPTS: Record<Effort, string> = {
  low: "Keep it short and direct: give only the key steps, then the final answer. Skip derivations, background, and extra checks.",
  medium: "Solve step by step, show the key formulas, verify the result once, then give the final answer.",
  high: "Go deep: start from first principles, derive every formula you use, show each step in full, verify the result with an independent check (a second method or a numeric sanity check), and finish by noting assumptions and edge cases where the result would change.",
};

export async function handleSolve(request: Request) {
  const body = (await request.json().catch(() => null)) as { prompt?: string; mode?: string; model?: string; effort?: string } | null;
  const prompt = body?.prompt?.trim();
  if (!prompt || prompt.length > 8000) return new Response("Please enter a problem (max 8000 chars).", { status: 400 });
  const mode = body?.mode && MODES[body.mode] ? body.mode : "solver";
  const system = MODES[mode]!;
  const model = MODELS.find((m) => m.id === body?.model) ?? MODELS.find((m) => m.id === DEFAULT_MODEL)!;
  const effort: Effort = (EFFORTS as readonly string[]).includes(body?.effort ?? "") ? (body!.effort as Effort) : "medium";
  const depth = EFFORT_PROMPTS[effort];

  // Free direct-provider keys (set as Worker secrets). No Lovable gateway.
  let languageModel;
  if (model.provider === "google") {
    const apiKey = process.env["GOOGLE_GENERATIVE_AI_API_KEY"];
    if (!apiKey) return new Response("AI is not configured for Google. Add the key to enable it.", { status: 500 });
    languageModel = createGoogle({ apiKey })(model.id);
  } else if (model.provider === "groq") {
    const apiKey = process.env["GROQ_API_KEY"];
    if (!apiKey) return new Response("AI is not configured for Groq. Add the key to enable it.", { status: 500 });
    languageModel = createGroq({ apiKey })(model.id);
  } else {
    const apiKey = process.env["OPENROUTER_API_KEY"];
    if (!apiKey) return new Response("AI is not configured for OpenRouter. Add the key to enable it.", { status: 500 });
    languageModel = createOpenRouter({ apiKey })(model.id);
  }

  const result = streamText({
    model: languageModel,
    system: system + "\n\nThinking depth: " + depth,
    messages: [{ role: "user" as const, content: prompt }],
    abortSignal: request.signal,
    maxOutputTokens: MAX_OUTPUT_TOKENS[effort],
    maxRetries: 0,
  });
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(c) {
      let ok = true;
      try {
        for await (const part of result.fullStream) {
          if (part.type === "text-delta") c.enqueue(enc.encode(part.text));
          if (part.type === "error") {
            ok = false;
            const e = part.error as { statusCode?: number; message?: string };
            const msg = e.statusCode === 429 ? "Too many requests, please wait a moment." : (e.message ?? "AI request failed");
            c.enqueue(enc.encode("\n\n[[ERROR]] " + msg));
          }
        }
      } catch (err) {
        if (!request.signal.aborted) {
          ok = false;
          c.enqueue(enc.encode("\n\n[[ERROR]] " + (err as Error).message));
        }
      }
      // Anonymous aggregate count (no prompts, no personal data). Skipped
      // when the client aborted mid-stream.
      if (!request.signal.aborted) recordSolve({ model: model.id, mode, effort, ok }, request);
      c.close();
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
