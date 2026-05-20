// Types only — chat logic is in page.tsx
import { MentorMode } from '@/lib/knowledge';

export interface DisplayMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isStreaming?: boolean;
  images?: string[]; // Base64 encoded images
  mode?: MentorMode; // Mode when this message was sent
}
