// src/utils/secretCrypto.js — AES-256-GCM encryption for secrets stored in the database
import crypto from 'crypto';

const PREFIX = 'enc:v1:';

function getKey() {
  const base = process.env.SETTINGS_ENCRYPTION_KEY || process.env.JWT_SECRET;
  if (!base) throw new Error('JWT_SECRET (or SETTINGS_ENCRYPTION_KEY) is required to store API keys');
  return crypto.createHash('sha256').update(String(base)).digest();
}

export function encryptSecret(plain) {
  if (!plain) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKey(), iv);
  const enc = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return PREFIX + Buffer.concat([iv, tag, enc]).toString('base64');
}

/** Returns the plain text, or null if the value is missing or cannot be decrypted. */
export function decryptSecret(stored) {
  if (!stored) return null;
  if (!String(stored).startsWith(PREFIX)) return String(stored);
  try {
    const raw = Buffer.from(String(stored).slice(PREFIX.length), 'base64');
    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(12, 28);
    const data = raw.subarray(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', getKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}

export function maskSecret(plain) {
  if (!plain) return null;
  const s = String(plain);
  return s.length <= 4 ? '••••' : `••••••••${s.slice(-4)}`;
}
