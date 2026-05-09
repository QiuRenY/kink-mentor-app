// Encryption — uses key derived from user's password (stored in session)

import { getSession } from './auth';

const ALGORITHM = 'AES-GCM';
const IV_LENGTH = 12;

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

async function deriveKey(encKeyBase64: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyBytes = new Uint8Array(base64ToArrayBuffer(encKeyBase64));
  return crypto.subtle.importKey('raw', keyBytes, { name: ALGORITHM, length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function encryptData(plaintext: string): Promise<string> {
  const session = getSession();
  if (!session) return plaintext;

  const key = await deriveKey(session.encKey);
  const iv = getRandomBytes(IV_LENGTH);
  const encoder = new TextEncoder();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const encrypted = await crypto.subtle.encrypt({ name: ALGORITHM, iv: iv as any }, key, encoder.encode(plaintext));

  const combined = new Uint8Array(iv.length + new Uint8Array(encrypted).length);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encrypted), iv.length);
  return arrayBufferToBase64(combined.buffer as ArrayBuffer);
}

export async function decryptData(ciphertext: string): Promise<string> {
  const session = getSession();
  if (!session) return ciphertext;

  const key = await deriveKey(session.encKey);
  const combined = new Uint8Array(base64ToArrayBuffer(ciphertext));
  const iv = combined.slice(0, IV_LENGTH);
  const data = combined.slice(IV_LENGTH);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const decrypted = await crypto.subtle.decrypt({ name: ALGORITHM, iv: iv as any }, key, data as any);
  return new TextDecoder().decode(decrypted);
}
