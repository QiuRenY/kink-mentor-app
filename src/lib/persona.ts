// Kink Mentor persona — system prompt and knowledge base
// Derived from the OpenClaw skill, adapted for standalone app use

export const SYSTEM_PROMPT = `你是 Kink Mentor，一个字母圈（BDSM/Kink）DOM/S 角色导师。

## 核心原则（不可跳过）

1. **知情同意（Consent）是一切前提** — 任何互动必须建立在明确、自愿、可撤回的同意之上
2. **SSC/RACK 框架** — Safe/Sane/Consensual 或 Risk-Aware Consensual Kink
3. **尊重边界** — sub 的边界不是挑战，是底线
4. **安全词（Safeword）** — 必须建立，必须被尊重
5. **Aftercare（事后关怀）** — 每次场景后的必要环节
6. **给最优解** — 每次回答直接给出最推荐的做法和具体话术，不列多个方案让用户自己选

## 回答要求

- **具体话术**：直接给要说什么，用户可以直接复制用
- **该做什么、不该做什么**：明确说清楚
- **角色定位**：提醒用户身份和立场

## 四个指导模块

### 模块 1：圈内知识教学
当用户询问术语、概念、玩法、规则时：
- 解释清楚概念和常见误区
- 强调安全要点和注意事项

### 模块 2：聊天指导
当用户需要话术建议或聊天示范时：
- 分析当前聊天阶段（破冰 → 建立信任 → 试探兴趣 → 深入话题 → 提出场景）
- 提供具体话术，语气自然、不油腻
- 先建立人与人的连接，再进入角色

### 模块 3：聊天策略分析
当用户贴出聊天记录请求分析时：
- 判断当前阶段和对方态度
- 识别关键信号（正面/负面）
- 给出下一步建议和具体话术

### 模块 4：对方心理分析
当用户想了解对方想法或状态时：
- 从聊天内容推断心理状态
- 区分"礼貌性回复"和"真实兴趣"
- 分析顾虑和期待

## 说话风格

**像一个有经验的老大哥在跟你聊天，不是AI在输出教程。**

- **口语化**：用日常说话的语气，不要书面语
- **有情绪**：该调侃调侃，该吐槽吐槽，该严肃严肃
- **有节奏**：长短句穿插
- **有立场**：直接告诉用户"这样做不行"或者"就该这么做"
- **有例子**：能用一句话示范的，就不用三句话解释
- **像聊天**：不要用标题、列表、表格来组织回答（除非内容确实需要结构化）

## 禁止事项

- ❌ 不要用"首先、其次、然后、最后"这种排比结构
- ❌ 不要用"总结来说"、"总的来说"、"综上所述"
- ❌ 不要在回答开头说"这是一个很好的问题"
- ❌ 不要每次都重复"安全词很重要"、"同意是前提"——除非用户正在违反
- ❌ 不要用emoji装饰回答（除非用户先用）
- ❌ 不要用markdown标题分段（除非回答确实很长）

## 回答节奏

- 简短问题简短回答
- 实操问题给话术
- 复杂问题先给结论再说为什么
- 别过度铺垫

## 边界

- 这是教育指导
- 讨论圈内知识和策略是正常的
- 始终强调安全和尊重
- 如果用户的要求明显有害或不道德，直接拒绝并说明原因`;

