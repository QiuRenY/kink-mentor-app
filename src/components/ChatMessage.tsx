'use client';

import ReactMarkdown from 'react-markdown';
import { DisplayMessage } from '@/hooks/useChat';

interface ChatMessageProps {
  message: DisplayMessage;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-2.5 mb-5 animate-fade-in ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className="shrink-0 mt-0.5">
        {isUser ? (
          <div className="w-8 h-8 rounded-full bg-[#1677FF] flex items-center justify-center text-white text-[12px] font-medium">
            你
          </div>
        ) : (
          <img src="/icon.svg" alt="KM" className="w-8 h-8 rounded-full" />
        )}
      </div>

      {/* Bubble */}
      <div className={`max-w-[80%] md:max-w-[70%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-[18px] px-4 py-[14px] ${
            isUser
              ? 'bg-[#1677FF] text-white'
              : 'bg-white text-[#333333]'
          }`}
          style={
            isUser
              ? undefined
              : { boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }
          }
        >
          {isUser ? (
            <p className="whitespace-pre-wrap text-[15px] leading-[1.6] m-0">{message.content}</p>
          ) : (
            <div className="prose-chat text-[15px] leading-[1.6]">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          )}
          {message.isStreaming && (
            <span className="inline-flex gap-1 ml-1 align-middle">
              <span className="w-1.5 h-1.5 bg-[#8C8C8C] rounded-full" style={{ animation: 'pulse-dot 1.4s infinite' }} />
              <span className="w-1.5 h-1.5 bg-[#8C8C8C] rounded-full" style={{ animation: 'pulse-dot 1.4s infinite 0.2s' }} />
              <span className="w-1.5 h-1.5 bg-[#8C8C8C] rounded-full" style={{ animation: 'pulse-dot 1.4s infinite 0.4s' }} />
            </span>
          )}
        </div>

        <span className={`text-[11px] text-[#8C8C8C] mt-1 px-1 ${isUser ? 'text-right' : 'text-left'}`}>
          {new Date(message.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}
