import { verifyToken } from '../utils/jwt.utils.js';
import { getConfiguredUserById } from '../config/auth-users.config.js';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }

  const token = authHeader.slice(7);
  try {
    const payload = verifyToken(token);
    const user = getConfiguredUserById(payload.sub);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Authentication failed' });
    }
    if (payload.username !== user.username) {
      return res.status(401).json({ success: false, message: 'Session user changed - please log in again' });
    }
    req.user = {
      ...payload,
      sub: user.id,
      username: user.username,
      name: user.name,
    };
    next();
  } catch (err) {
    const messages = {
      TOKEN_EXPIRED: 'Session expired - please log in again',
      TOKEN_REVOKED: 'Session revoked - please log in again',
      INVALID_SIGNATURE: 'Invalid token',
      INVALID_TOKEN: 'Invalid token',
    };
    return res.status(401).json({
      success: false,
      message: messages[err.message] || 'Authentication failed',
    });
  }
}
