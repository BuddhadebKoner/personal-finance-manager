import { createModel } from './base.model.js';

const credentials = createModel('webauthnCredentials');
const challenges = createModel('webauthnChallenges');

export const WebAuthnCredentialModel = {
  ...credentials,
  async findForUser(userId) {
    return credentials.findAll({ userId }, { sort: { createdAt: 1 } });
  },
  async findByCredentialId(credentialID) {
    return credentials.findOne({ credentialID });
  },
};

export const WebAuthnChallengeModel = {
  ...challenges,
  async findValid(userId, purpose, value) {
    return challenges.findOne({
      userId,
      purpose,
      value,
      expiresAt: { $gt: new Date() },
    });
  },
  async consume(userId, purpose, value) {
    const result = await challenges.col().findOneAndDelete({
      userId,
      purpose,
      value,
      expiresAt: { $gt: new Date() },
    });
    return result;
  },
};
