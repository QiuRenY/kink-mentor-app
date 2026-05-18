// Types only — chat logic is in page.tsx

export interface DisplayMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isStreaming?: boolean;
  images?: string[]; // Base64 encoded images
}
