import fs from 'fs';
import path from 'path';
import { Address, AddressBookEntry, Label, LabelBatch } from '../types';

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');
const ADDRESS_BOOK_FILE = path.join(DATA_DIR, 'addressbook.json');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadHistory(): LabelBatch[] {
  ensureDataDir();
  if (!fs.existsSync(HISTORY_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(HISTORY_FILE, 'utf-8');
    return JSON.parse(raw) as LabelBatch[];
  } catch {
    return [];
  }
}

export function saveBatch(batch: LabelBatch): void {
  ensureDataDir();
  const history = loadHistory();
  history.unshift(batch);
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2), 'utf-8');
}

export function getAllLabels(): Label[] {
  const batches = loadHistory();
  return batches.flatMap(b => b.labels);
}

export function clearHistory(): void {
  ensureDataDir();
  fs.writeFileSync(HISTORY_FILE, '[]', 'utf-8');
}

export function loadAddressBook(): AddressBookEntry[] {
  ensureDataDir();
  if (!fs.existsSync(ADDRESS_BOOK_FILE)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(ADDRESS_BOOK_FILE, 'utf-8');
    return JSON.parse(raw) as AddressBookEntry[];
  } catch {
    return [];
  }
}

export function saveAddressBook(entries: AddressBookEntry[]): void {
  ensureDataDir();
  fs.writeFileSync(ADDRESS_BOOK_FILE, JSON.stringify(entries, null, 2), 'utf-8');
}

export function addAddressBookEntry(alias: string, address: Address): AddressBookEntry {
  const entries = loadAddressBook();
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const entry: AddressBookEntry = {
    id: generateId(),
    alias,
    address,
    createdAt: dateStr,
  };
  entries.push(entry);
  saveAddressBook(entries);
  return entry;
}

export function updateAddressBookEntry(id: string, alias: string, address: Address): boolean {
  const entries = loadAddressBook();
  const idx = entries.findIndex(e => e.id === id);
  if (idx === -1) return false;
  entries[idx].alias = alias;
  entries[idx].address = address;
  saveAddressBook(entries);
  return true;
}

export function deleteAddressBookEntry(id: string): boolean {
  const entries = loadAddressBook();
  const idx = entries.findIndex(e => e.id === id);
  if (idx === -1) return false;
  entries.splice(idx, 1);
  saveAddressBook(entries);
  return true;
}

export function clearAddressBook(): void {
  ensureDataDir();
  fs.writeFileSync(ADDRESS_BOOK_FILE, '[]', 'utf-8');
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function generateTrackingNumber(code: string): string {
  const prefix: Record<string, string> = {
    SF: 'SF',
    YTO: 'YT',
    ZTO: 'ZT',
    YD: 'YD',
    JT: 'JT',
  };
  const p = prefix[code] || 'EX';
  const num = Math.floor(Math.random() * 9000000000000) + 1000000000000;
  return `${p}${num}`;
}
