// AI Provider — direct API calls (used in both web and native app)
// API key is stored locally, this is a personal/private app

export interface ProviderConfig {
  id: string;
  name: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  // Provider-specific options
  options?: {
    maxTokens?: number;
    temperature?: number;
    useChatEndpoint?: boolean; // Some providers use /v1/chat/completions
    customHeaders?: Record<string, string>;
  };
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export const PROVIDER_TEMPLATES: Omit<ProviderConfig, 'apiKey'>[] = [
  // 国内大模型
  { id: 'xiaomi', name: '小米大模型 (MiMo)', baseUrl: 'https://token-plan-cn.xiaomimimo.com/v1', model: 'mimo-v2.5-pro' },
  { id: 'qwen', name: '通义千问 (Qwen)', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-turbo' },
  { id: 'deepseek', name: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  { id: 'moonshot', name: 'Moonshot (Kimi)', baseUrl: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' },
  { id: 'zhipu', name: '智谱 (GLM)', baseUrl: 'https://open.bigmodel.cn/api/paas/v4', model: 'glm-4-flash' },
  { id: 'baichuan', name: '百川智能', baseUrl: 'https://api.baichuan-ai.com/v1', model: 'Baichuan4' },
  { id: 'minimax', name: 'MiniMax', baseUrl: 'https://api.minimax.chat/v1', model: 'abab6.5-chat' },
  { id: 'spark', name: '讯飞星火', baseUrl: 'https://spark-api-open.xf-yun.com/v1', model: 'generalv3.5' },
  { id: 'doubao', name: '豆包', baseUrl: 'https://ark.cn-beijing.volces.com/api/v3', model: 'doubao-pro-4k' },
  { id: 'stepfun', name: '阶跃星辰', baseUrl: 'https://api.stepfun.com/v1', model: 'step-1-8k' },
  { id: 'yi', name: '零一万物 (Yi)', baseUrl: 'https://api.lingyiwanwu.com/v1', model: 'yi-lightning' },
  { id: 'internlm', name: '书生浦语', baseUrl: 'https://internlm-chat.intern-ai.org.cn/puyu/api/v1', model: 'internlm2-latest' },
  // 国际大模型
  { id: 'openai', name: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o' },
  { id: 'claude', name: 'Claude (Anthropic)', baseUrl: 'https://api.anthropic.com/v1', model: 'claude-3-5-sonnet-20241022' },
  { id: 'gemini', name: 'Google Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.0-flash' },
  // 自定义
  { id: 'custom', name: '自定义', baseUrl: '', model: '' },
];

// Test connection
export async function testConnection(config: ProviderConfig): Promise<{ success: boolean; message: string; latency?: number }> {
  const { apiKey, baseUrl, model } = config;
  if (!apiKey) return { success: false, message: '请先配置 API Key' };
  if (!baseUrl) return { success: false, message: '请先配置 API 地址' };

  const startTime = Date.now();
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        ...config.options?.customHeaders,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: 'Hi' }],
        max_tokens: 10,
        stream: false,
      }),
    });

    const latency = Date.now() - startTime;

    if (!response.ok) {
      const err = await response.text();
      if (response.status === 401) return { success: false, message: 'API Key 无效', latency };
      if (response.status === 404) return { success: false, message: '模型不存在或 API 地址错误', latency };
      if (response.status === 429) return { success: false, message: '请求太频繁，请稍后再试', latency };
      return { success: false, message: `API 错误 (${response.status}): ${err.substring(0, 100)}`, latency };
    }

    const data = await response.json();
    if (data.choices?.[0]?.message?.content) {
      return { success: true, message: `连接成功！模型: ${model}`, latency };
    }
    return { success: true, message: `连接成功，但返回格式异常`, latency };
  } catch (e: any) {
    const latency = Date.now() - startTime;
    if (e.name === 'AbortError') return { success: false, message: '连接超时', latency };
    if (e.message?.includes('Failed to fetch')) return { success: false, message: '网络连接失败，请检查 API 地址', latency };
    return { success: false, message: `连接失败: ${e.message}`, latency };
  }
}

// Non-streaming (for test button)
export async function sendChatMessage(
  config: ProviderConfig,
  messages: ChatMessage[],
  signal?: AbortSignal
): Promise<string> {
  const { apiKey, baseUrl, model, options } = config;
  if (!apiKey) throw new Error('请先在设置中配置 API Key');
  if (!baseUrl) throw new Error('请先配置 API 地址');

  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...options?.customHeaders,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: options?.temperature ?? 0.8,
      max_tokens: options?.maxTokens ?? 2048,
      stream: false,
    }),
    signal,
  });

  if (!response.ok) {
    if (response.status === 401) throw new Error('API Key 无效，请在设置中重新配置');
    if (response.status === 429) throw new Error('请求太频繁，请稍后再试');
    if (response.status === 404) throw new Error('模型不存在，请检查 API 地址和模型名称');
    const err = await response.text();
    throw new Error(`API 错误 (${response.status}): ${err.substring(0, 200)}`);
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
  const { apiKey, baseUrl, model, options } = config;
  if (!apiKey) throw new Error('请先在设置中配置 API Key');
  if (!baseUrl) throw new Error('请先配置 API 地址');

  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...options?.customHeaders,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: options?.temperature ?? 0.8,
      max_tokens: options?.maxTokens ?? 2048,
      stream: true,
    }),
    signal,
  });

  if (!response.ok) {
    if (response.status === 401) throw new Error('API Key 无效，请在设置中重新配置');
    if (response.status === 429) throw new Error('请求太频繁，请稍后再试');
    if (response.status === 404) throw new Error('模型不存在，请检查 API 地址和模型名称');
    const err = await response.text();
    throw new Error(`API 错误 (${response.status}): ${err.substring(0, 200)}`);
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
