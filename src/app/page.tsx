'use client';

import { useState, useEffect, useRef } from 'react';
import AuthPage from '@/components/AuthPage';
import ConversationList from '@/components/ConversationList';
import ChatMessage from '@/components/ChatMessage';
import ChatInput from '@/components/ChatInput';
import { DisplayMessage } from '@/hooks/useChat';
import { ProviderConfig, streamChatMessage } from '@/lib/ai-provider';
import { Session, getSession, clearSession, getInitials } from '@/lib/auth';
import { getConversations, createConversation, deleteConversation, updateConversationTitle, getMessages, saveMessage, getSetting, saveSetting } from '@/lib/database';
import { encryptData, decryptData } from '@/lib/encryption';
import { getRelevantKnowledge } from '@/lib/knowledge';
import { v4 as uuidv4 } from 'uuid';

const DEFAULT_CONFIG: ProviderConfig = {
  id: 'xiaomi', name: '小米大模型 (MiMo)',
  apiKey: 'tp-c6witygg7p991mu288ko1vhu2qb0lxchjmydcgaxpkt5hdb3',
  baseUrl: 'https://token-plan-cn.xiaomimimo.com/v1', model: 'mimo-v2.5-pro',
};

const QUICK_PROMPTS = [
  { text: '什么是 safeword？为什么这么重要？', icon: '🛡️', tag: '安全知识' },
  { text: '第一次跟 sub 见面聊什么？', icon: '💬', tag: '聊天策略' },
  { text: '帮我分析一下这段聊天记录', icon: '🔍', tag: '心理分析' },
  { text: '怎么建立 D/s 关系中的信任？', icon: '🤝', tag: '关系指导' },
  { text: 'Brat 类型的 sub 怎么应对？', icon: '😏', tag: '角色指南' },
  { text: '场景结束后的 aftercare 怎么做？', icon: '🧸', tag: '事后关怀' },
];

const PROVIDER_CONFIG_KEY = 'km_provider_config';
const THEME_KEY = 'km_theme';

