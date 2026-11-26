// src/services/settings.service.js
import prisma from '../database/client.js';
import { encryptSecret, decryptSecret, maskSecret } from '../utils/secretCrypto.js';

export async function getStoreSettings() {
  let settings = await prisma.storeSettings.findUnique({
    where: { key: 'default' },
  });

  if (!settings) {
    settings = await prisma.storeSettings.create({
      data: {
        key: 'default',
        storeName: 'E-commerce Store',
        insideDhakaCharge: 60,
        outsideDhakaCharge: 120,
        currency: 'BDT',
      },
    });
  }

  return settings;
}

export async function updateStoreSettings(data) {
  await getStoreSettings();
  const { steadfastApiKey, steadfastSecretKey, clearSteadfastCredentials, ...rest } = data;

  const secretUpdates = {};
  if (clearSteadfastCredentials) {
    secretUpdates.steadfastApiKey = null;
    secretUpdates.steadfastSecretKey = null;
  } else {
    // Only overwrite when a non-empty value is provided
    if (steadfastApiKey) secretUpdates.steadfastApiKey = encryptSecret(steadfastApiKey);
    if (steadfastSecretKey) secretUpdates.steadfastSecretKey = encryptSecret(steadfastSecretKey);
  }

  return prisma.storeSettings.update({
    where: { key: 'default' },
    data: {
      ...rest,
      ...secretUpdates,
      storeEmail: rest.storeEmail === '' ? null : rest.storeEmail,
    },
  });
}

/** Returns saved Steadfast credentials (plain text) for server-side use only. */
export async function getSteadfastCredentials() {
  const s = await getStoreSettings();
  return {
    apiKey: decryptSecret(s.steadfastApiKey) || process.env.STEADFAST_API_KEY || '',
    secretKey: decryptSecret(s.steadfastSecretKey) || process.env.STEADFAST_SECRET_KEY || '',
    source: s.steadfastApiKey && s.steadfastSecretKey ? 'admin' : 'env',
  };
}

/** Admin-safe view: never exposes the raw API key or secret. */
export function toAdminSettings(settings) {
  const { steadfastApiKey, steadfastSecretKey, ...safe } = settings;
  return {
    ...safe,
    steadfastHasCredentials: Boolean(steadfastApiKey && steadfastSecretKey),
    steadfastApiKeyMasked: maskSecret(decryptSecret(steadfastApiKey)),
  };
}

export async function calculateDeliveryCharge(deliveryArea, subtotal = 0) {
  const settings = await getStoreSettings();

  if (
    settings.freeDeliveryMinOrder !== null &&
    Number(subtotal) >= Number(settings.freeDeliveryMinOrder)
  ) {
    return 0;
  }

  return deliveryArea === 'INSIDE_DHAKA'
    ? Number(settings.insideDhakaCharge)
    : Number(settings.outsideDhakaCharge);
}
