// Local encrypted database — pure localStorage, no external dependencies

import { getSession } from './auth';

export interface Conversation { id: string; title: string; created_at: string; updated_at: string; }
export interface Message { id: string; conversation_id: string; role: 'user' | 'assistant' | 'system'; content: string; created_at: string; }

function prefix(userId: string) { return `km_${userId}_`; }
function convKey(userId: string) { return prefix(userId) + 'conversations'; }
function msgKey(userId: string, convId: string) { return prefix(userId) + 'msgs_' + convId; }
function settingKey(userId: string, key: string) { return prefix(userId) + 'setting_' + key; }

function requireSession() {
  const session = getSession();
  if (!session) throw new Error('未登录');
  return session;
}

// ---- Conversations ----

export async function getConversations(): Promise<Conversation[]> {
  const { userId } = requireSession();
  const raw = localStorage.getItem(convKey(userId));
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

export async function createConversation(id: string, title: string) {
  const { userId } = requireSession();
  const convs = await getConversations();
  convs.unshift({ id, title, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
  localStorage.setItem(convKey(userId), JSON.stringify(convs));
}

export async function deleteConversation(id: string) {
  const { userId } = requireSession();
  const convs = (await getConversations()).filter((c) => c.id !== id);
  localStorage.setItem(convKey(userId), JSON.stringify(convs));
  localStorage.removeItem(msgKey(userId, id));
}

export async function updateConversationTitle(id: string, title: string) {
  const { userId } = requireSession();
  const convs = await getConversations();
  const conv = convs.find((c) => c.id === id);
  if (conv) { conv.title = title; conv.updated_at = new Date().toISOString(); }
  localStorage.setItem(convKey(userId), JSON.stringify(convs));
}

// ---- Messages ----

export async function getMessages(conversationId: string): Promise<Message[]> {
  const { userId } = requireSession();
  const raw = localStorage.getItem(msgKey(userId, conversationId));
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

export async function saveMessage(id: string, conversationId: string, role: 'user' | 'assistant' | 'system', content: string) {
  const { userId } = requireSession();
  const msgs = await getMessages(conversationId);
  msgs.push({ id, conversation_id: conversationId, role, content, created_at: new Date().toISOString() });
  localStorage.setItem(msgKey(userId, conversationId), JSON.stringify(msgs));
}

// ---- Settings ----

export async function getSetting(key: string): Promise<string | null> {
  const { userId } = requireSession();
  return localStorage.getItem(settingKey(userId, key));
}

export async function saveSetting(key: string, value: string) {
  const { userId } = requireSession();
  localStorage.setItem(settingKey(userId, key), value);
}

// ---- Clear user data ----

export async function clearUserData() {
  const { userId } = requireSession();
  const keysToRemove: string[] = [];
  const p = prefix(userId);
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(p)) keysToRemove.push(key);
  }
  keysToRemove.forEach((k) => localStorage.removeItem(k));
}
