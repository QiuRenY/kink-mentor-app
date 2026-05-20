'use client';

import ReactMarkdown from 'react-markdown';
import { DisplayMessage } from '@/hooks/useChat';
import { MentorMode } from '@/lib/knowledge';

interface ChatMessageProps {
  message: DisplayMessage;
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  // Use the mode stored in the message, fallback to 'bdsm'
  const msgMode: MentorMode = message.mode || 'bdsm';
  const avatarSrc = msgMode === 'dating' ? '/avatar-dating.svg' : '/avatar.svg';

  return (
    <div className={`flex mb-5 animate-fade-in ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    style={{ gap: '10px' }}>
      {/* Avatar */}
      <div className="shrink-0 mt-0.5">
        {isUser ? (
          <div className="w-8 h-8 rounded-full bg-[#1677FF] flex items-center justify-center text-white text-[12px] font-medium">
            你
          </div>
        ) : (
          <img src={avatarSrc} alt="Whispr" className="w-8 h-8 rounded-full" />
        )}
      </div>

      {/* Bubble */}
      <div className={`max-w-[80%] md:max-w-[70%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        {/* Images */}
        {message.images && message.images.length > 0 && (
          <div className={`flex flex-wrap mb-2 ${isUser ? 'justify-end' : 'justify-start'}`}
          style={{ gap: '8px' }}>
            {message.images.map((img, i) => (
              <img key={i} src={img} alt="图片" className="max-w-[200px] max-h-[200px] object-cover rounded-xl border border-[#E5E6EB]" />
            ))}
          </div>
        )}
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
            <span className="inline-flex ml-1 align-middle" style={{ gap: '4px' }}>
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
