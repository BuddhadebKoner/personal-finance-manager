import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { loginRateLimiter } from '../middlewares/ratelimit.middleware.js';

const router = Router();

router.post('/login', loginRateLimiter, AuthController.login);
router.post('/logout', authenticate, AuthController.logout);
router.get('/me', authenticate, AuthController.me);
router.get('/passkeys', authenticate, AuthController.passkeyList);
router.post('/passkeys/register/options', authenticate, AuthController.passkeyRegistrationOptions);
router.post('/passkeys/register/verify', authenticate, AuthController.passkeyRegistrationVerify);
router.post('/passkeys/authenticate/options', authenticate, AuthController.passkeyAuthenticationOptions);
router.post('/passkeys/authenticate/verify', authenticate, AuthController.passkeyAuthenticationVerify);
router.delete('/passkeys/:credentialID', authenticate, AuthController.passkeyRemove);

export default router;
