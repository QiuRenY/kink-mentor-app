'use client';

import { useState, useEffect } from 'react';
import { ProviderConfig, PROVIDER_TEMPLATES, testConnection } from '@/lib/ai-provider';
import { getSession, clearSession, deleteUser, getInitials } from '@/lib/auth';
import { saveSetting, getSetting, clearUserData } from '@/lib/database';

const PROVIDER_CONFIG_KEY = 'km_provider_config';
const DEFAULT_API_KEY = 'tp-c6witygg7p991mu288ko1vhu2qb0lxchjmydcgaxpkt5hdb3';
const DEFAULT_BASE_URL = 'https://token-plan-cn.xiaomimimo.com/v1';
const DEFAULT_MODEL = 'mimo-v2.5-pro';

interface SettingsPageProps {
  onBack?: () => void;
  onLogout?: () => void;
}

export default function SettingsPage({ onBack, onLogout }: SettingsPageProps) {
  const [session, setSession] = useState(getSession());
  const [provider, setProvider] = useState('xiaomi');
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE_URL);
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [saved, setSaved] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; latency?: number } | null>(null);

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
      await saveSetting(PROVIDER_CONFIG_KEY, JSON.stringify({
        id: provider,
        name: PROVIDER_TEMPLATES.find((t) => t.id === provider)?.name || provider,
        apiKey,
        baseUrl,
        model,
      }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) { console.error(e); }
  }

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const result = await testConnection({ id: provider, name: '', apiKey, baseUrl, model });
      setTestResult(result);
    } catch (e: any) {
      setTestResult({ success: false, message: `测试失败: ${e.message}` });
    } finally {
      setTesting(false);
    }
  }

  function handleLogout() {
    if (onLogout) { onLogout(); }
    else { clearSession(); window.location.href = '/'; }
  }

  async function handleDeleteAccount() {
    if (!session) return;
    if (confirm('确定注销账户？所有数据将被永久删除。')) {
      deleteUser(session.userId);
      clearSession();
      if (onLogout) { onLogout(); }
      else { window.location.href = '/'; }
    }
  }

  async function handleClearData() {
    if (confirm('确定清除所有对话记录？')) {
      await clearUserData();
      if (onBack) { onBack(); }
      else { window.location.href = '/'; }
    }
  }

  function handleProviderChange(id: string) {
    setProvider(id);
    const t = PROVIDER_TEMPLATES.find((t) => t.id === id);
    if (t) {
      setBaseUrl(t.baseUrl);
      setModel(t.model);
      if (id === 'xiaomi') setApiKey(DEFAULT_API_KEY);
      else setApiKey('');
    }
    setTestResult(null);
  }

  if (loading) return <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center"><div className="text-[#8C8C8C] text-[15px]">加载中...</div></div>;

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E6EB] px-4 h-[56px] flex items-center gap-3">
        <button
          onClick={onBack || (() => window.history.back())}
          className="w-[44px] h-[44px] flex items-center justify-center rounded-xl hover:bg-[#F2F3F5] active:scale-95 transition-all"
        >
          <svg className="w-[22px] h-[22px] text-[#333333]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>
        <span className="text-[16px] font-semibold text-[#333333]">设置</span>
        {session && (
          <div className="ml-auto flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[12px] font-medium" style={{ backgroundColor: session.color }}>{getInitials(session.username)}</div>
            <span className="text-[14px] text-[#333333]">{session.username}</span>
          </div>
        )}
      </div>

      <div className="max-w-xl mx-auto p-4 space-y-4">
        {/* AI Model */}
        <section className="bg-white rounded-2xl border border-[#E5E6EB] p-5">
          <h2 className="text-[14px] font-medium text-[#8C8C8C] mb-3">AI 模型</h2>
          <div className="grid grid-cols-2 gap-2">
            {PROVIDER_TEMPLATES.map((t) => (
              <button key={t.id} onClick={() => handleProviderChange(t.id)}
                className={`p-3 rounded-xl text-left text-[13px] transition-all ${provider === t.id ? 'bg-[#E6F4FF] border-2 border-[#1677FF] text-[#1677FF] font-medium' : 'bg-[#F7F8FA] border-2 border-transparent text-[#333333] hover:bg-[#F2F3F5] active:scale-[0.98]'}`}>
                {t.id === 'xiaomi' && <span className="mr-1">✓</span>}{t.name}
              </button>
            ))}
          </div>
        </section>

        {/* API Key */}
        <section className="bg-white rounded-2xl border border-[#E5E6EB] p-5">
          <h2 className="text-[14px] font-medium text-[#8C8C8C] mb-3">API Key</h2>
          <div className="relative">
            <input type={showKey ? 'text' : 'password'} value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-..."
              className="w-full bg-[#F7F8FA] border border-[#E5E6EB] rounded-xl px-4 py-3 text-[15px] text-[#333333] focus:outline-none focus:border-[#1677FF] pr-10 transition-colors" />
            <button onClick={() => setShowKey(!showKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C8C8C] hover:text-[#333333] text-[14px]">
              {showKey ? '🙈' : '👁️'}
            </button>
          </div>
        </section>

        {/* API URL */}
        <section className="bg-white rounded-2xl border border-[#E5E6EB] p-5">
          <h2 className="text-[14px] font-medium text-[#8C8C8C] mb-3">API 地址</h2>
          <input type="url" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)}
            className="w-full bg-[#F7F8FA] border border-[#E5E6EB] rounded-xl px-4 py-3 text-[15px] text-[#333333] focus:outline-none focus:border-[#1677FF] transition-colors" />
        </section>

        {/* Model name */}
        <section className="bg-white rounded-2xl border border-[#E5E6EB] p-5">
          <h2 className="text-[14px] font-medium text-[#8C8C8C] mb-3">模型名称</h2>
          <input type="text" value={model} onChange={(e) => setModel(e.target.value)}
            className="w-full bg-[#F7F8FA] border border-[#E5E6EB] rounded-xl px-4 py-3 text-[15px] text-[#333333] focus:outline-none focus:border-[#1677FF] transition-colors" />
        </section>

        {/* Test Connection */}
        <button
          onClick={handleTest}
          disabled={testing || !apiKey || !baseUrl}
          className={`w-full rounded-xl py-3 text-[15px] font-medium transition-all ${
            testing
              ? 'bg-[#F2F3F5] text-[#8C8C8C] cursor-not-allowed'
              : 'bg-[#F6FFED] hover:bg-[#D9F7BE] active:scale-[0.99] text-[#389E0D] border border-[#B7EB8F]'
          }`}
        >
          {testing ? '测试中...' : '🔗 测试连接'}
        </button>

        {testResult && (
          <div className={`rounded-xl p-4 text-[14px] ${
            testResult.success
              ? 'bg-[#F6FFED] border border-[#B7EB8F] text-[#389E0D]'
              : 'bg-[#FFF2F0] border border-[#FFCCC7] text-[#FF4D4F]'
          }`}>
            <div className="flex items-center gap-2 mb-1">
              <span>{testResult.success ? '✅' : '❌'}</span>
              <span className="font-medium">{testResult.message}</span>
            </div>
            {testResult.latency && (
              <div className="text-[12px] opacity-70">延迟: {testResult.latency}ms</div>
            )}
          </div>
        )}

        {/* Save */}
        <button onClick={handleSave} className="w-full bg-[#1677FF] hover:bg-[#4096FF] active:scale-[0.99] text-white rounded-xl py-3 text-[15px] font-medium transition-all">
          {saved ? '✓ 已保存' : '保存设置'}
        </button>

        {/* Logout */}
        <button onClick={handleLogout} className="w-full bg-[#F2F3F5] hover:bg-[#E5E6EB] active:scale-[0.99] text-[#333333] rounded-xl py-3 text-[15px] font-medium transition-colors">
          退出登录
        </button>

        {/* Danger zone */}
        <section className="bg-white rounded-2xl border border-[#FFCCC7] p-5 space-y-3">
          <h2 className="text-[14px] font-medium text-[#FF4D4F]">危险操作</h2>
          <button onClick={handleClearData} className="w-full bg-[#FFF1F0] hover:bg-[#FFCCC7] active:scale-[0.99] text-[#FF4D4F] rounded-xl px-4 py-2.5 text-[14px] transition-colors">清除所有对话</button>
          <button onClick={handleDeleteAccount} className="w-full bg-[#FFF1F0] hover:bg-[#FFCCC7] active:scale-[0.99] text-[#FF4D4F] rounded-xl px-4 py-2.5 text-[14px] transition-colors">注销账户</button>
        </section>
      </div>
    </div>
  );
}
