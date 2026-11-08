import { hashPassword } from '../src/utils/crypto.utils.js';

const args = process.argv.slice(2);

function printUsage() {
  console.error('Usage:');
  console.error('  npm run setup -- "<password>"');
  console.error('  npm run setup -- --user <username> "<password>"');
  console.error('');
  console.error('Examples:');
  console.error('  npm run setup -- "my-strong-password"');
  console.error('  npm run setup -- --user master "my-strong-password"');
}

function toUserId(username) {
  return username
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
  printUsage();
  process.exit(1);
}

let username = null;
let password = null;

if (args[0] === '--user') {
  username = args[1];
  password = args[2];

  if (!username || !password) {
    printUsage();
    process.exit(1);
  }
} else {
  password = args[0];
}

const hash = await hashPassword(password);

if (username) {
  const id = toUserId(username);
  if (!id) {
    console.error('Username must contain at least one letter, number, underscore, or hyphen.');
    process.exit(1);
  }

  console.log(JSON.stringify({
    id,
    username,
    passwordHash: hash,
    name: username,
  }));
} else {
  console.log(hash);
}
