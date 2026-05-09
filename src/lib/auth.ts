// User authentication & management
// Password derives encryption key — no server, all local

export interface User {
  id: string;
  username: string;
  passwordHash: string; // PBKDF2 hash for verification
  salt: string;         // unique per user
  color: string;
  createdAt: string;
}

const USERS_KEY = 'km_users';
const SESSION_KEY = 'km_session';

const COLORS = ['#4f6ef7', '#e11d48', '#059669', '#d97706', '#7c3aed', '#0891b2', '#be185d', '#65a30d'];

// ---- Utility ----

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

function getRandomBytes(length: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(length));
}

// ---- Crypto ----

async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const saltBytes = base64ToArrayBuffer(salt);
  const hashBuffer = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: new Uint8Array(saltBytes), iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return arrayBufferToBase64(hashBuffer);
}

// Derive encryption key from password (for data encryption)
export async function deriveEncryptionKey(password: string, salt: string): Promise<string> {
  return hashPassword(password, salt);
}

// ---- User CRUD ----

function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(USERS_KEY);
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

function saveUsers(users: User[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getUsersList(): Omit<User, 'passwordHash'>[] {
  return getUsers().map(({ passwordHash, ...rest }) => rest);
}

export async function registerUser(username: string, password: string): Promise<{ user: User; encKey: string } | { error: string }> {
  const users = getUsers();

  // Check duplicate
  if (users.find((u) => u.username === username.trim())) {
    return { error: '用户名已存在' };
  }

  if (username.trim().length < 1) {
    return { error: '用户名不能为空' };
  }

  if (password.length < 4) {
    return { error: '密码至少 4 位' };
  }

  const salt = arrayBufferToBase64(getRandomBytes(32).buffer as ArrayBuffer);
  const passwordHash = await hashPassword(password, salt);
  const encKey = await deriveEncryptionKey(password, salt);

  const user: User = {
    id: crypto.randomUUID(),
    username: username.trim(),
    passwordHash,
    salt,
    color: COLORS[users.length % COLORS.length],
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  saveUsers(users);
  return { user, encKey };
}

export async function loginUser(username: string, password: string): Promise<{ user: User; encKey: string } | { error: string }> {
  const users = getUsers();
  const user = users.find((u) => u.username === username.trim());

  if (!user) {
    return { error: '用户不存在' };
  }

  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) {
    return { error: '密码错误' };
  }

  const encKey = await deriveEncryptionKey(password, user.salt);
  return { user, encKey };
}

// ---- Session ----

export interface Session {
  userId: string;
  username: string;
  color: string;
  encKey: string; // derived from password, used for data encryption
}

export function saveSession(session: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function getSession(): Session | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function deleteUser(userId: string) {
  const users = getUsers().filter((u) => u.id !== userId);
  saveUsers(users);

  // Clean up user data
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.includes(`_${userId}_`)) keysToRemove.push(key);
  }
  keysToRemove.forEach((k) => localStorage.removeItem(k));
}

export function getInitials(name: string): string {
  return name.slice(0, 1).toUpperCase();
}
