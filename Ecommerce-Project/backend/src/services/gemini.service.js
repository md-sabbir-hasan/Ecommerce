// src/services/gemini.service.js — Official Google Gemini SDK (@google/genai) wrapper
import { GoogleGenAI, Type } from '@google/genai';
import { AppError } from '../utils/AppError.js';
import logger from '../utils/logger.js';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

export const SUPPORTED_GEMINI_MODELS = [
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash',
    description: 'High-intelligence Flash model optimized for fast, structured landing page generation.',
    tier: 'recommended',
  },
  {
    id: 'gemini-3.6-flash',
    label: 'Gemini 3.6 Flash',
    description: 'Stable Flash model; good fallback when 3.8 Flash is busy.',
    tier: 'balanced',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite',
    description: 'Low-latency, cost-effective multimodal model for quick edits and section rewrites.',
    tier: 'fast',
  },
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    description: 'Fast, efficient Gemini 4 model for everyday structured generation.',
    tier: 'balanced',
  },
  {
    id: 'gemini-4-argon',
    label: 'Gemini 4 Argon',
    description: 'Efficient frontier reasoning model with lower token spend.',
    tier: 'balanced',
  },
  {
    id: 'gemini-4-neon',
    label: 'Gemini 4 Neon',
    description: 'Frontier-level intelligence for complex multimodal design analysis.',
    tier: 'pro',
  },
  {
    id: 'gemini-4-carbon',
    label: 'Gemini 4 Carbon',
    description: 'Strongest reasoning model for complex copywriting and layout strategy.',
    tier: 'pro',
  },
];

const DEFAULT_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 60000;
const TEST_TIMEOUT_MS = 25000;

export { Type as GeminiSchemaType };

/** Redact API keys if an upstream error message accidentally echoes one. */
function redactSensitive(text, apiKey) {
  let out = String(text || 'Unknown error');
  if (apiKey && out.includes(apiKey)) {
    out = out.split(apiKey).join('[REDACTED]');
  }
  out = out.replace(/AIza[0-9A-Za-z_-]{15,}/g, '[REDACTED_KEY]');
  return out;
}

function createClient(apiKey) {
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    throw new AppError('Gemini API key is not configured. Please add it in AI Settings.', 400);
  }
  return new GoogleGenAI({ apiKey: apiKey.trim() });
}

async function withTimeout(promiseFactory, timeoutMs, controller) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      if (controller) {
        try {
          controller.abort();
        } catch {
          // ignore abort errors
        }
      }
      reject(new AppError('Gemini API request timed out. Please try again.', 504));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promiseFactory(), timeoutPromise]);
  } finally {
    clearTimeout(timer);
  }
}

function isRetryableStatus(err) {
  const status = err?.status || err?.statusCode;
  const msg = String(err?.message || '').toUpperCase();
  return status === 429 || status === 503 || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('UNAVAILABLE');
}

function mapGeminiError(err, apiKey) {
  if (err instanceof AppError) return err;

  const status = Number(err?.status || err?.statusCode || 0);
  const rawMessage = redactSensitive(err?.message || '', apiKey);
  const upper = rawMessage.toUpperCase();

  if (
    upper.includes('API_KEY_INVALID') ||
    upper.includes('API KEY NOT VALID') ||
    upper.includes('INVALID_API_KEY')
  ) {
    return new AppError('Invalid Gemini API key. Please verify your key in AI Settings.', 400);
  }

  if (status === 401 || status === 403 || upper.includes('PERMISSION_DENIED') || upper.includes('UNAUTHENTICATED')) {
    return new AppError('Gemini API authentication failed or the key lacks required permissions.', 401);
  }

  if (status === 404 || upper.includes('NOT_FOUND') || upper.includes('IS NOT FOUND FOR API VERSION')) {
    return new AppError('Selected Gemini model is unavailable or not supported for this API key.', 400);
  }

  if (status === 429 || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('RATE LIMIT') || upper.includes('QUOTA')) {
    return new AppError('Gemini API rate limit or quota exceeded. Please wait a moment and try again.', 429);
  }

  if (status === 503 || status === 504 || upper.includes('DEADLINE_EXCEEDED') || upper.includes('UNAVAILABLE')) {
    logger.warn('[Gemini] 503/UNAVAILABLE:', rawMessage.slice(0, 300));
    return new AppError(
      `Gemini service is temporarily unavailable (model busy/overloaded). Try again, or switch to another model like Gemini 3.6 Flash. Details: ${rawMessage.slice(0, 120)}`,
      503
    );
  }

  if (upper.includes('SAFETY') || upper.includes('BLOCKED')) {
    return new AppError('Gemini blocked the response due to content safety filters.', 422);
  }

  logger.warn('[Gemini] Upstream error:', status || 'unknown', rawMessage.slice(0, 300));
  return new AppError(`Gemini request failed: ${rawMessage.slice(0, 200)}`, 502);
}

