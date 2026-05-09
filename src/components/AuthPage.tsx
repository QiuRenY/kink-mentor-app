'use client';

import { useState } from 'react';
import { registerUser, loginUser, saveSession, Session, getInitials } from '@/lib/auth';

interface AuthPageProps {
  onAuth: (session: Session) => void;
}

export default function AuthPage({ onAuth }: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = mode === 'login'
        ? await loginUser(username, password)
        : await registerUser(username, password);

      if ('error' in result) {
        setError(result.error);
      } else {
        const session: Session = {
          userId: result.user.id,
          username: result.user.username,
          color: result.user.color,
          encKey: result.encKey,
        };
        saveSession(session);
        onAuth(session);
      }
    } catch (e) {
      setError('操作失败，请重试');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa] flex items-center justify-center px-4">
      <div className="max-w-sm w-full animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <img src="/icon.svg" alt="KM" className="w-[72px] h-[72px] rounded-2xl mx-auto mb-5 shadow-lg shadow-violet-200" />
          <h1 className="text-xl font-bold text-gray-800">Kink Mentor</h1>
          <p className="text-sm text-gray-400 mt-1">
            {mode === 'login' ? '登录你的账户' : '创建新账户'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="输入用户名"
              autoFocus
              autoComplete="username"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? '至少 4 位' : '输入密码'}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !username.trim() || !password}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl py-3 text-sm font-medium transition-all shadow-sm active:scale-[0.99]"
          >
            {loading ? '处理中...' : mode === 'login' ? '登录' : '注册'}
          </button>
        </form>

        {/* Switch mode */}
        <div className="text-center mt-4">
          <button
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
            className="text-sm text-gray-400 hover:text-blue-500 transition-colors"
          >
            {mode === 'login' ? '没有账户？点击注册' : '已有账户？点击登录'}
          </button>
        </div>

        <p className="text-[11px] text-gray-400 text-center mt-6">
          🔒 密码仅用于本地加密，不会上传任何服务器
        </p>
      </div>
    </div>
  );
}
