// src/services/courier/CourierFactory.js — Resolves courier adapter by provider key
import { SteadfastAdapter } from './SteadfastAdapter.js';
import { AppError } from '../../utils/AppError.js';

const ADAPTERS = {
  STEADFAST: SteadfastAdapter,
};

/** Async because credentials may be loaded from the database (admin settings). */
export async function getCourierAdapter(provider = 'STEADFAST') {
  const key = String(provider || 'STEADFAST').toUpperCase();
  const AdapterClass = ADAPTERS[key];
  if (!AdapterClass) {
    throw new AppError(`Unsupported courier provider: ${provider}`, 400);
  }
  const adapter = new AdapterClass();
  if (typeof adapter.loadCredentials === 'function') await adapter.loadCredentials();
  return adapter;
}
