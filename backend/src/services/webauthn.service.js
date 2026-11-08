import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '@simplewebauthn/server';
import { getWebAuthnConfig } from '../config/webauthn.config.js';
import {
  WebAuthnChallengeModel,
  WebAuthnCredentialModel,
} from '../models/webauthn.model.js';
import { AppError } from '../utils/response.utils.js';
import { signToken, verifyToken } from '../utils/jwt.utils.js';

const base64url = (value) => Buffer.from(value).toString('base64url');

async function saveChallenge(userId, purpose, challenge) {
  const { challengeTtlMs } = getWebAuthnConfig();
  await WebAuthnChallengeModel.create({
    userId,
    purpose,
    value: challenge,
    expiresAt: new Date(Date.now() + challengeTtlMs),
  });
  return challenge;
}

export const WebAuthnService = {
  async listCredentials(userId) {
    const credentials = await WebAuthnCredentialModel.findForUser(userId);
    return credentials.map(({ credentialID, nickname, createdAt, lastUsedAt }) => ({
      credentialID,
      nickname: nickname || 'Passkey',
      createdAt,
      lastUsedAt,
    }));
  },

  async registrationOptions(user) {
    const { rpName, rpID } = getWebAuthnConfig();
    const existing = await WebAuthnCredentialModel.findForUser(user.sub);
    const options = await generateRegistrationOptions({
      rpName,
      rpID,
      userID: Buffer.from(user.sub),
      userName: user.username,
      userDisplayName: user.name || user.username,
      attestationType: 'none',
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'required',
      },
      excludeCredentials: existing.map((item) => ({ id: item.credentialID })),
    });
    await saveChallenge(user.sub, 'registration', options.challenge);
    return options;
  },

  async verifyRegistration(user, response) {
    if (!response?.id || !response?.response) throw new AppError('Invalid passkey response', 400);
    const { rpID, origin } = getWebAuthnConfig();
    const challengeValue = response.response.clientDataJSON
      ? JSON.parse(Buffer.from(response.response.clientDataJSON, 'base64url').toString()).challenge
      : '';
    const challenge = await WebAuthnChallengeModel.findValid(user.sub, 'registration', challengeValue);
    if (!challenge) throw new AppError('Passkey registration challenge expired', 400);

    const verification = await verifyRegistrationResponse({
      response,
      expectedChallenge: challenge.value,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
    });
    if (!verification.verified) throw new AppError('Passkey registration failed', 400);
    await WebAuthnChallengeModel.consume(user.sub, 'registration', challengeValue);

    const { credential, credentialDeviceType, credentialBackedUp } = verification.registrationInfo;
    await WebAuthnCredentialModel.create({
      userId: user.sub,
      credentialID: credential.id,
      publicKey: Buffer.from(credential.publicKey),
      counter: credential.counter,
      transports: response.response.transports || [],
      deviceType: credentialDeviceType,
      backedUp: credentialBackedUp,
    });
    return { registered: true };
  },

  async authenticationOptions(userId) {
    const { rpID } = getWebAuthnConfig();
    const credentials = await WebAuthnCredentialModel.findForUser(userId);
    if (!credentials.length) throw new AppError('Register a passkey before revealing protected values', 400, 'PASSKEY_NOT_REGISTERED');
    const options = await generateAuthenticationOptions({
      rpID,
      userVerification: 'required',
      allowCredentials: credentials.map((item) => ({
        id: item.credentialID,
        transports: item.transports,
      })),
    });
    await saveChallenge(userId, 'authentication', options.challenge);
    return options;
  },

  async verifyAuthentication(userId, response) {
    if (!response?.id || !response?.response) throw new AppError('Invalid passkey response', 400);
    const credential = await WebAuthnCredentialModel.findByCredentialId(response.id);
    if (!credential || credential.userId !== userId) throw new AppError('Passkey is not registered for this user', 401);
    const clientData = JSON.parse(Buffer.from(response.response.clientDataJSON, 'base64url').toString());
    const challenge = await WebAuthnChallengeModel.findValid(userId, 'authentication', clientData.challenge);
    if (!challenge) throw new AppError('Passkey authentication challenge expired', 400);

    const { rpID, origin, stepUpTtlSeconds } = getWebAuthnConfig();
    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge.value,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
      credential: {
        id: credential.credentialID,
        publicKey: new Uint8Array(credential.publicKey.buffer || credential.publicKey),
        counter: credential.counter,
        transports: credential.transports,
      },
    });
    if (!verification.verified) throw new AppError('Passkey authentication failed', 401);
    await WebAuthnChallengeModel.consume(userId, 'authentication', clientData.challenge);

    await WebAuthnCredentialModel.updateById(credential._id, {
      counter: verification.authenticationInfo.newCounter,
      lastUsedAt: new Date(),
    });
    const stepUpToken = signToken(
      { sub: userId, purpose: 'dashboard-sensitive-read' },
      undefined,
      { expiresIn: `${stepUpTtlSeconds}s` }
    );
    return { stepUpToken, expiresInSeconds: stepUpTtlSeconds };
  },

  verifyStepUpToken(token, userId) {
    try {
      const payload = verifyToken(token);
      if (payload.sub !== userId || payload.purpose !== 'dashboard-sensitive-read') {
        throw new Error('INVALID_STEP_UP_TOKEN');
      }
      return true;
    } catch {
      throw new AppError('Sensitive dashboard authorization expired', 401, 'STEP_UP_REQUIRED');
    }
  },

  async removeCredential(userId, credentialID) {
    const result = await WebAuthnCredentialModel.col().deleteOne({ userId, credentialID });
    if (!result.deletedCount) throw new AppError('Passkey not found', 404);
    return true;
  },
};
