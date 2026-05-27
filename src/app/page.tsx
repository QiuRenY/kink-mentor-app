'use client';

import { useState, useEffect, useRef } from 'react';
import { App } from '@capacitor/app';
import AuthPage from '@/components/AuthPage';
import ConversationList from '@/components/ConversationList';
import ChatMessage from '@/components/ChatMessage';
import ChatInput from '@/components/ChatInput';
import { DisplayMessage } from '@/hooks/useChat';
import { ProviderConfig, streamChatMessage } from '@/lib/ai-provider';
import { Session, getSession, clearSession } from '@/lib/auth';
import { getConversations, createConversation, deleteConversation, updateConversationTitle, getMessages, saveMessage, getSetting, saveSetting } from '@/lib/database';
import { encryptData, decryptData } from '@/lib/encryption';
import { getRelevantKnowledge, MentorMode } from '@/lib/knowledge';
import { v4 as uuidv4 } from 'uuid';
import SettingsPage from '@/components/SettingsPage';

const DEFAULT_CONFIG: ProviderConfig = {
  id: 'xiaomi', name: '小米大模型 (MiMo)',
  apiKey: 'tp-c6witygg7p991mu288ko1vhu2qb0lxchjmydcgaxpkt5hdb3',
  baseUrl: 'https://token-plan-cn.xiaomimimo.com/v1', model: 'mimo-v2.5-pro',
};

const BDSM_PROMPTS = [
  { text: '什么是 safeword？为什么这么重要？', tag: '安全知识', icon: 'shield' },
  { text: '第一次跟 sub 见面聊什么？', tag: '聊天策略', icon: 'chat' },
  { text: '帮我分析一下这段聊天记录', tag: '心理分析', icon: 'search' },
  { text: '怎么建立 D/s 关系中的信任？', tag: '关系指导', icon: 'handshake' },
  { text: 'Brat 类型的 sub 怎么应对？', tag: '角色指南', icon: 'users' },
  { text: '场景结束后的 aftercare 怎么做？', tag: '事后关怀', icon: 'heart' },
];

const DATING_PROMPTS = [
  { text: '她这样说，我该怎么回？', tag: '话术指导', icon: 'chat' },
  { text: '帮我分析一下这段聊天记录', tag: '信号判断', icon: 'search' },
  { text: '怎么开场白不尴尬？', tag: '开场技巧', icon: 'handshake' },
  { text: '她对我有没有兴趣？', tag: '心理分析', icon: 'users' },
  { text: '怎么从线上约到线下？', tag: '邀约策略', icon: 'heart' },
  { text: '第一次约会聊什么？', tag: '约会规划', icon: 'shield' },
];

function QuickIcon({ icon, className }: { icon: string; className?: string }) {
  const cls = `w-6 h-6 ${className || ''}`;
  switch (icon) {
    case 'shield': return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>;
    case 'chat': return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" /></svg>;
    case 'search': return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>;
    case 'handshake': return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.05 4.575a1.575 1.575 0 10-3.15 0v3m3.15-3v-1.5a1.575 1.575 0 013.15 0v1.5m-3.15 0l-.075 5.925m3.075-5.925v5.925m0 0l-.075 5.925m3.075-5.925l.075 5.925M6 18.75a1.575 1.575 0 100-3.15 1.575 1.575 0 000 3.15zm12 0a1.575 1.575 0 100-3.15 1.575 1.575 0 000 3.15z" /></svg>;
    case 'users': return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>;
    case 'heart': return <svg className={cls} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>;
    default: return null;
  }
}

const PROVIDER_CONFIG_KEY = 'km_provider_config';

