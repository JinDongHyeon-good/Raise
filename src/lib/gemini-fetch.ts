import { AiHardLimitError, takeAi } from "@/lib/ai-hard-limit";
import { getGoogleAccessToken, getServiceAccountProjectId } from "@/lib/google-service-account";

const RETRYABLE_HTTP_STATUS = new Set([408, 429, 500, 502, 503, 504]);
const VERTEX_SCOPE = "https://www.googleapis.com/auth/cloud-platform";

/** Vertex AI generateContent 엔드포인트 (서비스 계정 = GOOGLE_SERVICE_ACCOUNT_CREDENTIALS) */
export function getVertexGeminiUrl(model: string) {
  const location = process.env.GOOGLE_VERTEX_LOCATION?.trim() || "global";
  const host = location === "global" ? "aiplatform.googleapis.com" : `${location}-aiplatform.googleapis.com`;
  const project = getServiceAccountProjectId();
  return `https://${host}/v1/projects/${project}/locations/${location}/publishers/google/models/${model}:generateContent`;
}

/**
 * Gemini 호출 헤더. 호출할 때마다(재시도 포함) 새로 불러야 한다 — 여기서 총량 한도를 하나씩 쓴다.
 * 모든 Gemini 호출이 이 헤더를 거치므로 한도를 건너뛰는 경로가 없다. 한도에 닿으면 AiHardLimitError
 */
export async function getVertexGeminiHeaders(): Promise<Record<string, string>> {
  if (!(await takeAi("gemini_call"))) throw new AiHardLimitError("AI 호출 총량 한도에 닿았습니다.");
  const token = await getGoogleAccessToken(VERTEX_SCOPE);
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

/** 서비스 계정 env가 있는지 (라우트에서 500 응답용) */
export function isVertexGeminiConfigured() {
  return Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_CREDENTIALS?.trim());
}

export type GeminiGenerateResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  error?: { message?: string; status?: string };
};

export type GeminiCallResult =
  | {
      ok: true;
      response: Response;
      data: GeminiGenerateResponse;
      text: string;
      finishReason?: string;
    }
  | {
      ok: false;
      response: Response;
      data: GeminiGenerateResponse;
      text: string;
      finishReason?: string;
      error: string;
      retryable: boolean;
    };

export function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function isRetryableGeminiError(status: number, message: string) {
  if (RETRYABLE_HTTP_STATUS.has(status)) return true;
  const lower = message.toLowerCase();
  return (
    lower.includes("resource_exhausted") ||
    lower.includes("quota exceeded") ||
    lower.includes("rate limit") ||
    lower.includes("overloaded") ||
    lower.includes("unavailable") ||
    lower.includes("deadline") ||
    lower.includes("timeout")
  );
}

