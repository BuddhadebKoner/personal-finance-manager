import { validateConfiguredUsers } from './auth-users.config.js';

const REQUIRED = [
  'MONGODB_URI',
  'JWT_SECRET',
];

export function validateEnv() {
  const missing = REQUIRED.filter((k) => !process.env[k]);
  if (missing.length) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    console.error('Run "npm run setup" to generate credentials, then copy to .env');
    process.exit(1);
  }

  if (process.env.JWT_SECRET.length < 32) {
    console.error('JWT_SECRET must be at least 32 characters');
    process.exit(1);
  }

  try {
    validateConfiguredUsers();
  } catch (err) {
    console.error(err.message);
    console.error('Run "npm run setup" to generate password hashes, then configure AUTH_USERS_JSON');
    process.exit(1);
  }
}
