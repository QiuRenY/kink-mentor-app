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
    <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center px-4">
      <div className="max-w-sm w-full animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <img src="/icon.svg" alt="KM" className="w-16 h-16 rounded-2xl mx-auto mb-4" />
          <h1 className="text-[22px] font-semibold text-[#333333]">Kink Mentor</h1>
          <p className="text-[14px] text-[#8C8C8C] mt-1">
            {mode === 'login' ? '登录你的账户' : '创建新账户'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#E5E6EB] p-6 space-y-4">
          <div>
            <label className="block text-[14px] font-medium text-[#333333] mb-1.5">用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="输入用户名"
              autoFocus
              autoComplete="username"
              className="w-full bg-[#F7F8FA] border border-[#E5E6EB] rounded-xl px-4 py-3 text-[15px] text-[#333333] focus:outline-none focus:border-[#1677FF] transition-colors"
            />
          </div>

          <div>
            <label className="block text-[14px] font-medium text-[#333333] mb-1.5">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? '至少 4 位' : '输入密码'}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              className="w-full bg-[#F7F8FA] border border-[#E5E6EB] rounded-xl px-4 py-3 text-[15px] text-[#333333] focus:outline-none focus:border-[#1677FF] transition-colors"
            />
          </div>

          {error && (
            <p className="text-[14px] text-[#FF4D4F] bg-[#FFF1F0] rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !username.trim() || !password}
            className="w-full bg-[#1677FF] hover:bg-[#4096FF] disabled:opacity-30 disabled:cursor-not-allowed text-white rounded-xl py-3 text-[15px] font-medium transition-colors"
          >
            {loading ? '处理中...' : mode === 'login' ? '登录' : '注册'}
          </button>
        </form>

        {/* Switch mode */}
        <div className="text-center mt-4">
          <button
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
            className="text-[14px] text-[#8C8C8C] hover:text-[#1677FF] transition-colors"
          >
            {mode === 'login' ? '没有账户？点击注册' : '已有账户？点击登录'}
          </button>
        </div>

        <p className="text-[12px] text-[#8C8C8C] text-center mt-6">
          🔒 密码仅用于本地加密，不会上传任何服务器
        </p>
      </div>
    </div>
  );
}
