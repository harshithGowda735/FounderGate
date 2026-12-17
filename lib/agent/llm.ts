import { z } from "zod";
import type { TransparencyLedger } from "@/types/foundergate";

export type LlmUsage = { calls: number; promptTokens: number; completionTokens: number; totalTokens: number };
export class LlmError extends Error { constructor(public code: "401" | "404" | "429" | "timeout" | "invalid_json" | "configuration" | "provider", message: string) { super(message); } }
type Provider = "groq" | "gemini" | "ollama";

const provider = (process.env.LLM_PROVIDER ?? "groq") as Provider;
const defaults: Record<Provider, string> = { groq: "openai/gpt-oss-120b", gemini: "gemini-3.5-flash-lite", ollama: "gemma3" };

function jsonFromText(value: string) { const match = value.match(/\{[\s\S]*\}/); if (!match) throw new LlmError("invalid_json", "The language model did not return a JSON object."); try { return JSON.parse(match[0]) as unknown; } catch { throw new LlmError("invalid_json", "The language model returned malformed JSON."); } }
function statusError(status: number, providerName: string) { if (status === 401 || status === 403) return new LlmError("401", `${providerName} rejected the server credential (401/403).`); if (status === 404) return new LlmError("404", `${providerName} could not find the configured model (404).`); if (status === 429) return new LlmError("429", `${providerName} rate-limited the request (429).`); return new LlmError("provider", `${providerName} returned HTTP ${status}.`); }

async function callOnce(system: string, user: string) {
  const model = process.env.LLM_MODEL || defaults[provider];
  if (provider === "groq") {
    if (!process.env.GROQ_API_KEY) throw new LlmError("configuration", "GROQ_API_KEY is not configured for LLM_PROVIDER=groq.");
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", signal: AbortSignal.timeout(25_000), headers: { authorization: `Bearer ${process.env.GROQ_API_KEY}`, "content-type": "application/json" }, body: JSON.stringify({ model, temperature: 0, response_format: { type: "json_object" }, messages: [{ role: "system", content: system }, { role: "user", content: user }] }) });
    if (!response.ok) throw statusError(response.status, "Groq");
    const data = await response.json() as { choices?: Array<{ message?: { content?: string } }>; usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } };
    return { text: data.choices?.[0]?.message?.content ?? "", usage: { calls: 1, promptTokens: data.usage?.prompt_tokens ?? 0, completionTokens: data.usage?.completion_tokens ?? 0, totalTokens: data.usage?.total_tokens ?? 0 } };
  }
  if (provider === "gemini") {
    if (!process.env.GEMINI_API_KEY) throw new LlmError("configuration", "GEMINI_API_KEY is not configured for LLM_PROVIDER=gemini.");
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, { method: "POST", signal: AbortSignal.timeout(25_000), headers: { "content-type": "application/json" }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: user }] }], generationConfig: { temperature: 0, responseMimeType: "application/json" } }) });
    if (!response.ok) throw statusError(response.status, "Gemini");
    const data = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>; usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; totalTokenCount?: number } };
    return { text: data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "", usage: { calls: 1, promptTokens: data.usageMetadata?.promptTokenCount ?? 0, completionTokens: data.usageMetadata?.candidatesTokenCount ?? 0, totalTokens: data.usageMetadata?.totalTokenCount ?? 0 } };
  }
  if (provider !== "ollama") throw new LlmError("configuration", `Unsupported LLM_PROVIDER: ${provider}.`);
  const baseUrl = (process.env.OLLAMA_BASE_URL ?? "http://localhost:11434/api").replace(/\/$/, "");
  const response = await fetch(`${baseUrl}/chat`, { method: "POST", signal: AbortSignal.timeout(25_000), headers: { "content-type": "application/json" }, body: JSON.stringify({ model, stream: false, format: "json", options: { temperature: 0 }, messages: [{ role: "system", content: system }, { role: "user", content: user }] }) });
  if (!response.ok) throw statusError(response.status, "Ollama");
  const data = await response.json() as { message?: { content?: string }; prompt_eval_count?: number; eval_count?: number };
  const promptTokens = data.prompt_eval_count ?? 0; const completionTokens = data.eval_count ?? 0;
  return { text: data.message?.content ?? "", usage: { calls: 1, promptTokens, completionTokens, totalTokens: promptTokens + completionTokens } };
}

export async function callLlm<T>(system: string, user: string, schema: z.ZodType<T>): Promise<{ data: T; usage: LlmUsage }> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const result = await callOnce(system, user);
      const data = schema.parse(jsonFromText(result.text));
      return { data, usage: result.usage };
    } catch (error) {
      lastError = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError") ? new LlmError("timeout", "The language model request timed out after 25 seconds.") : error;
      if (lastError instanceof LlmError && ["timeout", "429"].includes(lastError.code) && attempt === 1) throw lastError;
      if (error instanceof LlmError && ["401", "404", "configuration", "invalid_json"].includes(error.code)) throw error;
      if (attempt === 0) {
        if (lastError instanceof LlmError && lastError.code === "429") await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
    }
  }
  if (lastError instanceof Error) throw lastError;
  throw new LlmError("provider", "The language model request failed.");
}

export function llmConfig() {
  const model = process.env.LLM_MODEL || defaults[provider];
  const licenceType: TransparencyLedger["licenceType"] = provider === "gemini" ? "proprietary" : "open-weight";
  return { provider, model, licenceType, plan: process.env.LLM_PLAN?.trim() || "not configured" };
}
