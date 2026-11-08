import { AuthService } from '../services/auth.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { sendSuccess } from '../utils/response.utils.js';

export const AuthController = {
  login: asyncHandler(async (req, res) => {
    const data = await AuthService.login(req.body.username, req.body.password);
    return sendSuccess(res, 'Logged in successfully', data);
  }),

  logout: asyncHandler(async (req, res) => {
    await AuthService.logout(req.user);
    return sendSuccess(res, 'Logged out successfully');
  }),

  me: asyncHandler(async (req, res) => {
    return sendSuccess(res, 'Profile fetched successfully', AuthService.getProfile(req.user));
  }),
};
