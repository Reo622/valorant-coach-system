const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readTable(table) {
  ensureDir();
  const filePath = path.join(DATA_DIR, `${table}.json`);
  if (!fs.existsSync(filePath)) {
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

function writeTable(table, data) {
  ensureDir();
  const filePath = path.join(DATA_DIR, `${table}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// CRUD helpers
function findAll(table) {
  return readTable(table);
}

function findById(table, id) {
  const rows = readTable(table);
  return rows.find(r => r.id === id) || null;
}

function insert(table, record) {
  const rows = readTable(table);
  const now = new Date().toISOString();
  record.id = record.id || require('uuid').v4();
  record.created_at = record.created_at || now;
  record.updated_at = now;
  rows.push(record);
  writeTable(table, rows);
  return record;
}

function update(table, id, updates) {
  const rows = readTable(table);
  const index = rows.findIndex(r => r.id === id);
  if (index === -1) return null;
  rows[index] = { ...rows[index], ...updates, updated_at: new Date().toISOString() };
  writeTable(table, rows);
  return rows[index];
}

function remove(table, id) {
  const rows = readTable(table);
  const filtered = rows.filter(r => r.id !== id);
  writeTable(table, filtered);
  return filtered.length < rows.length;
}

function query(table, predicate) {
  const rows = readTable(table);
  return rows.filter(predicate);
}

module.exports = {
  findAll,
  findById,
  insert,
  update,
  remove,
  query,
  readTable,
  writeTable
};
