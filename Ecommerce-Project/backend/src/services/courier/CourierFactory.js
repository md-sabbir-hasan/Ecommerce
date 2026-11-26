// src/services/courier/CourierFactory.js — Resolves courier adapter by provider key
import { SteadfastAdapter } from './SteadfastAdapter.js';
import { AppError } from '../../utils/AppError.js';

const ADAPTERS = {
  STEADFAST: SteadfastAdapter,
};

export function getCourierAdapter(provider = 'STEADFAST') {
  const key = String(provider || 'STEADFAST').toUpperCase();
  const AdapterClass = ADAPTERS[key];
  if (!AdapterClass) {
    throw new AppError(`Unsupported courier provider: ${provider}`, 400);
  }
  return new AdapterClass();
}
