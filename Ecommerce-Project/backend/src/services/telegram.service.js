// src/services/telegram.service.js — Non-blocking Telegram Bot order alerts
import logger from '../utils/logger.js';
import { getStoreSettings } from './settings.service.js';

function escapeMarkdownV2(text = '') {
  return String(text).replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');
}

export function isTelegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

/**
 * Sends a formatted new-order notification to the configured Telegram chat.
 * Never throws so order creation is never blocked by third-party availability.
 */
export async function sendNewOrderTelegramAlert(order) {
  try {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) return { skipped: true, reason: 'missing_credentials' };

    const settings = await getStoreSettings();
    if (!settings.telegramEnabled) {
      return { skipped: true, reason: 'disabled_in_settings' };
    }

    const itemsLines = (order.items || [])
      .map(
        (item, i) =>
          `${i + 1}\\. ${escapeMarkdownV2(item.productName)}${
            item.variantInfo ? ` \\(${escapeMarkdownV2(item.variantInfo)}\\)` : ''
          } × ${item.quantity} — ৳${escapeMarkdownV2(Number(item.total).toFixed(0))}`
      )
      .join('\n');

    const areaLabel = order.deliveryArea === 'INSIDE_DHAKA' ? 'Inside Dhaka' : 'Outside Dhaka';

    const message = [
      `🛒 *New Order Received\\!*`,
      `━━━━━━━━━━━━━━━━━━`,
      `📦 *Order:* \`${escapeMarkdownV2(order.orderNumber)}\``,
      `👤 *Customer:* ${escapeMarkdownV2(order.shippingName || 'N/A')}`,
      `📞 *Phone:* \`${escapeMarkdownV2(order.shippingPhone || 'N/A')}\``,
      `📍 *Area:* ${escapeMarkdownV2(areaLabel)} \\(${escapeMarkdownV2(order.shippingDistrict || '')}\\)`,
      `🏠 *Address:* ${escapeMarkdownV2(order.deliveryAddress || '')}`,
      ``,
      `🧾 *Items:*`,
      itemsLines,
      ``,
      `🚚 *Delivery:* ৳${escapeMarkdownV2(Number(order.deliveryCharge).toFixed(0))}`,
      `💰 *Total \\(COD\\):* *৳${escapeMarkdownV2(Number(order.total).toFixed(0))}*`,
      order.note ? `📝 *Note:* ${escapeMarkdownV2(order.note)}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'MarkdownV2',
        disable_web_page_preview: true,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      logger.warn(`Telegram alert failed (${res.status}): ${errText}`);
      return { sent: false, status: res.status };
    }

    logger.info(`📨 Telegram order alert sent for ${order.orderNumber}`);
    return { sent: true };
  } catch (error) {
    logger.warn(`Telegram alert error: ${error.message}`);
    return { sent: false, error: error.message };
  }
}
