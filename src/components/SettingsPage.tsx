'use client';

import { useState, useEffect } from 'react';
import { ProviderConfig, PROVIDER_TEMPLATES, testConnection } from '@/lib/ai-provider';
import { getSession, clearSession, deleteUser, getInitials } from '@/lib/auth';
import { saveSetting, getSetting, clearUserData } from '@/lib/database';

const PROVIDER_CONFIG_KEY = 'km_provider_config';
const DEFAULT_API_KEY = 'tp-c6witygg7p991mu288ko1vhu2qb0lxchjmydcgaxpkt5hdb3';
const DEFAULT_BASE_URL = 'https://token-plan-cn.xiaomimimo.com/v1';
const DEFAULT_MODEL = 'mimo-v2.5-pro';

// Provider categories with icons
const PROVIDER_CATEGORIES = [
  {
    name: '国内大模型',
    providers: ['xiaomi', 'qwen', 'deepseek', 'moonshot', 'zhipu', 'baichuan', 'minimax', 'spark', 'doubao', 'stepfun', 'yi', 'internlm'],
  },
  {
    name: '国际大模型',
    providers: ['openai', 'claude', 'gemini'],
  },
  {
    name: '自定义',
    providers: ['custom'],
  },
];

// Provider icons (emoji-based for simplicity)
const PROVIDER_ICONS: Record<string, string> = {
  xiaomi: '📱',
  qwen: '☁️',
  deepseek: '🐋',
  moonshot: '🌙',
  zhipu: '🧠',
  baichuan: '🏔️',
  minimax: '⚡',
  spark: '✨',
  doubao: '🫘',
  stepfun: '👣',
  yi: '💡',
  internlm: '📚',
  openai: '🤖',
  claude: '🎭',
  gemini: '♊',
  custom: '⚙️',
};

