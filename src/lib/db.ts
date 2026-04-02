import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure data dir exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure users file exists
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([]));
}

function getUsers() {
  const data = fs.readFileSync(USERS_FILE, 'utf-8');
  return JSON.parse(data);
}

function saveUsers(users: any[]) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

export function hashPassword(password: string) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function findUserByEmail(email: string) {
  const users = getUsers();
  return users.find((u: any) => u.email === email);
}

export function createUser(email: string, passwordHash: string) {
  const users = getUsers();
  const id = crypto.randomUUID();
  const newUser = { id, email, passwordHash, createdAt: new Date().toISOString() };
  users.push(newUser);
  saveUsers(users);
  return { id, email };
}

// Simple deterministic token for demo (In prod, use JWT/Session)
export function createToken(userId: string, email: string) {
  const payload = JSON.stringify({ userId, email });
  const base64 = Buffer.from(payload).toString('base64');
  // Simple signature simulation
  const signature = crypto.createHmac('sha256', 'super-secret').update(base64).digest('hex');
  return `${base64}.${signature}`;
}

export function verifyToken(token: string) {
  if (!token) return null;
  const [base64, signature] = token.split('.');
  if (!base64 || !signature) return null;
  
  const expectedSignature = crypto.createHmac('sha256', 'super-secret').update(base64).digest('hex');
  if (signature !== expectedSignature) return null;

  try {
    const payload = JSON.parse(Buffer.from(base64, 'base64').toString('utf-8'));
    return payload;
  } catch (e) {
    return null;
  }
}