export default function ChatPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [providerConfig, setProviderConfig] = useState<ProviderConfig>(DEFAULT_CONFIG);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentConvId, setCurrentConvId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [showMenu, setShowMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = getSession();
    if (s) setSession(s);
    setAuthChecked(true);
    const savedTheme = localStorage.getItem(THEME_KEY) as 'light' | 'dark' | null;
    if (savedTheme) setTheme(savedTheme);
  }, []);

  useEffect(() => {
    if (!session) return;
    loadProviderConfig();
  }, [session]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function loadProviderConfig() {
    try {
      const saved = await getSetting(PROVIDER_CONFIG_KEY);
      if (saved) { setProviderConfig(JSON.parse(saved)); }
      else { await saveSetting(PROVIDER_CONFIG_KEY, JSON.stringify(DEFAULT_CONFIG)); }
    } catch { setProviderConfig(DEFAULT_CONFIG); }
  }

  function handleAuth(s: Session) { setSession(s); setMessages([]); setCurrentConvId(null); setError(null); }
  function handleLogout() { clearSession(); setSession(null); setMessages([]); setCurrentConvId(null); }

  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem(THEME_KEY, next);
  }

  async function loadConversation(convId: string) {
    try {
      const encryptedMsgs = await getMessages(convId);
      const decrypted: DisplayMessage[] = [];
      for (const msg of encryptedMsgs) {
        const content = await decryptData(msg.content);
        decrypted.push({ id: msg.id, role: msg.role as 'user' | 'assistant', content, timestamp: msg.created_at });
      }
      setMessages(decrypted);
      setCurrentConvId(convId);
      setError(null);
    } catch (e) { console.error(e); }
  }

  function startNewConversation() { setMessages([]); setCurrentConvId(null); setError(null); }

  async function handleDeleteConversation(id: string) {
    await deleteConversation(id);
    if (currentConvId === id) startNewConversation();
  }

  // Export conversation as markdown
  async function exportConversation() {
    if (!messages.length) return;
    let md = `# Kink Mentor 对话记录\n\n`;
    md += `导出时间：${new Date().toLocaleString('zh-CN')}\n\n---\n\n`;
    for (const msg of messages) {
      const role = msg.role === 'user' ? '👤 你' : '🔮 Kink Mentor';
      const time = new Date(msg.timestamp).toLocaleString('zh-CN');
      md += `### ${role} · ${time}\n\n${msg.content}\n\n---\n\n`;
    }
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kink-mentor-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMenu(false);
  }

  async function sendMessage(content: string) {
    if (!content.trim() || isLoading) return;
    setError(null);

    const userMsgId = uuidv4();
    const assistantMsgId = uuidv4();
    const now = new Date().toISOString();

    let convId = currentConvId;
    if (!convId) {
      convId = uuidv4();
      await createConversation(convId, content.slice(0, 20) + (content.length > 20 ? '...' : ''));
      setCurrentConvId(convId);
    }

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', content, timestamp: now },
      { id: assistantMsgId, role: 'assistant', content: '', timestamp: new Date().toISOString(), isStreaming: true },
    ]);

    const encContent = await encryptData(content);
    await saveMessage(userMsgId, convId, 'user', encContent);
    setIsLoading(true);

    try {
      // Get relevant knowledge based on user message
      const knowledge = getRelevantKnowledge(content);

      const stream = streamChatMessage(providerConfig, [
        { role: 'system', content: knowledge },
        ...messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content },
      ]);

      let fullResponse = '';
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages((prev) => prev.map((m) => m.id === assistantMsgId ? { ...m, content: fullResponse } : m));
      }

      if (!fullResponse) throw new Error('AI 没有返回内容');

      const encResponse = await encryptData(fullResponse);
      await saveMessage(assistantMsgId, convId, 'assistant', encResponse);

      if (messages.length === 0) {
        await updateConversationTitle(convId, content.slice(0, 20) + (content.length > 20 ? '...' : ''));
      }

      setMessages((prev) => prev.map((m) => m.id === assistantMsgId ? { ...m, isStreaming: false } : m));
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '请求失败';
      setError(msg);
      setMessages((prev) => prev.map((m) => m.id === assistantMsgId ? { ...m, content: `⚠️ ${msg}`, isStreaming: false } : m));
    } finally {
      setIsLoading(false);
    }
  }

  if (!authChecked) return <div className="h-screen bg-[#f7f8fa] flex items-center justify-center"><div className="animate-pulse text-gray-400">加载中...</div></div>;
  if (!session) return <AuthPage onAuth={handleAuth} />;

  const isDark = theme === 'dark';
  const bg = isDark ? '#1a1a2e' : '#f7f8fa';
  const bgCard = isDark ? '#16213e' : '#ffffff';
  const textPrimary = isDark ? '#e2e8f0' : '#1a1a2e';
  const textSecondary = isDark ? '#94a3b8' : '#6b7280';
  const border = isDark ? '#334155' : '#e5e7eb';

  return (
    <div className="h-screen flex" style={{ background: bg, color: textPrimary }}>
      <ConversationList profileId={session.userId} currentId={currentConvId} onSelect={loadConversation} onNew={startNewConversation} onDelete={handleDeleteConversation} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2" style={{ borderBottom: `1px solid ${border}` }}>
          <div className="flex items-center gap-2">
            <img src="/icon.svg" alt="KM" className="w-7 h-7 rounded-lg" />
            <span className="text-sm font-medium" style={{ color: textPrimary }}>Kink Mentor</span>
          </div>
          <div className="flex items-center gap-1">
            {/* Theme toggle */}
            <button onClick={toggleTheme} className="p-2 rounded-lg hover:opacity-80 transition-opacity" title={isDark ? '浅色模式' : '深色模式'}>
              {isDark ? '☀️' : '🌙'}
            </button>
            {/* Menu */}
            <div className="relative">
              <button onClick={() => setShowMenu(!showMenu)} className="p-2 rounded-lg hover:opacity-80 transition-opacity">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01" /></svg>
              </button>
              {showMenu && (
                <div className="absolute right-0 top-full mt-1 w-44 rounded-xl shadow-lg py-1 z-50" style={{ background: bgCard, border: `1px solid ${border}` }}>
                  <button onClick={exportConversation} className="w-full text-left px-4 py-2.5 text-sm hover:opacity-80 transition-opacity" style={{ color: textPrimary }}>
                    📥 导出对话
                  </button>
                  <a href="/settings" className="block px-4 py-2.5 text-sm hover:opacity-80 transition-opacity" style={{ color: textPrimary }}>
                    ⚙️ 设置
                  </a>
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm hover:opacity-80 transition-opacity" style={{ color: textPrimary }}>
                    🚪 退出登录
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-start pt-[12vh] px-4 md:px-8">
              <div className="max-w-2xl w-full">
                <div className="text-center mb-8 animate-fade-in">
                  <img src="/icon.svg" alt="KM" className="w-[72px] h-[72px] rounded-2xl mx-auto mb-5 shadow-lg" />
                  <h1 className="text-2xl font-bold mb-1" style={{ color: textPrimary }}>你好，{session.username}</h1>
                  <p className="text-sm" style={{ color: textSecondary }}>你的 DOM/S 角色导师 · 圈内知识 · 聊天策略 · 心理分析</p>
                </div>
                <ChatInput onSend={sendMessage} isLoading={isLoading} onCancel={() => {}} compact />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-8 animate-slide-up">
                  {QUICK_PROMPTS.map((q, i) => (
                    <button key={i} onClick={() => sendMessage(q.text)}
                      className="group rounded-2xl p-4 text-left transition-all duration-200 shadow-sm hover:shadow-md active:scale-[0.98]"
                      style={{ background: bgCard, border: `1px solid ${border}` }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = isDark ? '#1e3a5f' : '#eff6ff')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = bgCard)}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-xl mt-0.5 group-hover:scale-110 transition-transform">{q.icon}</span>
                        <div className="flex-1 min-w-0">
                          <span className="inline-block text-[10px] px-2 py-0.5 rounded-full mb-2 font-medium" style={{ background: isDark ? '#1e3a5f' : '#eff6ff', color: '#3b82f6' }}>{q.tag}</span>
                          <p className="text-sm leading-relaxed" style={{ color: textPrimary }}>{q.text}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto py-4 px-2 pb-4">
              {messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)}
              {error && (
                <div className="px-4 mb-4 animate-fade-in">
                  <div className="rounded-xl px-4 py-3 text-sm flex items-center gap-2" style={{ background: isDark ? '#3b1111' : '#fef2f2', border: `1px solid ${isDark ? '#7f1d1d' : '#fecaca'}`, color: isDark ? '#fca5a5' : '#ef4444' }}>
                    <span>⚠️</span><span>{error}</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {messages.length > 0 && <ChatInput onSend={sendMessage} isLoading={isLoading} onCancel={() => {}} />}
      </div>
    </div>
  );
}
