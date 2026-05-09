# iOS 侧载安装指南（不上架 App Store）

## 方案：免费 Apple ID 签名 + AltStore/Sideloadly

不需要 $99 的开发者账号，用免费 Apple ID 就能装。

## 第一步：推送代码到 GitHub

```bash
cd kink-mentor-app
git init
git add .
git commit -m "initial"
git remote add origin https://github.com/你的用户名/kink-mentor-app.git
git push -u origin main
```

## 第二步：配置签名证书

### 免费方案（推荐）

用免费 Apple ID，不需要花钱：

1. 登录 [Apple Developer](https://developer.apple.com/account)
2. 用你的 Apple ID 就行，不需要付费注册
3. 在 Xcode（借 Mac 或 GitHub Actions）中用这个 Apple ID 签名

### 需要配置的 GitHub Secrets

进入 GitHub 仓库 → Settings → Secrets → Actions：

| Secret | 说明 |
|---|---|
| `BUILD_CERTIFICATE_BASE64` | 从钥匙串导出的 .p12 证书（Base64） |
| `P12_PASSWORD` | .p12 密码 |
| `PROVISION_PROFILE_BASE64` | Provisioning Profile（Base64） |
| `KEYCHAIN_PASSWORD` | 随便填一个密码 |
| `APPLE_TEAM_ID` | Team ID（在 Apple Developer 账号页面找） |
| `CODE_SIGN_IDENTITY` | 如 `Apple Development: your@email.com (XXXXXX)` |
| `PROVISIONING_PROFILE_NAME` | Profile 名称 |

## 第三步：触发构建

```bash
git tag v1.0.0
git push origin v1.0.0
```

或在 GitHub → Actions → Run workflow

## 第四步：下载 IPA

构建完成后，Actions → Artifacts → 下载 `KinkMentor-iOS`

## 第五步：安装到 iPhone

### 方案 A：AltStore（推荐）

1. iPhone 上安装 [AltStore](https://altstore.io/)
2. 电脑上安装 AltServer
3. 用 AltServer 把 IPA 安装到手机
4. 每 7 天需要续签（AltStore 自动处理）

### 方案 B：Sideloadly

1. 下载 [Sideloadly](https://sideloadly.io/)
2. 连接 iPhone，拖入 IPA
3. 输入 Apple ID，点 Start
4. 每 7 天需要重新签名

### 方案 C：ESign（无需电脑）

1. iPhone 上安装 ESign
2. 导入 IPA + 证书
3. 直接签名安装

## 注意事项

- 免费签名每 7 天过期，需要续签
- 最多同时安装 3 个侧载 App
- 不需要 Mac，GitHub Actions 免费提供 macOS runner
- 如果觉得麻烦，$99 开发者账号签名可以 1 年不过期