async function executeWithResilience(fn, { apiKey, timeoutMs = DEFAULT_TIMEOUT_MS, maxRetries = 2 } = {}) {
  let attempt = 0;
  while (true) {
    const controller = new AbortController();
    try {
      return await withTimeout(() => fn(controller.signal), timeoutMs, controller);
    } catch (err) {
      if (err instanceof AppError && err.statusCode === 504) {
        throw err;
      }
      if (attempt < maxRetries && isRetryableStatus(err)) {
        attempt += 1;
        const delayMs = 750 * attempt;
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw mapGeminiError(err, apiKey);
    }
  }
}

function buildMultimodalContents(prompt, images = []) {
  const parts = [];
  for (const img of images) {
    if (img?.base64 && img?.mimeType) {
      parts.push({
        inlineData: {
          mimeType: img.mimeType,
          data: img.base64,
        },
      });
    }
  }
  parts.push({ text: prompt });
  return parts;
}

function extractText(response) {
  const text = typeof response?.text === 'string' ? response.text : '';
  if (!text.trim()) {
    const finishReason = response?.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== 'STOP') {
      throw new AppError(`Gemini did not complete generation (reason: ${finishReason}).`, 422);
    }
    throw new AppError('Gemini returned an empty response.', 502);
  }
  return text.trim();
}

function parseJsonSafe(rawText) {
  let cleaned = rawText.trim();
  // Strip accidental markdown code fences if a model emits them
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AppError('Gemini returned malformed JSON output. Please try again.', 502);
  }
}

/**
 * Lightweight connectivity and credential check against the Gemini API.
 */
export async function testConnection({ apiKey, model = DEFAULT_GEMINI_MODEL }) {
  const ai = createClient(apiKey);
  const startedAt = Date.now();

  const response = await executeWithResilience(
    () =>
      ai.models.generateContent({
        model,
        contents: 'Reply with exactly: OK',
        config: {
          temperature: 0,
          maxOutputTokens: 16,
        },
      }),
    { apiKey, timeoutMs: TEST_TIMEOUT_MS, maxRetries: 2 }
  );

  const reply = extractText(response);
  return {
    ok: true,
    model,
    latencyMs: Date.now() - startedAt,
    reply: reply.slice(0, 40),
  };
}

/**
 * Plain text generation.
 */
export async function generateText({
  apiKey,
  model = DEFAULT_GEMINI_MODEL,
  systemInstruction,
  prompt,
  temperature = 0.7,
  maxOutputTokens = 2048,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  const ai = createClient(apiKey);
  const response = await executeWithResilience(
    () =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          ...(systemInstruction ? { systemInstruction } : {}),
          temperature,
          maxOutputTokens,
        },
      }),
    { apiKey, timeoutMs }
  );

  return {
    text: extractText(response),
    model,
    usage: response?.usageMetadata || null,
  };
}

/**
 * Image understanding (single image + prompt, optional structured output).
 */