// Popular models for each provider
const POPULAR_MODELS: Record<string, string[]> = {
  xiaomi: ['mimo-v2.5-pro', 'mimo-v2-flash'],
  qwen: ['qwen-turbo', 'qwen-plus', 'qwen-max', 'qwen-long'],
  deepseek: ['deepseek-chat', 'deepseek-coder', 'deepseek-reasoner'],
  moonshot: ['moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k'],
  zhipu: ['glm-4-flash', 'glm-4', 'glm-4v', 'glm-4-long'],
  baichuan: ['Baichuan4', 'Baichuan3-Turbo'],
  minimax: ['abab6.5-chat', 'abab6.5s-chat'],
  spark: ['generalv3.5', 'generalv3', '4.0Ultra'],
  doubao: ['doubao-pro-4k', 'doubao-pro-32k', 'doubao-lite-4k'],
  stepfun: ['step-1-8k', 'step-1-32k', 'step-1-128k'],
  yi: ['yi-lightning', 'yi-large', 'yi-medium'],
  internlm: ['internlm2-latest', 'internlm2-chat'],
  openai: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
  claude: ['claude-3-5-sonnet-20241022', 'claude-3-opus-20240229', 'claude-3-haiku-20240307'],
  gemini: ['gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-1.5-flash'],
};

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
  const [showModels, setShowModels] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'disconnected'>('unknown');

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
    setConnectionStatus('unknown');
    try {
      const result = await testConnection({ id: provider, name: '', apiKey, baseUrl, model });
      setTestResult(result);
      setConnectionStatus(result.success ? 'connected' : 'disconnected');
    } catch (e: any) {
      setTestResult({ success: false, message: `测试失败: ${e.message}` });
      setConnectionStatus('disconnected');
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
    setConnectionStatus('unknown');
    setShowModels(false);
  }

  function selectModel(m: string) {
    setModel(m);
    setShowModels(false);
    setTestResult(null);
    setConnectionStatus('unknown');
  }

  if (loading) return (
    <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-[#1677FF] border-t-transparent rounded-full animate-spin"></div>
        <div className="text-[#8C8C8C] text-[15px]">加载中...</div>
      </div>
    </div>
  );

  const currentProvider = PROVIDER_TEMPLATES.find(t => t.id === provider);
  const popularModels = POPULAR_MODELS[provider] || [];

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E6EB] px-4 h-[56px] flex items-center gap-3 sticky top-0 z-10">
        <button
          onClick={onBack || (() => window.history.back())}
          className="w-[44px] h-[44px] flex items-center justify-center rounded-xl hover:bg-[#F2F3F5] active:scale-95 transition-all"
        >
          <svg className="w-[22px] h-[22px] text-[#333333]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>
        <span className="text-[16px] font-semibold text-[#333333]">AI 模型设置</span>
        {session && (
          <div className="ml-auto flex items-center gap-2">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[12px] font-medium" style={{ backgroundColor: session.color }}>{getInitials(session.username)}</div>
          </div>
        )}
      </div>

      <div className="max-w-xl mx-auto p-4 space-y-4 pb-24">
        {/* Connection Status Banner */}
        {connectionStatus !== 'unknown' && (
          <div className={`rounded-2xl p-4 flex items-center gap-3 transition-all ${
            connectionStatus === 'connected'
              ? 'bg-gradient-to-r from-[#F6FFED] to-[#D9F7BE] border border-[#B7EB8F]'
              : 'bg-gradient-to-r from-[#FFF2F0] to-[#FFCCC7] border border-[#FFCCC7]'
          }`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              connectionStatus === 'connected' ? 'bg-[#52C41A]' : 'bg-[#FF4D4F]'
            }`}>
              {connectionStatus === 'connected' ? (
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>
            <div className="flex-1">
              <div className={`text-[14px] font-medium ${connectionStatus === 'connected' ? 'text-[#389E0D]' : 'text-[#CF1322]'}`}>
                {connectionStatus === 'connected' ? '连接正常' : '连接失败'}
              </div>
              {testResult?.latency && (
                <div className="text-[12px] text-[#8C8C8C]">延迟: {testResult.latency}ms</div>
              )}
            </div>
            <button
              onClick={() => { setConnectionStatus('unknown'); setTestResult(null); }}
              className="text-[#8C8C8C] hover:text-[#333333] p-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Provider Selection */}
        <section className="bg-white rounded-2xl border border-[#E5E6EB] overflow-hidden">
          <div className="p-4 border-b border-[#F0F0F0]">
            <h2 className="text-[15px] font-semibold text-[#333333]">选择模型提供商</h2>
            <p className="text-[12px] text-[#8C8C8C] mt-1">选择你使用的 AI 服务商</p>
          </div>
          <div className="p-4 space-y-4">
            {PROVIDER_CATEGORIES.map((category) => (
              <div key={category.name}>
                <div className="text-[12px] font-medium text-[#8C8C8C] mb-2">{category.name}</div>
                <div className="grid grid-cols-3 gap-2">
                  {category.providers.map((id) => {
                    const t = PROVIDER_TEMPLATES.find(p => p.id === id);
                    if (!t) return null;
                    return (
                      <button
                        key={id}
                        onClick={() => handleProviderChange(id)}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all ${
                          provider === id
                            ? 'bg-[#E6F4FF] border-2 border-[#1677FF] shadow-sm'
                            : 'bg-[#F7F8FA] border-2 border-transparent hover:bg-[#F2F3F5] active:scale-[0.98]'
                        }`}
                      >
                        <span className="text-[20px]">{PROVIDER_ICONS[id] || '🔮'}</span>
                        <span className={`text-[11px] font-medium text-center leading-tight ${
                          provider === id ? 'text-[#1677FF]' : 'text-[#333333]'
                        }`}>
                          {t.name.replace(/ \(.*\)/, '')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Configuration Form */}
        <section className="bg-white rounded-2xl border border-[#E5E6EB] overflow-hidden">
          <div className="p-4 border-b border-[#F0F0F0]">
            <div className="flex items-center gap-2">
              <span className="text-[20px]">{PROVIDER_ICONS[provider] || '🔮'}</span>
              <div>
                <h2 className="text-[15px] font-semibold text-[#333333]">{currentProvider?.name || '自定义'}</h2>
                <p className="text-[12px] text-[#8C8C8C]">配置 API 连接参数</p>
              </div>
            </div>
          </div>
          <div className="p-4 space-y-4">
            {/* API Key */}
            <div>
              <label className="block text-[13px] font-medium text-[#333333] mb-1.5">API Key</label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="输入你的 API Key"
                  className="w-full bg-[#F7F8FA] border border-[#E5E6EB] rounded-xl px-4 py-3 text-[14px] text-[#333333] focus:outline-none focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/10 pr-10 transition-all"
                />
                <button
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C8C8C] hover:text-[#333333] p-1"
                >
                  {showKey ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* API URL */}
            <div>
              <label className="block text-[13px] font-medium text-[#333333] mb-1.5">API 地址</label>
              <input
                type="url"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://api.example.com/v1"
                className="w-full bg-[#F7F8FA] border border-[#E5E6EB] rounded-xl px-4 py-3 text-[14px] text-[#333333] focus:outline-none focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/10 transition-all"
              />
            </div>

            {/* Model */}
            <div>
              <label className="block text-[13px] font-medium text-[#333333] mb-1.5">模型名称</label>
              <div className="relative">
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="输入模型名称"
                  className="w-full bg-[#F7F8FA] border border-[#E5E6EB] rounded-xl px-4 py-3 text-[14px] text-[#333333] focus:outline-none focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/10 pr-10 transition-all"
                />
                {popularModels.length > 0 && (
                  <button
                    onClick={() => setShowModels(!showModels)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C8C8C] hover:text-[#1677FF] p-1"
                  >
                    <svg className={`w-4 h-4 transition-transform ${showModels ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Model Suggestions */}
              {showModels && popularModels.length > 0 && (
                <div className="mt-2 bg-[#F7F8FA] rounded-xl border border-[#E5E6EB] overflow-hidden">
                  <div className="p-2 text-[11px] text-[#8C8C8C] border-b border-[#E5E6EB]">推荐模型</div>
                  <div className="max-h-[150px] overflow-y-auto">
                    {popularModels.map((m) => (
                      <button
                        key={m}
                        onClick={() => selectModel(m)}
                        className={`w-full text-left px-3 py-2 text-[13px] hover:bg-[#E6F4FF] transition-colors ${
                          model === m ? 'text-[#1677FF] font-medium bg-[#E6F4FF]' : 'text-[#333333]'
                        }`}
                      >
                        {m}
                        {model === m && <span className="ml-2 text-[#1677FF]">✓</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="space-y-3">
          {/* Test Connection */}
          <button
            onClick={handleTest}
            disabled={testing || !apiKey || !baseUrl}
            className={`w-full rounded-xl py-3.5 text-[15px] font-medium transition-all flex items-center justify-center gap-2 ${
              testing
                ? 'bg-[#F2F3F5] text-[#8C8C8C] cursor-not-allowed'
                : 'bg-gradient-to-r from-[#52C41A] to-[#73D13D] hover:from-[#389E0D] hover:to-[#52C41A] active:scale-[0.99] text-white shadow-sm'
            }`}
          >
            {testing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                测试中...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                测试连接
              </>
            )}
          </button>

          {/* Test Result Detail */}
          {testResult && !testResult.success && (
            <div className="bg-[#FFF2F0] border border-[#FFCCC7] rounded-xl p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#FF4D4F] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-[14px] font-medium text-[#CF1322] mb-1">连接失败</div>
                  <div className="text-[13px] text-[#8C8C8C]">{testResult.message}</div>
                  <div className="mt-3 text-[12px] text-[#8C8C8C] bg-[#FFF1F0] p-2 rounded-lg">
                    <div className="font-medium mb-1">常见解决方法：</div>
                    <ul className="list-disc list-inside space-y-0.5">
                      <li>检查 API Key 是否正确</li>
                      <li>确认 API 地址格式正确（以 /v1 结尾）</li>
                      <li>检查网络连接是否正常</li>
                      <li>确认模型名称是否正确</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Save */}
          <button
            onClick={handleSave}
            className={`w-full rounded-xl py-3.5 text-[15px] font-medium transition-all ${
              saved
                ? 'bg-[#52C41A] text-white'
                : 'bg-[#1677FF] hover:bg-[#4096FF] active:scale-[0.99] text-white shadow-sm'
            }`}
          >
            {saved ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                已保存
              </span>
            ) : '保存设置'}
          </button>
        </div>

        {/* Account Section */}
        <section className="bg-white rounded-2xl border border-[#E5E6EB] overflow-hidden">
          <div className="p-4 border-b border-[#F0F0F0]">
            <h2 className="text-[15px] font-semibold text-[#333333]">账户管理</h2>
          </div>
          <div className="p-4 space-y-3">
            <button
              onClick={handleLogout}
              className="w-full bg-[#F7F8FA] hover:bg-[#F2F3F5] active:scale-[0.99] text-[#333333] rounded-xl py-3 text-[14px] font-medium transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              退出登录
            </button>
          </div>
        </section>

        {/* Danger Zone */}
        <section className="bg-white rounded-2xl border border-[#FFCCC7] overflow-hidden">
          <div className="p-4 border-b border-[#FFCCC7] bg-[#FFF2F0]">
            <h2 className="text-[15px] font-semibold text-[#FF4D4F]">危险操作</h2>
            <p className="text-[12px] text-[#8C8C8C] mt-1">此区域操作不可撤销</p>
          </div>
          <div className="p-4 space-y-3">
            <button
              onClick={handleClearData}
              className="w-full bg-[#FFF1F0] hover:bg-[#FFCCC7] active:scale-[0.99] text-[#FF4D4F] rounded-xl px-4 py-2.5 text-[14px] transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              清除所有对话
            </button>
            <button
              onClick={handleDeleteAccount}
              className="w-full bg-[#FFF1F0] hover:bg-[#FFCCC7] active:scale-[0.99] text-[#FF4D4F] rounded-xl px-4 py-2.5 text-[14px] transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              注销账户
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