export default function ChatPage() {
  const [session, setSession] = useState<Session | null>(() => {
    // 同步读取，避免闪烁
    try {
      const raw = localStorage.getItem('km_session');
      return raw ? JSON.parse(raw) : null;
    } catch { return null;
    }
  });
  const [authChecked, setAuthChecked] = useState(() => {
    // 如果已有 session，直接标记为已检查，跳过加载界面
    try {
      return !!localStorage.getItem('km_session');
    } catch { return false; }
  });
  const [providerConfig, setProviderConfig] = useState<ProviderConfig>(DEFAULT_CONFIG);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentConvId, setCurrentConvId] = useState<string | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState<'chat' | 'settings'>('chat');
  const [mentorMode, setMentorMode] = useState<MentorMode>(() => {
    try {
      const saved = localStorage.getItem('km_mentor_mode');
      return (saved === 'dating' || saved === 'bdsm') ? saved : 'bdsm';
    } catch { return 'bdsm'; }
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 二次校验，确保 session 有效
    const s = getSession();
    if (s && !session) setSession(s);
    if (!s && session) setSession(null);
    setAuthChecked(true);
  }, []);

  useEffect(() => {
    if (!session) return;
    loadProviderConfig();
  }, [session]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Close menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    }
    if (showMenu) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showMenu]);

  // Android hardware back button
  useEffect(() => {
    const handleBackButton = () => {
      if (page === 'settings') {
        setPage('chat');
      } else if (sidebarOpen) {
        setSidebarOpen(false);
      } else if (showMenu) {
        setShowMenu(false);
      } else {
        App.exitApp();
      }
    };
    App.addListener('backButton', handleBackButton);
    return () => { App.removeAllListeners(); };
  }, [page, sidebarOpen, showMenu]);

  async function loadProviderConfig() {
    try {
      const saved = await getSetting(PROVIDER_CONFIG_KEY);
      if (saved) { setProviderConfig(JSON.parse(saved)); }
      else { await saveSetting(PROVIDER_CONFIG_KEY, JSON.stringify(DEFAULT_CONFIG)); }
    } catch { setProviderConfig(DEFAULT_CONFIG); }
  }

  function handleAuth(s: Session) { setSession(s); setMessages([]); setCurrentConvId(null); setError(null); }
  function handleLogout() { clearSession(); setSession(null); setMessages([]); setCurrentConvId(null); setPage('chat'); }

  function toggleMentorMode() {
    const newMode: MentorMode = mentorMode === 'bdsm' ? 'dating' : 'bdsm';
    setMentorMode(newMode);
    try { localStorage.setItem('km_mentor_mode', newMode); } catch {}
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
      setSidebarOpen(false);
    } catch (e) { console.error(e); }
  }

  function startNewConversation() { setMessages([]); setCurrentConvId(null); setError(null); setSidebarOpen(false); }

  async function handleDeleteConversation(id: string) {
    await deleteConversation(id);
    if (currentConvId === id) startNewConversation();
  }

  async function exportConversation() {
    if (!messages.length) return;
    let md = `# Whispr 密语 对话记录\n\n导出时间：${new Date().toLocaleString('zh-CN')}\n\n---\n\n`;
    for (const msg of messages) {
      const role = msg.role === 'user' ? '你' : 'Whispr';
      md += `### ${role} · ${new Date(msg.timestamp).toLocaleString('zh-CN')}\n\n${msg.content}\n\n---\n\n`;
    }

    // Try Web Share API (works on Android)
    if (navigator.share) {
      try {
        const blob = new Blob([md], { type: 'text/plain' });
        const file = new File([blob], `whispr-${new Date().toISOString().slice(0, 10)}.txt`, { type: 'text/plain' });
        await navigator.share({ title: 'Whispr 对话', text: md });
        setShowMenu(false);
        return;
      } catch {}
    }
    // Fallback: copy to clipboard
    try {
      await navigator.clipboard.writeText(md);
      alert('对话已复制到剪贴板');
    } catch {
      prompt('复制以下内容：', md);
    }
    setShowMenu(false);
  }

  async function sendMessage(content: string, images?: string[]) {
    if ((!content.trim() && (!images || images.length === 0)) || isLoading) return;
    setError(null);

    const userMsgId = uuidv4();
    const assistantMsgId = uuidv4();
    const now = new Date().toISOString();

    let convId = currentConvId;
    if (!convId) {
      convId = uuidv4();
      await createConversation(convId, (content || '图片消息').slice(0, 20) + ((content || '图片消息').length > 20 ? '...' : ''));
      setCurrentConvId(convId);
    }

    const currentMode = mentorMode;
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', content, timestamp: now, images, mode: currentMode },
      { id: assistantMsgId, role: 'assistant', content: '', timestamp: new Date().toISOString(), isStreaming: true, mode: currentMode },
    ]);

    const encContent = await encryptData(content || '[图片]');
    await saveMessage(userMsgId, convId, 'user', encContent);
    setIsLoading(true);

    try {
      const knowledge = getRelevantKnowledge(content || '图片分析', mentorMode);

      // Build messages array with images
      const apiMessages: Array<{ role: string; content: string | Array<{ type: string; text?: string; image_url?: { url: string } }> }> = [
        { role: 'system', content: knowledge },
        ...messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
      ];

      // Add user message with images
      if (images && images.length > 0) {
        const contentArray: Array<{ type: string; text?: string; image_url?: { url: string } }> = [];
        if (content) {
          contentArray.push({ type: 'text', text: content });
        }
        images.forEach(img => {
          contentArray.push({ type: 'image_url', image_url: { url: img } });
        });
        // Add instruction for chat screenshot analysis
        if (images.length > 0 && !content) {
          contentArray.unshift({ type: 'text', text: '请分析这张聊天截图，识别图中的对话内容。根据气泡位置区分发言身份：右侧气泡是我方发言，左侧气泡是对方发言，系统消息单独列出。请分板块罗列我方和对方的对话原文，不篡改文字，模糊内容标注无法识别。' });
        }
        apiMessages.push({ role: 'user', content: contentArray as any });
      } else {
        apiMessages.push({ role: 'user', content });
      }

      const stream = streamChatMessage(providerConfig, apiMessages as any);

      let fullResponse = '';
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages((prev) => prev.map((m) => m.id === assistantMsgId ? { ...m, content: fullResponse } : m));
      }

      if (!fullResponse) throw new Error('AI 没有返回内容');

      const encResponse = await encryptData(fullResponse);
      await saveMessage(assistantMsgId, convId, 'assistant', encResponse);

      if (messages.length === 0) {
        await updateConversationTitle(convId, (content || '图片消息').slice(0, 20) + ((content || '图片消息').length > 20 ? '...' : ''));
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

  if (!authChecked) return <div className="full-height bg-[#F7F8FA]" />;
  if (!session) return <AuthPage onAuth={handleAuth} />;

  // Settings page (inline, works in Capacitor)
  if (page === 'settings') {
    return <SettingsPage onBack={() => setPage('chat')} onLogout={handleLogout} />;
  }

  return (
    <div className="full-height flex bg-[#F7F8FA]" style={{ overflow: 'hidden' }}>
      {/* Sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/20 z-40" style={{ display: 'block' }} onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar — always in DOM for lg, conditional show for mobile */}
      <div
        className="shrink-0"
        style={{
          width: sidebarOpen ? '260px' : '0px',
          minWidth: sidebarOpen ? '260px' : '0px',
          overflow: 'hidden',
          position: sidebarOpen ? 'fixed' : 'relative',
          top: sidebarOpen ? 0 : 'auto',
          left: sidebarOpen ? 0 : 'auto',
          bottom: sidebarOpen ? 0 : 'auto',
          zIndex: sidebarOpen ? 50 : 'auto',
          transition: 'width 0.2s, min-width 0.2s',
        }}
      >
        <div style={{ width: '260px', height: '100%' }}>
          <ConversationList
            profileId={session.userId}
            currentId={currentConvId}
            onSelect={loadConversation}
            onNew={startNewConversation}
            onDelete={handleDeleteConversation}
            onSettings={() => { setPage('settings'); setSidebarOpen(false); }}
          />
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col" style={{ minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
        {/* Top nav — 56px, white, with dividers */}
        <div className="flex items-center justify-between px-3 bg-white border-b border-[#E5E6EB] shrink-0" style={{ height: '56px' }}>
          {/* Hamburger */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex items-center justify-center rounded-xl hover:bg-[#F2F3F5] active:scale-95 transition-all shrink-0"
            style={{ width: '44px', height: '44px' }}
          >
            <svg className="w-[22px] h-[22px] text-[#333333]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>

          {/* Title */}
          <div className="flex items-center" style={{ gap: '8px' }}>
            <img src={mentorMode === 'dating' ? '/avatar-dating.svg' : '/avatar.svg'} alt="Whispr" className="rounded-lg" style={{ width: '28px', height: '28px' }} />
            <span className="font-semibold text-[#333333]" style={{ fontSize: '15px', whiteSpace: 'nowrap' }}>{mentorMode === 'dating' ? '恋爱教练' : '密语导师'}</span>
            <button
              onClick={toggleMentorMode}
              className={`rounded-full font-medium transition-all active:scale-95 ${
                mentorMode === 'dating'
                  ? 'bg-[#FF6B6B] text-white'
                  : 'bg-[#1677FF] text-white'
              }`}
              style={{ padding: '4px 10px', fontSize: '12px', whiteSpace: 'nowrap' }}
              title={mentorMode === 'dating' ? '切换到深度关系导师' : '切换到恋爱教练'}
            >
              {mentorMode === 'dating' ? '💕 恋爱' : '🔗 深度'}
            </button>
          </div>

          {/* Menu */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className={`flex items-center justify-center rounded-xl hover:bg-[#F2F3F5] active:scale-95 transition-all ${showMenu ? 'bg-[#F2F3F5]' : ''}`}
              style={{ width: '44px', height: '44px' }}
            >
              <svg className="w-[22px] h-[22px] text-[#333333]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z" />
              </svg>
            </button>
            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-[#E5E6EB] py-1 z-50 animate-fade-in">
                <button
                  onClick={exportConversation}
                  className="w-full text-left px-4 py-2.5 text-[14px] text-[#333333] hover:bg-[#F7F8FA] active:bg-[#F2F3F5] transition-colors flex items-center"
                  style={{ gap: '10px' }}
                >
                  <svg className="w-[18px] h-[18px] text-[#8C8C8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
                  导出对话
                </button>
                <button
                  onClick={() => { setPage('settings'); setShowMenu(false); }}
                  className="w-full text-left px-4 py-2.5 text-[14px] text-[#333333] hover:bg-[#F7F8FA] transition-colors flex items-center"
                  style={{ gap: '10px' }}
                >
                  <svg className="w-[18px] h-[18px] text-[#8C8C8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  设置
                </button>
                <div className="h-px bg-[#E5E6EB] my-1" />
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 text-[14px] text-[#FF4D4F] hover:bg-[#FFF1F0] active:bg-[#FFCCC7] transition-colors flex items-center"
                  style={{ gap: '10px' }}
                >
                  <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" /></svg>
                  退出登录
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1" style={{ overflowY: 'auto', minHeight: 0 }} onClick={() => { if (showMenu) setShowMenu(false); }}>
          {messages.length === 0 ? (
            <div className="flex flex-col items-center" style={{ paddingTop: '6vh', paddingLeft: '16px', paddingRight: '16px' }}>
              <div style={{ maxWidth: '640px', width: '100%' }}>
                {/* Welcome */}
                <div className="text-center animate-fade-in" style={{ marginBottom: '32px' }}>
                  <img src={mentorMode === 'dating' ? '/avatar-dating.svg' : '/avatar.svg'} alt="Whispr" className="rounded-2xl mx-auto" style={{ width: '64px', height: '64px', marginBottom: '16px' }} />
                  <h1 className="font-bold text-[#333333]" style={{ fontSize: '24px', marginBottom: '10px' }}>你好，{session.username}</h1>
                  <p className="text-[#8C8C8C]" style={{ fontSize: '14px', lineHeight: '1.5' }}>{mentorMode === 'dating' ? '你的恋爱社交教练 · 聊天技巧 · 约会指导' : '你的私密关系导师 · 圈内知识 · 聊天策略'}</p>
                </div>

                {/* Input */}
                <ChatInput onSend={sendMessage} isLoading={isLoading} onCancel={() => {}} compact />

                {/* Quick prompts — 2x3 grid */}
                <div className="grid animate-slide-up" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginTop: '28px' }}>
                  {(mentorMode === 'dating' ? DATING_PROMPTS : BDSM_PROMPTS).map((q, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(q.text)}
                      className="group bg-[#F2F3F5] hover:bg-[#E5E6EB] active:scale-[0.98] rounded-[14px] flex flex-col items-start justify-between text-left transition-all"
                      style={{ padding: '14px 16px', minHeight: '100px' }}
                    >
                      <QuickIcon icon={q.icon} className="text-[#1677FF] group-hover:text-[#4096FF] transition-colors" />
                      <div className="w-full">
                        <span className="block text-[14px] text-[#8C8C8C] mb-0.5">{q.tag}</span>
                        <p className="text-[15px] text-[#333333] leading-[1.4] line-clamp-2">{q.text}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto py-5 px-4 md:px-6 pb-4">
              {messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)}
              {error && (
                <div className="mb-4 animate-fade-in">
                  <div className="rounded-[14px] bg-[#FFF1F0] border border-[#FFCCC7] px-4 py-3 text-[14px] text-[#FF4D4F] flex items-center gap-2">
                    <span>⚠️</span><span>{error}</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Bottom input */}
        {messages.length > 0 && (
          <div className="bg-[#F7F8FA] border-t border-[#E5E6EB] shrink-0">
            <ChatInput onSend={sendMessage} isLoading={isLoading} onCancel={() => {}} />
          </div>
        )}
      </div>
    </div>
  );
}