export async function analyzeImage({
  apiKey,
  model = DEFAULT_GEMINI_MODEL,
  image,
  prompt,
  systemInstruction,
  responseSchema,
  temperature = 0.3,
  maxOutputTokens = 2048,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  if (!image?.base64 || !image?.mimeType) {
    throw new AppError('A valid image payload is required for image analysis.', 400);
  }

  const ai = createClient(apiKey);
  const config = {
    ...(systemInstruction ? { systemInstruction } : {}),
    temperature,
    maxOutputTokens,
  };

  if (responseSchema) {
    config.responseMimeType = 'application/json';
    config.responseSchema = responseSchema;
  }

  const response = await executeWithResilience(
    () =>
      ai.models.generateContent({
        model,
        contents: buildMultimodalContents(prompt, [image]),
        config,
      }),
    { apiKey, timeoutMs }
  );

  const text = extractText(response);
  return {
    data: responseSchema ? parseJsonSafe(text) : text,
    model,
    usage: response?.usageMetadata || null,
  };
}

const REFERENCE_SCREENSHOT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    layoutStyle: { type: Type.STRING, description: 'Overall visual layout style (e.g. clean editorial, bold D2C, minimalist)' },
    visualTone: { type: Type.STRING, description: 'Brand and copywriting tone inferred from the screenshot' },
    colorPalette: {
      type: Type.OBJECT,
      properties: {
        primaryColor: { type: Type.STRING, description: 'Primary brand hex color like #0f766e' },
        accentColor: { type: Type.STRING, description: 'Accent CTA hex color like #f59e0b' },
        pageBgColor: { type: Type.STRING, description: 'Page background hex color like #ffffff' },
        textColor: { type: Type.STRING, description: 'Primary body text hex color like #111827' },
      },
      required: ['primaryColor', 'accentColor', 'pageBgColor', 'textColor'],
    },
    sectionFlow: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Ordered list of section types observed in the reference',
    },
    conversionCues: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Key conversion elements observed (badges, trust strips, combo offers, social proof)',
    },
    designNotes: { type: Type.STRING, description: 'Concise summary of visual hierarchy and spacing' },
  },
  required: ['layoutStyle', 'visualTone', 'colorPalette', 'sectionFlow', 'conversionCues', 'designNotes'],
};

/**
 * Analyze a reference landing page screenshot to extract layout, palette, and conversion cues.
 */
export async function analyzeReferenceScreenshot({ apiKey, model = DEFAULT_GEMINI_MODEL, image }) {
  return analyzeImage({
    apiKey,
    model,
    image,
    systemInstruction:
      'You are a senior e-commerce UI/UX analyst. Inspect the reference landing page screenshot and extract its visual design system, hex color palette, section flow, and conversion patterns. Return only JSON matching the schema.',
    prompt:
      'Analyze this reference landing page screenshot. Provide exact hex colors (#RRGGBB) for the palette, the visual tone, section flow, and conversion cues.',
    responseSchema: REFERENCE_SCREENSHOT_SCHEMA,
    temperature: 0.2,
    maxOutputTokens: 1500,
  });
}

/**
 * Structured JSON generation (supports optional multimodal images).
 */
export async function generateStructuredJson({
  apiKey,
  model = DEFAULT_GEMINI_MODEL,
  systemInstruction,
  prompt,
  images = [],
  responseSchema,
  temperature = 0.4,
  maxOutputTokens = 8192,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  if (!responseSchema) {
    throw new AppError('responseSchema is required for structured JSON generation.', 500);
  }

  const ai = createClient(apiKey);
  const contents = images.length > 0 ? buildMultimodalContents(prompt, images) : prompt;

  const response = await executeWithResilience(
    () =>
      ai.models.generateContent({
        model,
        contents,
        config: {
          ...(systemInstruction ? { systemInstruction } : {}),
          temperature,
          maxOutputTokens,
          responseMimeType: 'application/json',
          responseSchema,
        },
      }),
    { apiKey, timeoutMs }
  );

  const rawText = extractText(response);
  return {
    data: parseJsonSafe(rawText),
    model,
    usage: response?.usageMetadata || null,
  };
}
