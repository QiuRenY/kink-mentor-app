# Whispr 密语

> 私密情感导师 — 恋爱社交教练 & 深度关系导师

<p align="center">
  <img src="public/icon-512.png" width="120" alt="Whispr Icon"/>
</p>

**Whispr** 是一款双模式 AI 情感导师应用，内置恋爱社交教练和深度关系导师两套知识体系，基于小米 MiMo 大模型驱动，所有数据本地加密存储，不上传任何服务器。

## 双模式

| 模式 | 定位 | 适用场景 |
|------|------|----------|
| **恋爱教练** | 社交聊天实战指导 | 开场破冰、聊天推进、邀约策略、心理分析、约会规划 |
| **密语导师** | 深度关系导师 | 角色认知、沟通技巧、安全指南、心理分析、关系经营 |

## 功能特点

- **AI 对话** — 接入小米 MiMo 模型，支持流式响应，像朋友一样聊天
- **图片上传** — 支持拖拽、粘贴、点击上传，AI 分析聊天截图
- **知识库** — 内置 30+ 知识模块，覆盖恋爱社交到深度关系全场景
- **本地加密** — AES-256-GCM 加密存储，密码 PBKDF2 派生
- **多用户** — 支持注册登录，数据隔离
- **跨平台** — Web/PWA + Android APK
- **对话导出** — 支持导出 Markdown 聊天记录

## 快速开始

### 安装

```bash
git clone https://github.com/QiuRenY/whispr-app.git
cd whispr-app
npm install
```

### 开发

```bash
npm run dev
```

访问 http://localhost:3000

### 构建 Web

```bash
npm run build
```

### 构建 Android APK

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

APK 输出：`android/app/build/outputs/apk/debug/app-debug.apk`

### 环境变量

创建 `.env.local`：

```
NEXT_PUBLIC_AI_API_KEY=your_api_key
NEXT_PUBLIC_AI_API_URL=https://api.siliconflow.cn/v1
NEXT_PUBLIC_AI_MODEL=MiMo/Qwen3-8B
```

## 技术栈

- **前端**：Next.js 15 + React + TypeScript + Tailwind CSS
- **移动端**：Capacitor（静态导出模式）
- **AI**：OpenAI 兼容接口，默认小米 MiMo
- **存储**：localStorage + AES-256-GCM 加密
- **构建**：npm + Gradle

## 项目结构

```
whispr-app/
├── src/
│   ├── app/
│   │   ├── page.tsx              # 主页面
│   │   ├── layout.tsx            # 布局
│   │   └── globals.css           # 全局样式
│   ├── components/
│   │   ├── AuthPage.tsx          # 登录注册
│   │   ├── ChatMessage.tsx       # 聊天消息
│   │   ├── ChatInput.tsx         # 输入框（含图片上传）
│   │   ├── ConversationList.tsx  # 对话列表
│   │   ├── SettingsPage.tsx      # 设置页面
│   │   └── ProfileSelector.tsx   # 角色选择
│   ├── hooks/
│   │   └── useChat.ts            # 聊天逻辑 Hook
│   └── lib/
│       ├── ai-provider.ts        # AI 接口
│       ├── auth.ts               # 认证系统
│       ├── database.ts           # 数据库
│       ├── encryption.ts         # 加密
│       ├── knowledge.ts          # 知识库（双模式）
│       ├── persona.ts            # AI 人设
│       └── capacitor.ts          # Capacitor 适配
├── public/
│   ├── icon.svg                  # 应用图标
│   ├── avatar.svg                # AI 头像
│   ├── icon-512.png              # 512px 图标
│   ├── icon-192.png              # 192px 图标
│   └── manifest.json             # PWA 配置
├── android/                      # Android 项目
├── capacitor.config.ts           # Capacitor 配置
└── package.json
```

## 知识库

### 恋爱教练模式

四步推进框架、开场话术库、信号判断、聊天进阶技巧、吸引力心理学、约会规划、常见翻车点、平台策略（Soul/陌陌/探探/伊对/牵手）、高阶技巧、文案库、实战案例

### 密语导师模式

圈内术语、角色详解、10种顺从类型、聊天策略、心理分析、安全指南、猫奴训养、SP知识、精神控制、Aftercare、训练计划、进入圈子指南

## 配置说明

支持 OpenAI 兼容接口，默认配置：

- **小米 MiMo**：`https://api.siliconflow.cn/v1`
- **模型**：`MiMo/Qwen3-8B`

可在设置页面切换其他 OpenAI 兼容的 AI 提供商。

## 安全说明

- 用户密码使用 PBKDF2 派生
- 数据使用 AES-256-GCM 加密
- 所有数据存储在本地，不上传任何服务器
- session 存储在 localStorage，关闭应用后保留

## License

MIT

## 免责声明

本应用仅供教育和信息参考目的。所有内容基于公开资料整理，不构成专业建议。用户需自行承担使用风险，请在合法合规的前提下使用。