export function parseRetryAfterSeconds(message: string) {
  const match = message.match(/retry in\s+([0-9.]+)s/i);
  if (!match) return null;
  const seconds = Math.ceil(Number(match[1]));
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

export async function fetchWithTimeout(input: string, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

export async function callGeminiGenerateContent(options: {
  model: string;
  prompt: string;
  timeoutMs: number;
  maxOutputTokens: number;
  temperature?: number;
  topP?: number;
  maxHttpRetries?: number;
  /** Absolute Date.now()-style timestamp all internal retries/backoffs must finish before. */
  deadlineAt?: number;
}): Promise<GeminiCallResult> {
  const {
    model,
    prompt,
    timeoutMs,
    maxOutputTokens,
    temperature = 0.6,
    topP = 0.92,
    maxHttpRetries = 2,
    deadlineAt,
  } = options;

  const url = getVertexGeminiUrl(model);
  const body = JSON.stringify({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      temperature,
      topP,
      maxOutputTokens,
    },
  });

  let lastError = "AI 리딩 요청에 실패했습니다.";
  const MIN_ATTEMPT_MS = 1_000;

  for (let retry = 0; retry <= maxHttpRetries; retry += 1) {
    const remainingMs = deadlineAt !== undefined ? deadlineAt - Date.now() : Infinity;
    if (remainingMs < MIN_ATTEMPT_MS) {
      return {
        ok: false,
        response: new Response(null, { status: 504 }),
        data: {},
        text: "",
        error: lastError,
        retryable: false,
      };
    }

    if (retry > 0) {
      const backoffMs = Math.min(Math.min(1500 * 2 ** (retry - 1), 6000), remainingMs - MIN_ATTEMPT_MS);
      if (backoffMs > 0) await sleep(backoffMs);
    }

    const attemptRemainingMs = deadlineAt !== undefined ? deadlineAt - Date.now() : Infinity;
    const attemptTimeoutMs = Math.max(MIN_ATTEMPT_MS, Math.min(timeoutMs, attemptRemainingMs));

    try {
      const response = await fetchWithTimeout(
        url,
        {
          method: "POST",
          headers: await getVertexGeminiHeaders(),
          body,
        },
        attemptTimeoutMs,
      );

      const data = (await response.json()) as GeminiGenerateResponse;
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
      const finishReason = data.candidates?.[0]?.finishReason;

      if (!response.ok) {
        const message = data.error?.message || "AI 리딩 요청에 실패했습니다.";
        lastError = message;
        const retryable = isRetryableGeminiError(response.status, message);
        const hasBudgetLeft = deadlineAt === undefined || deadlineAt - Date.now() >= MIN_ATTEMPT_MS;
        if (retry < maxHttpRetries && retryable && hasBudgetLeft) {
          continue;
        }
        return {
          ok: false,
          response,
          data,
          text,
          finishReason,
          error: message,
          retryable,
        };
      }

      return { ok: true, response, data, text, finishReason };
    } catch (error) {
      if (error instanceof AiHardLimitError) throw error; // 다시 해도 같다
      const isAbort = error instanceof Error && error.name === "AbortError";
      lastError = isAbort ? "AI 응답 시간이 초과되었습니다." : "AI 서버와 통신하지 못했습니다.";
      const hasBudgetLeft = deadlineAt === undefined || deadlineAt - Date.now() >= MIN_ATTEMPT_MS;
      if (retry < maxHttpRetries && hasBudgetLeft) {
        continue;
      }
      throw error;
    }
  }

  return {
    ok: false,
    response: new Response(null, { status: 502 }),
    data: {},
    text: "",
    error: lastError,
    retryable: true,
  };
}

export type VertexPart =
  | { text: string }
  | { fileData: { fileUri: string; mimeType: string }; videoMetadata?: { startOffset?: string; endOffset?: string } };

/**
 * Vertex Gemini 1회 호출 → 텍스트(또는 JSON 문자열). 재시도 없음 — 호출하는 쪽에서 결정.
 * temperature 0 고정: 요약·받아쓰기에서 창작을 줄이기 위함.
 */
export async function vertexGenerate(options: {
  model: string;
  parts: VertexPart[];
  responseSchema?: Record<string, unknown>;
  timeoutMs: number;
  mediaResolution?: "MEDIA_RESOLUTION_LOW" | "MEDIA_RESOLUTION_MEDIUM";
  thinkingLevel?: "LOW" | "MEDIUM" | "HIGH";
  maxOutputTokens?: number;
}): Promise<{ text: string; finishReason?: string }> {
  const generationConfig: Record<string, unknown> = {
    temperature: 0,
    maxOutputTokens: options.maxOutputTokens ?? 8192,
  };
  if (options.responseSchema) {
    generationConfig.responseMimeType = "application/json";
    generationConfig.responseSchema = options.responseSchema;
  }
  if (options.mediaResolution) generationConfig.mediaResolution = options.mediaResolution;
  if (options.thinkingLevel) generationConfig.thinkingConfig = { thinkingLevel: options.thinkingLevel };

  const response = await fetchWithTimeout(
    getVertexGeminiUrl(options.model),
    {
      method: "POST",
      headers: await getVertexGeminiHeaders(),
      body: JSON.stringify({ contents: [{ role: "user", parts: options.parts }], generationConfig }),
    },
    options.timeoutMs,
  );
  const data = (await response.json()) as GeminiGenerateResponse;
  if (!response.ok) throw new Error(data.error?.message || `Gemini 요청 실패 (${response.status})`);
  const candidate = data.candidates?.[0];
  const text = (candidate?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  return { text, finishReason: candidate?.finishReason };
}
