// AI Provider — direct API calls (used in both web and native app)
// API key is stored locally, this is a personal/private app

export interface ProviderConfig {
  id: string;
  name: string;
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export const PROVIDER_TEMPLATES: Omit<ProviderConfig, 'apiKey'>[] = [
  { id: 'xiaomi', name: '小米大模型 (MiMo)', baseUrl: 'https://token-plan-cn.xiaomimimo.com/v1', model: 'mimo-v2.5-pro' },
  { id: 'openai', name: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o' },
  { id: 'deepseek', name: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  { id: 'moonshot', name: 'Moonshot (Kimi)', baseUrl: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' },
  { id: 'custom', name: '自定义', baseUrl: '', model: '' },
];

// Non-streaming (for test button)
export async function sendChatMessage(
  config: ProviderConfig,
  messages: ChatMessage[],
  signal?: AbortSignal
): Promise<string> {
  const { apiKey, baseUrl, model } = config;
  if (!apiKey) throw new Error('请先在设置中配置 API Key');
  if (!baseUrl) throw new Error('请先配置 API 地址');

  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages, temperature: 0.8, max_tokens: 2048 }),
    signal,
  });

  if (!response.ok) {
    if (response.status === 401) throw new Error('API Key 无效');
    if (response.status === 429) throw new Error('请求太频繁');
    const err = await response.text();
    throw new Error(`API 错误 (${response.status}): ${err}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

// Streaming (for chat)
export async function* streamChatMessage(
  config: ProviderConfig,
  messages: ChatMessage[],
  signal?: AbortSignal
): AsyncGenerator<string> {
  const { apiKey, baseUrl, model } = config;
  if (!apiKey) throw new Error('请先在设置中配置 API Key');
  if (!baseUrl) throw new Error('请先配置 API 地址');

  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages, temperature: 0.8, max_tokens: 2048, stream: true }),
    signal,
  });

  if (!response.ok) {
    if (response.status === 401) throw new Error('API Key 无效');
    if (response.status === 429) throw new Error('请求太频繁');
    const err = await response.text();
    throw new Error(`API 错误 (${response.status}): ${err}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('无法读取响应');

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;
      const data = trimmed.slice(6);
      if (data === '[DONE]') return;
      try {
        const parsed = JSON.parse(data);
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) yield delta;
      } catch {}
    }
  }
}
