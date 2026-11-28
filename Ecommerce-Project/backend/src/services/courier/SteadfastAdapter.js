// src/services/courier/SteadfastAdapter.js — Steadfast Packzy API adapter
import { CourierAdapter } from './CourierAdapter.js';
import { AppError } from '../../utils/AppError.js';
import { getSteadfastCredentials } from '../settings.service.js';

export class SteadfastAdapter extends CourierAdapter {
  constructor() {
    super('STEADFAST');
    this.baseUrl = process.env.STEADFAST_BASE_URL || 'https://portal.packzy.com/api/v1';
    this.apiKey = process.env.STEADFAST_API_KEY || '';
    this.secretKey = process.env.STEADFAST_SECRET_KEY || '';
  }

  /** Admin-saved credentials win; .env values are the fallback. */
  async loadCredentials() {
    const creds = await getSteadfastCredentials();
    this.apiKey = creds.apiKey;
    this.secretKey = creds.secretKey;
    return this;
  }

  isConfigured() {
    return Boolean(this.apiKey && this.secretKey);
  }

  getHeaders() {
    if (!this.isConfigured()) {
      throw new AppError(
        'Steadfast API Key & Secret Key are not set. Add them in Admin → Store Settings → Steadfast Courier.',
        400
      );
    }
    return {
      'Api-Key': this.apiKey,
      'Secret-Key': this.secretKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }

  async request(path, options = {}) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...(options.headers || {}),
      },
    });

    const data = await res.json().catch(() => null);

    if (!res.ok || (data && data.status && Number(data.status) >= 400)) {
      const msg = data?.message || `Steadfast API error (${res.status})`;
      throw new AppError(msg, res.status >= 400 && res.status < 500 ? res.status : 502);
    }

    return data;
  }

  async createParcel(order) {
    const itemSummary = (order.items || [])
      .map((i) => `${i.productName}${i.variantInfo ? ` (${i.variantInfo})` : ''} x${i.quantity}`)
      .join(', ');

    const body = {
      invoice: order.orderNumber,
      recipient_name: order.shippingName || order.customer?.name || 'Customer',
      recipient_phone: order.shippingPhone || order.customer?.phone,
      recipient_address: `${order.deliveryAddress}${order.shippingDistrict ? `, ${order.shippingDistrict}` : ''}`,
      cod_amount: Math.round(Number(order.total)),
      note: order.note || itemSummary || '',
    };

    const data = await this.request('/create_order', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    const consignment = data?.consignment || data;
    return {
      provider: this.name,
      consignmentId: consignment?.consignment_id ? String(consignment.consignment_id) : null,
      trackingCode: consignment?.tracking_code || null,
      status: consignment?.status || 'in_review',
      raw: data,
    };
  }

  async getStatus({ consignmentId, trackingCode }) {
    let path;
    if (consignmentId) {
      path = `/status_by_cid/${encodeURIComponent(consignmentId)}`;
    } else if (trackingCode) {
      path = `/status_by_trackingcode/${encodeURIComponent(trackingCode)}`;
    } else {
      throw new AppError('Consignment ID or tracking code is required to check status', 400);
    }

    const data = await this.request(path, { method: 'GET' });
    return {
      provider: this.name,
      status: data?.delivery_status || data?.status || 'unknown',
      raw: data,
    };
  }

  async checkBalance() {
    const data = await this.request('/get_balance', { method: 'GET' });
    return {
      provider: this.name,
      currentBalance: data?.current_balance ?? null,
      raw: data,
    };
  }
}
