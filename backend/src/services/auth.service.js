import { verifyPassword } from '../utils/crypto.utils.js';
import { signToken, revokeTokensForUser } from '../utils/jwt.utils.js';
import { AppError } from '../utils/response.utils.js';
import { getConfiguredUserByUsername } from '../config/auth-users.config.js';

export const AuthService = {
  async login(username, password) {
    if (!username || !password) throw new AppError('Username and password required', 400);

    const configuredUser = getConfiguredUserByUsername(username);
    const storedHash = configuredUser?.passwordHash || 'invalid:invalid';

    const passwordMatch = await verifyPassword(password, storedHash || 'invalid:invalid');

    if (!configuredUser || !passwordMatch) {
      throw new AppError('Invalid credentials', 401);
    }

    const token = signToken({
      sub: configuredUser.id,
      username: configuredUser.username,
      name: configuredUser.name,
    });

    return {
      token,
      user: {
        id: configuredUser.id,
        username: configuredUser.username,
        name: configuredUser.name,
      },
      username: configuredUser.username,
    };
  },

  async logout(user) {
    revokeTokensForUser(user.sub);
    return true;
  },

  getProfile(user) {
    return {
      sub: user.sub,
      id: user.sub,
      username: user.username,
      name: user.name || user.username,
      issuedAt: user.iat,
      expiresAt: user.exp,
    };
  },
};
