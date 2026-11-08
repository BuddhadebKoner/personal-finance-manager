import { MongoClient } from 'mongodb';

let _client = null;
let _db = null;

export async function connectDB() {
  _client = new MongoClient(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    maxPoolSize: 10,
  });

  await _client.connect();
  _db = _client.db(process.env.DB_NAME || 'personal_finance');
  await ensureIndexes();

  _client.on('error', (err) => console.error('MongoDB error:', err.message));
  _client.on('close', () => console.log('MongoDB connection closed'));

  return _db;
}

export function getDb() {
  if (!_db) throw new Error('Database not connected - call connectDB() first');
  return _db;
}

export function getClient() {
  if (!_client) throw new Error('MongoDB client not initialized');
  return _client;
}

export async function ensureIndexes() {
  if (!_db) return;

  await Promise.all([
    _db.collection('accounts').createIndexes([
      { key: { userId: 1, status: 1 } },
      { key: { userId: 1, name: 1 }, unique: true },
    ]),
    _db.collection('categories').createIndexes([
      { key: { userId: 1, type: 1, status: 1 } },
      { key: { userId: 1, type: 1, parentId: 1, name: 1 }, unique: true },
    ]),
    _db.collection('transactions').createIndexes([
      { key: { userId: 1, date: -1 } },
      { key: { userId: 1, date: 1, status: 1 } },
      { key: { userId: 1, budgetMonth: 1 } },
      { key: { userId: 1, budgetMonth: 1, categoryId: 1, type: 1, status: 1 } },
      { key: { userId: 1, type: 1, date: -1 } },
      { key: { userId: 1, accountId: 1, date: -1 } },
      { key: { userId: 1, categoryId: 1, date: -1 } },
    ]),
    _db.collection('budgets').createIndexes([
      { key: { userId: 1, year: -1, month: -1 } },
      { key: { userId: 1, year: 1, month: 1 }, unique: true },
    ]),
    _db.collection('budgetTemplates').createIndex({ userId: 1, name: 1 }, { unique: true }),
    _db.collection('loans').createIndexes([
      { key: { userId: 1, status: 1 } },
      { key: { userId: 1, loanType: 1 } },
    ]),
    _db.collection('loanTransactions').createIndexes([
      { key: { userId: 1, loanId: 1, date: -1 } },
      { key: { userId: 1, type: 1 } },
    ]),
    _db.collection('investments').createIndexes([
      { key: { userId: 1, status: 1 } },
      { key: { userId: 1, type: 1 } },
    ]),
    _db.collection('investmentTransactions').createIndex({ userId: 1, investmentId: 1, date: -1 }),
    _db.collection('financialGoals').createIndexes([
      { key: { userId: 1, status: 1 } },
      { key: { userId: 1, priority: 1 } },
    ]),
    _db.collection('goalTransactions').createIndex({ userId: 1, goalId: 1, date: -1 }),
    _db.collection('recurringRules').createIndexes([
      { key: { userId: 1, status: 1 } },
      { key: { userId: 1, nextRunAt: 1 } },
    ]),
    _db.collection('monthlySnapshots').createIndex({ userId: 1, year: 1, month: 1 }, { unique: true }),
    _db.collection('auditLogs').createIndex({ userId: 1, timestamp: -1 }),
  ]);
}

export async function closeDB() {
  if (_client) {
    await _client.close();
    _client = null;
    _db = null;
  }
}
