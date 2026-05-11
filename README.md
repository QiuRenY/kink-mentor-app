# Kink Mentor

字母圈（BDSM/Kink）DOM/S 角色导师应用，基于 Next.js + Capacitor 构建，支持 Web/PWA + Android 多平台。

## 功能特点

- **AI 对话**：接入小米 MiMo AI 模型，支持流式响应
- **知识库**：内置 128 个知识文件，覆盖术语、角色、聊天技巧、心理分析、安全指南等
- **本地加密**：AES-256-GCM 加密存储，数据不上传任何服务器
- **多用户**：支持多用户注册登录，数据隔离
- **跨平台**：Web/PWA + Android（iOS 侧载）

## 技术栈

- **前端**：Next.js 15 + React + TypeScript + Tailwind CSS
- **移动端**：Capacitor（静态导出模式）
- **AI**：OpenAI 兼容接口，默认小米 MiMo
- **存储**：localStorage + AES-256-GCM 加密
- **构建**：npm + Gradle

## 知识库模块

应用内置 28 个知识模块，覆盖以下领域：

| 模块 | 内容 |
|------|------|
| terminology | 圈内专业术语表 |
| k0k9 | K0-K9 奴隶等级分类体系 |
| domPrinciples | DOM 十二条准则 |
| roles | 角色详解与 Brat 应对 |
| submissionTypes | 10 种顺从类型 + M 心理分析 |
| chatStrategies | 废物测试、框架、开场白、兴趣指标 |
| psychology | 女性心理、类型识别、冷读、肢体语言 |
| safety | 安全词、FRIES 模型、红旗信号、PUA 识别 |
| femaleMPsychology | 女 M 心理学 |
| smTheory | SM 理论入门 |
| catSlaveTraining | 猫奴训养指南 |
| bondage | 捆绑技巧 |
| spKnowledge | SP 知识 |
| punishment | 处罚管教规则 |
| slaveRules | 奴隶守则 |
| domHunting | 主导者筛选 |
| attractionScience | 吸引力科学 |
| qDynamics | 社交力学 |
| thresholdPsychology | 阈值探测 |
| emotionalEscalation | 情感升温技巧 |
| smPractice | SM 实践技巧 |
| mentalControl | 精神控制 |
| commonMistakes | 常见错误 |
| aftercare | 事后关怀 |
| protocols | 协议规则 |
| training | 训练计划 |
| enteringCircle | 进入圈子指南 |

## 快速开始

### 环境要求

- Node.js 18+
- JDK 17（Android 构建）
- Android SDK（Android 构建）

### 安装

```bash
git clone https://github.com/QiuRenY/kink-mentor-app.git
cd kink-mentor-app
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

## 项目结构

```
kink-mentor-app/
├── src/
│   ├── app/
│   │   ├── page.tsx          # 主页面
│   │   ├── layout.tsx        # 布局
│   │   └── not-found.tsx     # 404 页面
│   ├── components/
│   │   ├── AuthPage.tsx      # 登录注册
│   │   ├── ChatMessage.tsx   # 聊天消息
│   │   ├── ChatInput.tsx     # 输入框
│   │   ├── ConversationList.tsx # 对话列表
│   │   ├── SettingsPage.tsx  # 设置页面
│   │   └── ProfileSelector.tsx # 角色选择
│   └── lib/
│       ├── ai-provider.ts    # AI 接口
│       ├── auth.ts           # 认证系统
│       ├── database.ts       # 数据库
│       ├── encryption.ts     # 加密
│       ├── knowledge.ts      # 知识库
│       ├── persona.ts        # AI 人设
│       └── capacitor.ts      # Capacitor 适配
├── public/
│   └── icon.svg              # 应用图标
├── android/                  # Android 项目
├── capacitor.config.ts       # Capacitor 配置
├── next.config.ts            # Next.js 配置
└── package.json
```

## 配置说明

### AI 提供商

支持 OpenAI 兼容接口，默认配置：

- **小米 MiMo**：`https://api.siliconflow.cn/v1`
- **模型**：`MiMo/Qwen3-8B`

可在设置页面切换其他 OpenAI 兼容的 AI 提供商。

### 安全说明

- 用户密码使用 PBKDF2 派生
- 数据使用 AES-256-GCM 加密
- 所有数据存储在本地，不上传任何服务器
- session 存储在 localStorage，关闭应用后保留

## 构建说明

### Android

```bash
# 设置环境变量
export JAVA_HOME="/path/to/jdk-17"
export ANDROID_HOME="/path/to/android/sdk"

# 构建
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

### iOS（侧载）

```bash
npm run build
npx cap sync ios
# 在 Xcode 中打开 ios/App/App.xcworkspace
# 使用个人 Apple ID 签名
```

## License

MIT

## 免责声明

本应用仅供教育和信息参考目的。所有内容基于公开资料整理，不构成专业建议。使用本应用即表示您同意：

- 本应用不提供任何形式的保证
- 用户需自行承担使用风险
- 开发者不对任何直接或间接损失负责
- 请在合法合规的前提下使用本应用

## 致谢

- 知识库内容来源于公开资料整理
- 感谢所有贡献者的支持
