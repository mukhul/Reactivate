const fs = require('fs');
const path = require('path');

const baseDir = process.env.PERSIST_DIR || process.env.DATA_DIR || __dirname;
const ACCOUNTS_PATH = path.resolve(baseDir, 'accounts.persist.json');

function ensureDir() {
  try {
    fs.mkdirSync(path.dirname(ACCOUNTS_PATH), { recursive: true });
  } catch (err) {
    console.warn('[DATA]  Failed to prepare persistence directory:', err.message);
  }
}

function loadPersistedAccounts() {
  if (!fs.existsSync(ACCOUNTS_PATH)) return null;
  try {
    const raw = fs.readFileSync(ACCOUNTS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch (err) {
    console.warn('[DATA]  Failed to read persisted accounts:', err.message);
    return null;
  }
}

function saveAccounts(accounts) {
  ensureDir();
  try {
    fs.writeFileSync(ACCOUNTS_PATH, JSON.stringify(accounts, null, 2), 'utf8');
  } catch (err) {
    console.warn('[DATA]  Failed to persist accounts:', err.message);
  }
}

module.exports = {
  ACCOUNTS_PATH,
  loadPersistedAccounts,
  saveAccounts,
};
