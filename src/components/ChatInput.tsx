'use client';

import { useState, useRef, useEffect } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  onCancel: () => void;
  compact?: boolean;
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
    <div className="flex items-end gap-3">
      <div className="flex-1 bg-[#F2F3F5] rounded-[20px] px-4 py-[10px] border-2 border-transparent focus-within:border-[#1677FF] transition-colors">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入你的问题..."
          rows={1}
          className="w-full bg-transparent text-[#333333] resize-none focus:outline-none placeholder-[#8C8C8C] text-[15px] leading-[1.6] min-h-[24px] max-h-[120px]"
          disabled={isLoading}
        />
      </div>
      {isLoading ? (
        <button
          onClick={onCancel}
          className="shrink-0 w-[48px] h-[48px] rounded-full bg-[#F2F3F5] hover:bg-[#E5E6EB] active:scale-95 flex items-center justify-center transition-all"
          title="停止"
        >
          <svg className="w-5 h-5 text-[#8C8C8C]" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="6" width="12" height="12" rx="3" />
          </svg>
        </button>
      ) : (
        <button
          onClick={handleSubmit}
          disabled={!input.trim()}
          className="shrink-0 w-[48px] h-[48px] rounded-full bg-[#1677FF] hover:bg-[#4096FF] disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 flex items-center justify-center transition-all"
          title="发送"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      )}
    </div>
  );

  if (compact) {
    return (
      <div className="w-full max-w-2xl mx-auto animate-slide-up">
        {inputBox}
      </div>
    );
  }

  return (
    <div className="px-4 md:px-6 py-3">
      <div className="max-w-2xl mx-auto">
        {inputBox}
      </div>
    </div>
  );
}
