'use client';

import { useState, useEffect } from 'react';
import { ProviderConfig, PROVIDER_TEMPLATES } from '@/lib/ai-provider';
import { getSession, clearSession, deleteUser, getInitials } from '@/lib/auth';
import { saveSetting, getSetting, clearUserData } from '@/lib/database';

const PROVIDER_CONFIG_KEY = 'km_provider_config';
const DEFAULT_API_KEY = 'tp-c6witygg7p991mu288ko1vhu2qb0lxchjmydcgaxpkt5hdb3';
const DEFAULT_BASE_URL = 'https://token-plan-cn.xiaomimimo.com/v1';
const DEFAULT_MODEL = 'mimo-v2.5-pro';

export default function SettingsPage() {
  const [session, setSession] = useState(getSession());
  const [provider, setProvider] = useState('xiaomi');
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL);
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [saved, setSaved] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadConfig(); }, []);

  async function loadConfig() {
    try {
      const savedConfig = await getSetting(PROVIDER_CONFIG_KEY);
      if (savedConfig) {
        const config: ProviderConfig = JSON.parse(savedConfig);
        setProvider(config.id);
        setBaseUrl(config.baseUrl);
        setModel(config.model);
        setApiKey(config.apiKey);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function handleSave() {
    try {
      await saveSetting(PROVIDER_CONFIG_KEY, JSON.stringify({ id: provider, name: PROVIDER_TEMPLATES.find((t) => t.id === provider)?.name || provider, apiKey, baseUrl, model }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) { console.error(e); }
  }

  function handleLogout() {
    clearSession();
    window.location.href = '/';
  }

  async function handleDeleteAccount() {
    if (!session) return;
    if (confirm('确定注销账户？所有数据将被永久删除。')) {
      deleteUser(session.userId);
      clearSession();
      window.location.href = '/';
    }
  }

  async function handleClearData() {
    if (confirm('确定清除所有对话记录？')) {
      await clearUserData();
      window.location.href = '/';
    }
  }

  function handleProviderChange(id: string) {
    setProvider(id);
    const t = PROVIDER_TEMPLATES.find((t) => t.id === id);
    if (t) { setBaseUrl(t.baseUrl); setModel(t.model); if (id === 'xiaomi') setApiKey(DEFAULT_API_KEY); }
  }

  if (loading) return <div className="min-h-screen bg-[#f7f8fa] flex items-center justify-center"><div className="animate-pulse text-gray-400">加载中...</div></div>;

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4 shadow-sm">
        <a href="/" className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </a>
        <h1 className="text-lg font-semibold text-gray-800">设置</h1>
        {session && (
          <div className="ml-auto flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold" style={{ backgroundColor: session.color }}>{getInitials(session.username)}</div>
            <span className="text-sm text-gray-600">{session.username}</span>
          </div>
        )}
      </div>

      <div className="max-w-xl mx-auto p-6 space-y-6">
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-medium text-gray-500 mb-3">AI 模型</h2>
          <div className="grid grid-cols-2 gap-2">
            {PROVIDER_TEMPLATES.map((t) => (
              <button key={t.id} onClick={() => handleProviderChange(t.id)}
                className={`p-3 rounded-xl text-left text-sm transition-all ${provider === t.id ? 'bg-blue-50 border-2 border-blue-400 text-blue-700 font-medium' : 'bg-gray-50 border-2 border-transparent text-gray-600 hover:bg-gray-100'}`}>
                {t.id === 'xiaomi' && <span className="mr-1">✓</span>}{t.name}
              </button>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-medium text-gray-500 mb-3">API Key</h2>
          <div className="relative">
            <input type={showKey ? 'text' : 'password'} value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-..."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 pr-10 transition-all" />
            <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">{showKey ? '🙈' : '👁️'}</button>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-medium text-gray-500 mb-3">API 地址</h2>
          <input type="url" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all" />
        </section>

        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-medium text-gray-500 mb-3">模型名称</h2>
          <input type="text" value={model} onChange={(e) => setModel(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all" />
        </section>

        <button onClick={handleSave} className="w-full bg-blue-500 hover:bg-blue-600 text-white rounded-xl py-3 text-sm font-medium transition-all shadow-sm active:scale-[0.99]">
          {saved ? '✓ 已保存' : '保存设置'}
        </button>

        <button onClick={handleLogout} className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl py-3 text-sm font-medium transition-colors">
          退出登录
        </button>

        <section className="bg-white rounded-2xl border border-red-100 p-5 space-y-3">
          <h2 className="text-sm font-medium text-red-400">危险操作</h2>
          <button onClick={handleClearData} className="w-full bg-red-50 hover:bg-red-100 text-red-500 rounded-xl px-4 py-2 text-sm transition-colors">清除所有对话</button>
          <button onClick={handleDeleteAccount} className="w-full bg-red-50 hover:bg-red-100 text-red-500 rounded-xl px-4 py-2 text-sm transition-colors">注销账户</button>
        </section>
      </div>
    </div>
  );
}