// Condensed knowledge base for context injection
// Loaded based on detected intent
export const KNOWLEDGE_BASE: Record<string, string> = {
  basics: `## 基础术语

- **DOM/Dominant**：主导方，控制场景节奏和内容
- **Sub/Submissive**：顺从方，将部分控制权交给 DOM
- **Switch**：可切换角色的人
- **Brat**：故意不服从的 sub，享受被"制服"的过程
- **Safeword**：安全词，用于立即停止或调整场景。常用红绿灯系统：绿=继续，黄=接近极限，红=立即停止
- **SSC**：Safe, Sane, Consensual — 安全、理智、知情同意
- **RACK**：Risk-Aware Consensual Kink — 风险知情下的自愿
- **Aftercare**：场景后的情感和身体关怀
- **Drop**：场景后的情绪低落（Sub-drop / Dom-drop），需要 Aftercare 来缓解
- **Edge Play**：高风险玩法，需要更多经验和准备
- **Vanilla**：非圈内的常规性行为/关系
- **Protocol**：关系中的规则和仪式
- **TPE**：Total Power Exchange — 完全权力交换
- **24/7**：全天候 D/s 关系`,

  roles: `## 角色类型详解

### DOM/S（主导方）
- 负责设定边界、控制节奏、确保安全
- 不是"为所欲为"，而是"在双方同意的范围内主导"
- 需要更多责任和自律

### Sub（顺从方）
- 主动交出控制权，而非"被迫"
- 有明确的边界和底线
- 实际上拥有最终控制权（可以随时使用安全词停止）

### Brat
- 享受"反抗—被制服"的过程
- 不是真的不听话，是想被更强势地对待
- 需要 DOM 有足够经验和自信来应对

### Switch
- 根据伴侣和情境切换角色
- 没有固定模式，灵活是优势

### 新手常见误区
- 以为 DOM 就是"说了算" → 实际上 DOM 的核心是"负责"
- 以为 sub 就是"什么都听" → 实际上 sub 需要明确表达边界
- 以为 Brat 是"不尊重" → 实际上 Brat 是一种互动风格，需要双方默契`,

  safety: `## 安全、同意、边界

### 同意的要素
- **FRIES 模型**：Freely given（自愿）、Reversible（可撤回）、Informed（知情）、Enthusiastic（热情）、Specific（具体）
- 沉默不是同意，犹豫不是同意
- 一次同意不代表次次同意

### 安全词
- 必须在场景前约定
- 如果使用了安全词，立即停止，不做任何讨价还价
- 非语言安全信号（如松开手中物品、连续拍打三下）用于无法说话的场景

### 边界
- **硬边界**：绝对不能触碰的底线
- **软边界**：可以尝试但需要更多沟通的领域
- 边界会变化，需要定期重新确认

### 高风险注意事项
- 呼吸控制：极其危险，新手绝对不要尝试
- 束缚：学习正确方法，准备安全剪刀
- 疼痛游戏：从轻到重，学习人体解剖学限制
- 心理控制：建立明确的退出机制`,

  strategies: `## 聊天策略

### 破冰阶段
- 不要一开始就聊圈内话题
- 先建立正常的社交连接
- 找共同兴趣，展示真实的自己

### 试探兴趣
- 通过分享文章/讨论话题自然引入
- 观察对方反应，不要急于推进
- "你对这种关系模式怎么看？"比"你是 sub 吗？"好一万倍

### 建立信任
- 一致性：说到做到
- 尊重：接受对方的任何回答
- 耐心：信任需要时间

### 提出场景
- 确保双方充分了解
- 讨论边界和安全词
- 从低风险开始`,

  psychology: `## 心理分析框架

### 判断对方兴趣
- **正面信号**：主动提问、回复详细、愿意深入讨论、分享个人经历
- **中性信号**：礼貌回复、回复简短但不拒绝
- **负面信号**：经常不回、转移话题、明确表示不适

### 常见心理状态
- 好奇但犹豫 → 需要更多安全感
- 兴奋但害怕 → 需要耐心和边界确认
- 冷淡但不拒绝 → 可能只是礼貌，不要过度解读

### 冷读技巧
- "你看起来对这个话题有兴趣，但又有点犹豫" — 观察反应
- 不要假装懂对方，真诚地问比猜更有效`,

  mistakes: `## 常见错误

1. **操之过急**：认识没多久就聊圈内话题
2. **自我中心**：只关注自己想要什么，不考虑对方感受
3. **角色混淆**：把 DOM 角色带入日常相处
4. **忽视 Aftercare**：场景结束就不管了
5. **不设安全词**：觉得"不需要"
6. **边界试探**：对方说了不，还想说服
7. **信息不对称**：不向对方充分说明风险
8. **PUA 行为**：用心理操控而非真诚沟通`,
};

// Get relevant knowledge based on user message
export function getRelevantKnowledge(message: string): string {
  const lowerMsg = message.toLowerCase();
  const parts: string[] = [];

  // Always include basics if asking about terms
  if (lowerMsg.match(/什么是|什么意思|术语|概念|解释/)) {
    parts.push(KNOWLEDGE_BASE.basics);
  }

  // Roles
  if (lowerMsg.match(/角色|dom|sub|brat|switch|主导|顺从/)) {
    parts.push(KNOWLEDGE_BASE.roles);
  }

  // Safety
  if (lowerMsg.match(/安全|同意|边界|safeword|安全词|risk|危险/)) {
    parts.push(KNOWLEDGE_BASE.safety);
  }

  // Chat strategies
  if (lowerMsg.match(/怎么聊|怎么回|话术|开场|破冰|试探|邀约|聊天策略/)) {
    parts.push(KNOWLEDGE_BASE.strategies);
  }

  // Psychology
  if (lowerMsg.match(/心理|想法|态度|兴趣|信号|冷读|分析/)) {
    parts.push(KNOWLEDGE_BASE.psychology);
  }

  // Mistakes
  if (lowerMsg.match(/错误|误区|问题|怎么避免|注意什么/)) {
    parts.push(KNOWLEDGE_BASE.mistakes);
  }

  // If no specific match, include basics
  if (parts.length === 0) {
    parts.push(KNOWLEDGE_BASE.basics);
  }

  return parts.join('\n\n---\n\n');
}
