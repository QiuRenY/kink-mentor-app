'use client';

import { useState, useEffect } from 'react';
import { getConversations, Conversation } from '@/lib/database';

interface ConversationListProps {
  profileId: string;
  currentId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onSettings?: () => void;
}

export default function ConversationList({ profileId, currentId, onSelect, onNew, onDelete, onSettings }: ConversationListProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    loadConversations();
  }, [profileId]);

  async function loadConversations() {
    const convs = await getConversations();
    setConversations(convs);
  }

  return (
    <div className="bg-white border-r border-[#E5E6EB] flex flex-col" style={{ width: '260px', height: '100%', minWidth: '260px', minHeight: 0 }}>
      {/* Header */}
      <div className="p-4 border-b border-[#E5E6EB]">
        <button
          onClick={onNew}
          className="w-full flex items-center justify-center bg-[#F7F8FA] hover:bg-[#E5E6EB] rounded-xl py-2.5 text-[14px] text-[#333333] transition-colors"
          style={{ gap: '8px' }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          新对话
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto py-2" style={{ minHeight: 0 }}>
        {conversations.length === 0 ? (
          <div className="px-4 py-8 text-center text-[13px] text-[#8C8C8C]">
            暂无对话
          </div>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              className={`group flex items-center mx-2 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
                currentId === conv.id ? 'bg-[#F2F3F5]' : 'hover:bg-[#F7F8FA]'
              }`}
              onClick={() => onSelect(conv.id)}
            >
              <div className="flex-1 min-w-0">
                <p className="text-[14px] text-[#333333] truncate">{conv.title}</p>
                <p className="text-[12px] text-[#8C8C8C] mt-0.5">
                  {new Date(conv.updated_at).toLocaleDateString('zh-CN')}
                </p>
              </div>
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  if (window.confirm('确定删除这条对话？')) {
                    await onDelete(conv.id);
                    loadConversations();
                  }
                }}
                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[#E5E6EB] active:bg-[#D9DADC] transition-colors shrink-0"
              >
                <svg className="w-4 h-4 text-[#8C8C8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-[#E5E6EB] shrink-0">
        <button
          onClick={onSettings}
          className="flex items-center px-3 py-2 rounded-xl hover:bg-[#F7F8FA] transition-colors text-[14px] text-[#8C8C8C] w-full text-left"
          style={{ gap: '8px' }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          设置
        </button>
      </div>
    </div>
  );
}