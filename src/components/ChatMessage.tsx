'use client';

import ReactMarkdown from 'react-markdown';
import { DisplayMessage } from '@/hooks/useChat';

interface ChatMessageProps {
  message: DisplayMessage;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 px-2 md:px-4 mb-5 animate-fade-in ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className="shrink-0 mt-1">
        {isUser ? (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold shadow-sm">
            你
          </div>
        ) : (
          <img src="/icon.svg" alt="KM" className="w-8 h-8 rounded-full shadow-sm" />
        )}
      </div>

      {/* Bubble */}
      <div className={`max-w-[80%] md:max-w-[70%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        <span className={`text-xs mb-1.5 ${isUser ? 'text-blue-400' : 'text-violet-400'}`}>
          {isUser ? '你' : 'Kink Mentor'}
        </span>

        <div className={`rounded-2xl px-4 py-3 shadow-sm ${
          isUser
            ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-tr-md'
            : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-tl-md border border-gray-100 dark:border-gray-700'
        }`}>
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed text-[15px]">{message.content}</p>
          ) : (
            <div className="prose-chat text-[15px] leading-relaxed">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          )}
          {message.isStreaming && (
            <span className="inline-flex gap-1 ml-1 align-middle">
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full" style={{ animation: 'pulse-dot 1.4s infinite' }} />
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full" style={{ animation: 'pulse-dot 1.4s infinite 0.2s' }} />
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full" style={{ animation: 'pulse-dot 1.4s infinite 0.4s' }} />
            </span>
          )}
        </div>

        <span className="text-[11px] text-gray-400 mt-1.5">
          {new Date(message.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}
