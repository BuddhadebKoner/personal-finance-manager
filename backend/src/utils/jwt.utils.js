import { createHmac, timingSafeEqual, randomBytes } from 'crypto';

// --- Revocation store (config-user: version-based) ---
const _tokenVersions = new Map();
const DEFAULT_TOKEN_VERSION = 1;

export const getTokenVersion = (subject = 'default') =>
  _tokenVersions.get(subject) || DEFAULT_TOKEN_VERSION;

export const revokeTokensForUser = (subject = 'default') => {
  _tokenVersions.set(subject, getTokenVersion(subject) + 1);
};

export const revokeAllTokens = () => {
  _tokenVersions.set('default', getTokenVersion('default') + 1);
};

// --- Base64URL helpers ---
function b64urlEncode(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function b64urlToBuffer(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4;
  return Buffer.from(pad ? b64 + '='.repeat(4 - pad) : b64, 'base64');
}

function parseExpiry(expiry) {
  if (typeof expiry === 'number') return expiry;
  const m = String(expiry).match(/^(\d+)(s|m|h|d)$/);
  if (!m) return 3600;
  const mult = { s: 1, m: 60, h: 3600, d: 86400 };
  return parseInt(m[1]) * mult[m[2]];
}

// --- Sign ---
export function signToken(payload, secret = process.env.JWT_SECRET, options = {}) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const expiresIn = options.expiresIn || process.env.JWT_EXPIRES_IN || '8h';

  const claims = {
    ...payload,
    iat: now,
    exp: now + parseExpiry(expiresIn),
    jti: randomBytes(16).toString('hex'),
    iss: options.issuer || process.env.JWT_ISSUER,
    aud: options.audience || process.env.JWT_AUDIENCE,
    v: getTokenVersion(payload.sub),
  };

  const headerEnc = b64urlEncode(Buffer.from(JSON.stringify(header)));
  const payloadEnc = b64urlEncode(Buffer.from(JSON.stringify(claims)));
  const data = `${headerEnc}.${payloadEnc}`;
  const sigBuf = createHmac('sha256', secret).update(data).digest();

  return `${data}.${b64urlEncode(sigBuf)}`;
}

// --- Verify ---
export function verifyToken(token, secret = process.env.JWT_SECRET, options = {}) {
  if (typeof token !== 'string') throw new Error('INVALID_TOKEN');

  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('INVALID_TOKEN');

  const [headerEnc, payloadEnc, sigEnc] = parts;
  const data = `${headerEnc}.${payloadEnc}`;

  const expectedBuf = createHmac('sha256', secret).update(data).digest();
  const providedBuf = b64urlToBuffer(sigEnc);

  if (expectedBuf.length !== providedBuf.length || !timingSafeEqual(expectedBuf, providedBuf)) {
    throw new Error('INVALID_SIGNATURE');
  }

  let claims;
  try {
    claims = JSON.parse(b64urlToBuffer(payloadEnc).toString('utf8'));
  } catch {
    throw new Error('INVALID_PAYLOAD');
  }

  const now = Math.floor(Date.now() / 1000);
  if (claims.exp && now > claims.exp) throw new Error('TOKEN_EXPIRED');

  const issuer = options.issuer || process.env.JWT_ISSUER;
  const audience = options.audience || process.env.JWT_AUDIENCE;
  if (issuer && claims.iss !== issuer) throw new Error('INVALID_ISSUER');
  if (audience && claims.aud !== audience) throw new Error('INVALID_AUDIENCE');

  if (claims.v !== undefined && claims.v !== getTokenVersion(claims.sub)) {
    throw new Error('TOKEN_REVOKED');
  }

  return claims;
}
