export type Provider = "google" | "groq" | "openrouter";
export type ModelOption = { id: string; label: string; provider: Provider; note: string };

export const MODELS: ModelOption[] = [
  { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash", provider: "google", note: "Balanced" },
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite", provider: "google", note: "Fast & cheap" },
  { id: "openai/gpt-oss-120b", label: "GPT-OSS 120B", provider: "groq", note: "Default · strongest reasoning" },
  { id: "openai/gpt-oss-20b", label: "GPT-OSS 20B", provider: "groq", note: "Fast" },
  { id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free", label: "Nemotron 3 Nano Reasoning", provider: "openrouter", note: "Deep reasoning" },
];
export const DEFAULT_MODEL = "openai/gpt-oss-120b";
export const EFFORTS = ["low", "medium", "high"] as const;
export type Effort = (typeof EFFORTS)[number];
