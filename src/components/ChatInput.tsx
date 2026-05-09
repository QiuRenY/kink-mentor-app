'use client';

import { useState, useRef, useEffect } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  onCancel: () => void;
  compact?: boolean; // true = welcome page inline style
}

export default function ChatInput({ onSend, isLoading, onCancel, compact }: ChatInputProps) {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }, [input]);

  const handleSubmit = () => {
    if (input.trim() && !isLoading) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const inputBox = (
    <div className="flex items-end gap-3 bg-white rounded-2xl border border-gray-200 px-4 py-3 shadow-sm focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 focus-within:shadow-md transition-all">
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="随便问点什么..."
        rows={1}
        className="flex-1 bg-transparent text-gray-800 resize-none focus:outline-none placeholder-gray-400 text-[15px] leading-relaxed min-h-[24px] max-h-[120px]"
        disabled={isLoading}
      />
      {isLoading ? (
        <button
          onClick={onCancel}
          className="shrink-0 w-10 h-10 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors active:scale-95"
          title="停止"
        >
          <svg className="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        </button>
      ) : (
        <button
          onClick={handleSubmit}
          disabled={!input.trim()}
          className="shrink-0 w-10 h-10 rounded-xl bg-blue-500 hover:bg-blue-600 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-sm active:scale-95"
          title="发送"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      )}
    </div>
  );

  // Welcome page: inline in content flow
  if (compact) {
    return (
      <div className="w-full max-w-2xl mx-auto animate-slide-up">
        {inputBox}
        <p className="text-[11px] text-gray-400 text-center mt-3">
          Enter 发送 · Shift+Enter 换行 · 所有数据加密存储在本地
        </p>
      </div>
    );
  }

  // Chat mode: fixed bottom, centered width
  return (
    <div className="px-4 md:px-6 pt-2 pb-6">
      <div className="max-w-2xl mx-auto">
        {inputBox}
      </div>
    </div>
  );
}
