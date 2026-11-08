import { AuthService } from '../services/auth.service.js';
import { asyncHandler } from '../middlewares/error.middleware.js';
import { sendSuccess } from '../utils/response.utils.js';
import { WebAuthnService } from '../services/webauthn.service.js';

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

  passkeyList: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Passkeys fetched successfully', await WebAuthnService.listCredentials(req.user.sub))
  ),

  passkeyRegistrationOptions: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Passkey registration options created', await WebAuthnService.registrationOptions(req.user))
  ),

  passkeyRegistrationVerify: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Passkey registered successfully', await WebAuthnService.verifyRegistration(req.user, req.body))
  ),

  passkeyAuthenticationOptions: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Passkey authentication options created', await WebAuthnService.authenticationOptions(req.user.sub))
  ),

  passkeyAuthenticationVerify: asyncHandler(async (req, res) =>
    sendSuccess(res, 'Passkey authentication successful', await WebAuthnService.verifyAuthentication(req.user.sub, req.body))
  ),

  passkeyRemove: asyncHandler(async (req, res) => {
    await WebAuthnService.removeCredential(req.user.sub, req.params.credentialID);
    return sendSuccess(res, 'Passkey removed successfully');
  }),
};
