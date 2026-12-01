/**
 * Admin session tokens. Uses Web Crypto only, so it runs in both the
 * middleware (edge runtime) and server actions (node runtime).
 *
 * Token format: `v1.<expiresAtUnixSeconds>.<base64url HMAC-SHA256>`
 */
export const ADMIN_COOKIE = 'nas_admin_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

const encoder = new TextEncoder();

function getSecret(): string | null {
  const s = process.env.ADMIN_SESSION_SECRET;
  return s && s.length >= 32 ? s : null;
}

export function isAdminConfigured(): boolean {
  return Boolean(getSecret() && process.env.ADMIN_PASSWORD);
}

function toBase64Url(bytes: ArrayBuffer): string {
  let bin = '';
  new Uint8Array(bytes).forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmac(data: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  return toBase64Url(await crypto.subtle.sign('HMAC', key, encoder.encode(data)));
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function createSessionToken(): Promise<string> {
  const secret = getSecret();
  if (!secret) throw new Error('ADMIN_SESSION_SECRET is not set (min 32 chars).');
  const payload = `v1.${Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS}`;
  return `${payload}.${await hmac(payload, secret)}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  const secret = getSecret();
  if (!secret || !token) return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false;
  const expected = await hmac(`${parts[0]}.${parts[1]}`, secret);
  return constantTimeEqual(parts[2], expected);
}

/** Compares a submitted password without leaking length/prefix timing. */
export async function checkPassword(submitted: string): Promise<boolean> {
  const secret = getSecret();
  const real = process.env.ADMIN_PASSWORD;
  if (!secret || !real) return false;
  const [a, b] = await Promise.all([hmac(submitted, secret), hmac(real, secret)]);
  return constantTimeEqual(a, b);
}
