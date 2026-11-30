// src/services/analytics.service.js — Server-side Facebook CAPI & GA4 Measurement Protocol
import crypto from 'crypto';
import logger from '../utils/logger.js';
import { getStoreSettings } from './settings.service.js';

function sha256(val) {
  if (!val) return undefined;
  return crypto.createHash('sha256').update(String(val).trim().toLowerCase()).digest('hex');
}

function normalizePhoneForCapi(phone) {
  if (!phone) return undefined;
  const digits = String(phone).replace(/\D/g, '');
  if (digits.startsWith('01')) return `88${digits}`;
  if (digits.startsWith('8801')) return digits;
  return digits;
}

export function getAnalyticsIntegrationStatus() {
  return {
    metaCapiConfigured: Boolean(process.env.FB_CAPI_ACCESS_TOKEN),
    ga4MeasurementProtocolConfigured: Boolean(process.env.GA4_API_SECRET),
  };
}

/**
 * Fires server-side Meta Conversions API Purchase event with event_id matching browser Pixel.
 */
async function sendMetaCapiPurchase(order, tracking = {}) {
  const settings = await getStoreSettings();
  const pixelId = process.env.FB_PIXEL_ID || settings.fbPixelId;
  const accessToken = process.env.FB_CAPI_ACCESS_TOKEN;

  if (!pixelId || !accessToken) {
    return { skipped: true, reason: 'missing_meta_capi_config' };
  }

  const eventId = tracking.eventId || order.clientEventId || order.orderNumber;
  const [firstName, ...restName] = String(order.shippingName || '').trim().split(/\s+/);
  const lastName = restName.join(' ');

  const userData = {
    ph: [sha256(normalizePhoneForCapi(order.shippingPhone))].filter(Boolean),
    fn: firstName ? [sha256(firstName)] : undefined,
    ln: lastName ? [sha256(lastName)] : undefined,
    ct: order.shippingDistrict ? [sha256(order.shippingDistrict)] : undefined,
    country: [sha256('bd')],
    client_ip_address: tracking.ipAddress || order.ipAddress || undefined,
    client_user_agent: tracking.userAgent || undefined,
    fbp: tracking.fbp || undefined,
    fbc: tracking.fbc || undefined,
  };

  // Remove undefined keys
  Object.keys(userData).forEach((k) => userData[k] === undefined && delete userData[k]);

  const payload = {
    data: [
      {
        event_name: 'Purchase',
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        action_source: 'website',
        event_source_url: tracking.sourceUrl || process.env.FRONTEND_URL || undefined,
        user_data: userData,
        custom_data: {
          currency: settings.currency || 'BDT',
          value: Number(order.total),
          order_id: order.orderNumber,
          content_type: 'product',
          num_items: (order.items || []).reduce((acc, it) => acc + Number(it.quantity), 0),
          contents: (order.items || []).map((it) => ({
            id: it.productId,
            quantity: it.quantity,
            item_price: Number(it.unitPrice),
          })),
        },
      },
    ],
    ...(process.env.FB_TEST_EVENT_CODE ? { test_event_code: process.env.FB_TEST_EVENT_CODE } : {}),
  };

  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    logger.warn(`Meta CAPI error (${res.status}): ${text}`);
    return { sent: false, status: res.status };
  }

  logger.info(`📊 Meta CAPI Purchase sent (event_id=${eventId}, order=${order.orderNumber})`);
  return { sent: true, eventId };
}

/**
 * Fires GA4 Measurement Protocol purchase event with transaction_id deduplication.
 */
async function sendGa4MeasurementPurchase(order, tracking = {}) {
  const settings = await getStoreSettings();
  const measurementId = process.env.GA4_MEASUREMENT_ID || settings.ga4MeasurementId;
  const apiSecret = process.env.GA4_API_SECRET;

  if (!measurementId || !apiSecret) {
    return { skipped: true, reason: 'missing_ga4_mp_config' };
  }

  const clientId = tracking.gaClientId || `${order.customerId || 'guest'}.${Date.now()}`;
  const payload = {
    client_id: clientId,
    events: [
      {
        name: 'purchase',
        params: {
          transaction_id: order.orderNumber,
          value: Number(order.total),
          shipping: Number(order.deliveryCharge),
          currency: settings.currency || 'BDT',
          items: (order.items || []).map((it) => ({
            item_id: it.productId,
            item_name: it.productName,
            item_variant: it.variantInfo || undefined,
            price: Number(it.unitPrice),
            quantity: it.quantity,
          })),
        },
      },
    ],
  };

  const url = `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(
    measurementId
  )}&api_secret=${encodeURIComponent(apiSecret)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    logger.warn(`GA4 MP error (${res.status})`);
    return { sent: false, status: res.status };
  }

  logger.info(`📊 GA4 MP Purchase sent (tx=${order.orderNumber})`);
  return { sent: true };
}

/**
 * Dispatches all configured server-side purchase events safely (never throws).
 */
export async function trackServerSidePurchase(order, tracking = {}) {
  try {
    await Promise.allSettled([
      sendMetaCapiPurchase(order, tracking),
      sendGa4MeasurementPurchase(order, tracking),
    ]);
  } catch (error) {
    logger.warn(`Server-side analytics tracking error: ${error.message}`);
  }
}
