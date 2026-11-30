// src/services/aiConfig.service.js — Admin-managed Gemini API configuration service
import prisma from '../database/client.js';
import { AppError } from '../utils/AppError.js';
import { encryptSecret, decryptSecret, maskSecret } from '../utils/secretCrypto.js';
import {
  DEFAULT_GEMINI_MODEL,
  SUPPORTED_GEMINI_MODELS,
  testConnection,
} from './gemini.service.js';

const DEFAULT_KEY = 'default';

export async function getOrCreateAIConfig() {
  let config = await prisma.aIProviderConfig.findUnique({
    where: { key: DEFAULT_KEY },
  });

  if (!config) {
    config = await prisma.aIProviderConfig.create({
      data: {
        key: DEFAULT_KEY,
        provider: 'gemini',
        isEnabled: false,
        model: DEFAULT_GEMINI_MODEL,
      },
    });
  }

  return config;
}

/**
 * Safe admin view — NEVER exposes the raw or decrypted API key.
 */
export function toAdminAIConfig(config) {
  const plainKey = decryptSecret(config.apiKeyEncrypted);
  const hasApiKey = Boolean(plainKey);

  return {
    id: config.id,
    provider: config.provider,
    isEnabled: config.isEnabled,
    hasApiKey,
    apiKeyMasked: hasApiKey ? maskSecret(plainKey) : null,
    model: config.model || DEFAULT_GEMINI_MODEL,
    supportedModels: SUPPORTED_GEMINI_MODELS,
    lastTestedAt: config.lastTestedAt,
    lastTestStatus: config.lastTestStatus,
    lastTestMessage: config.lastTestMessage,
    updatedAt: config.updatedAt,
  };
}

export async function getAdminAIConfig() {
  const config = await getOrCreateAIConfig();
  return toAdminAIConfig(config);
}

export async function updateAdminAIConfig(payload, user) {
  const existing = await getOrCreateAIConfig();
  const data = {};

  if (payload.isEnabled !== undefined) {
    // Prevent enabling AI if no key is currently stored and none is being provided
    const willHaveKey = Boolean(payload.apiKey) || Boolean(decryptSecret(existing.apiKeyEncrypted));
    if (payload.isEnabled && !willHaveKey) {
      throw new AppError('Cannot enable AI before configuring a Gemini API key.', 400);
    }
    data.isEnabled = payload.isEnabled;
  }

  if (payload.model !== undefined) {
    data.model = payload.model;
  }

  if (payload.apiKey !== undefined && payload.apiKey !== '') {
    data.apiKeyEncrypted = encryptSecret(payload.apiKey.trim());
    // Reset prior test status when key changes
    data.lastTestStatus = null;
    data.lastTestMessage = null;
  }

  if (user?.id) {
    data.updatedById = user.id;
  }

  const updated = await prisma.aIProviderConfig.update({
    where: { key: DEFAULT_KEY },
    data,
  });

  return toAdminAIConfig(updated);
}

export async function deleteAdminAIConfigKey(user) {
  await getOrCreateAIConfig();

  const updated = await prisma.aIProviderConfig.update({
    where: { key: DEFAULT_KEY },
    data: {
      apiKeyEncrypted: null,
      isEnabled: false,
      lastTestedAt: null,
      lastTestStatus: null,
      lastTestMessage: null,
      ...(user?.id ? { updatedById: user.id } : {}),
    },
  });

  return toAdminAIConfig(updated);
}

/**
 * Server-side only: resolves decrypted Gemini credentials and checks readiness.
 */
export async function resolveActiveGeminiCredentials({ requireEnabled = true } = {}) {
  const config = await getOrCreateAIConfig();
  const apiKey = decryptSecret(config.apiKeyEncrypted);

  if (!apiKey) {
    throw new AppError('Gemini API key is not configured. Please add it in AI Settings.', 400);
  }

  if (requireEnabled && !config.isEnabled) {
    throw new AppError('AI Landing Page Builder is currently disabled. Enable it in AI Settings.', 400);
  }

  return {
    apiKey,
    model: config.model || DEFAULT_GEMINI_MODEL,
    config,
  };
}

/**
 * Tests Gemini API connectivity using either a newly supplied key or the stored encrypted key.
 */
export async function testAdminAIConnection(payload = {}, user = null) {
  const config = await getOrCreateAIConfig();
  const useProvidedKey = Boolean(payload.apiKey && payload.apiKey.trim());
  const apiKey = useProvidedKey ? payload.apiKey.trim() : decryptSecret(config.apiKeyEncrypted);
  const model = payload.model || config.model || DEFAULT_GEMINI_MODEL;

  if (!apiKey) {
    throw new AppError('No Gemini API key provided or stored to test.', 400);
  }

  try {
    const result = await testConnection({ apiKey, model });

    // Persist test status if testing the stored key
    if (!useProvidedKey) {
      await prisma.aIProviderConfig.update({
        where: { key: DEFAULT_KEY },
        data: {
          lastTestedAt: new Date(),
          lastTestStatus: 'success',
          lastTestMessage: `Connected to ${model} (${result.latencyMs}ms)`,
          ...(user?.id ? { updatedById: user.id } : {}),
        },
      });
    }

    return {
      connected: true,
      model: result.model,
      latencyMs: result.latencyMs,
      message: `Successfully connected to ${result.model}`,
    };
  } catch (err) {
    if (!useProvidedKey) {
      await prisma.aIProviderConfig.update({
        where: { key: DEFAULT_KEY },
        data: {
          lastTestedAt: new Date(),
          lastTestStatus: 'failed',
          lastTestMessage: String(err.message || 'Connection failed').slice(0, 500),
          ...(user?.id ? { updatedById: user.id } : {}),
        },
      });
    }
    throw err;
  }
}
