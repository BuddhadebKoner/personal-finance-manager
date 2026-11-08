let cachedSource = null;
let cachedUsers = null;

function normalizeUser(raw, index) {
  if (!raw || typeof raw !== 'object') {
    throw new Error(`AUTH_USERS_JSON user at index ${index} must be an object`);
  }

  const id = String(raw.id || '').trim();
  const username = String(raw.username || '').trim();
  const passwordHash = String(raw.passwordHash || '').trim();
  const name = raw.name ? String(raw.name).trim() : username;

  if (!id) throw new Error(`AUTH_USERS_JSON user at index ${index} is missing id`);
  if (!/^[a-zA-Z0-9_-]{2,64}$/.test(id)) {
    throw new Error(`AUTH_USERS_JSON user "${username || index}" has invalid id`);
  }
  if (!username) throw new Error(`AUTH_USERS_JSON user "${id}" is missing username`);
  if (!passwordHash.includes(':')) throw new Error(`AUTH_USERS_JSON user "${username}" has invalid passwordHash`);

  return { id, username, passwordHash, name };
}

function parseJsonUsers() {
  if (!process.env.AUTH_USERS_JSON) return [];

  let parsed;
  try {
    parsed = JSON.parse(process.env.AUTH_USERS_JSON);
  } catch {
    throw new Error('AUTH_USERS_JSON must be valid JSON');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('AUTH_USERS_JSON must be an array');
  }

  return parsed.map(normalizeUser);
}

function fallbackAdminUser() {
  const username = process.env.ADMIN_USERNAME;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  if (!username || !passwordHash) return null;

  return {
    id: 'admin',
    username,
    passwordHash,
    name: username,
  };
}

function ensureUniqueUsers(users) {
  const ids = new Set();
  const usernames = new Set();

  for (const user of users) {
    if (ids.has(user.id)) throw new Error(`Duplicate auth user id: ${user.id}`);
    if (usernames.has(user.username)) throw new Error(`Duplicate auth username: ${user.username}`);
    ids.add(user.id);
    usernames.add(user.username);
  }
}

export function getConfiguredUsers() {
  const source = JSON.stringify({
    users: process.env.AUTH_USERS_JSON || '',
    adminUsername: process.env.ADMIN_USERNAME || '',
    adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || '',
  });

  if (cachedSource === source && cachedUsers) return cachedUsers;

  const users = parseJsonUsers();
  if (users.length === 0) {
    const admin = fallbackAdminUser();
    if (admin) users.push(admin);
  }

  ensureUniqueUsers(users);
  cachedSource = source;
  cachedUsers = users;
  return users;
}

export function getConfiguredUserById(id) {
  return getConfiguredUsers().find((user) => user.id === id) || null;
}

export function getConfiguredUserByUsername(username) {
  return getConfiguredUsers().find((user) => user.username === username) || null;
}

export function validateConfiguredUsers() {
  const users = getConfiguredUsers();
  if (users.length === 0) {
    throw new Error('Configure AUTH_USERS_JSON or ADMIN_USERNAME plus ADMIN_PASSWORD_HASH');
  }
  return users;
}
