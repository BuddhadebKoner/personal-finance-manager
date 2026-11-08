import { AppError } from '../utils/response.utils.js';

function required(name, fallback) {
  const value = process.env[name] || fallback;
  if (!value) throw new AppError(`${name} is not configured`, 500);
  return value;
}

export function getWebAuthnConfig() {
  return {
    rpName: required('WEBAUTHN_RP_NAME', 'Personal Finance Manager'),
    rpID: required('WEBAUTHN_RP_ID', 'localhost'),
    origin: required('WEBAUTHN_ORIGIN', 'http://localhost:5173'),
    challengeTtlMs: Number(process.env.WEBAUTHN_CHALLENGE_TTL_SECONDS || 300) * 1000,
    stepUpTtlSeconds: Number(process.env.WEBAUTHN_STEP_UP_TTL_SECONDS || 60),
  };
}
