# dsh-subscription-oauth

**DeepSeek Harness 插件：使用 ChatGPT Plus / Pro 订阅登录 OpenAI Codex，或使用 Claude Pro / Max 订阅登录 Claude。**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-0.4.0--rc.1-4B6EF5)](https://github.com/deepseek-ai/deepseek-harness)

[English](README.en.md) | 中文

## 概述

DeepSeek Harness 已内置订阅登录所需的协议与基础设施：`llm-pi-ai` 为 `openai-codex` 和 `anthropic` 两个供应商注册了 OAuth authorization flow，pi-ai 负责具体授权流程、token 刷新与凭证存储。Harness 缺少的是面向用户的调用入口。

本插件提供 **设置 → 订阅登录** 页面，作为这些授权流程的发起端与展示层：

- 发起和取消登录，并转达授权 URL、设备码、选择项和文本输入等交互；
- 读取并展示脱敏后的登录状态（账号、套餐、有效期）；
- 退出登录时删除对应供应商的凭证记录。

本插件**不实现 OAuth 协议，不保存或刷新 token**。凭证写入、token 刷新和模型请求的认证仍由 Harness 与 pi-ai 完成。

## 功能

- **统一的设置入口**：在设置侧栏新增「订阅登录」页面，包含 OpenAI Codex 与 Claude 两张卡片。
- **Codex 订阅登录**：支持浏览器登录与设备码登录，展示脱敏账号、套餐和 token 有效期。
- **Codex 剩余额度**：在订阅登录页和选择 Codex 后的输入栏查看剩余百分比和重置倒计时。输入栏优先显示 5 小时额度，可在设置中开启按剩余额度变色。
- **Claude 订阅登录**：支持浏览器登录与复制代码登录；由于 Anthropic 的 OAuth access token 为不透明令牌，仅展示有效期。
- **独立状态**：每个 provider 拥有独立的登录流程、轮询、错误边界和凭证键，一个 provider 的登录或失败不会影响另一个。
- **最小权限**：宿主侧使用 `ctx.authorization`、`ctx.credentials` 和 `ctx.settings`，浏览器端不接触完整 token。
- **Provider 适配层**：供应商差异隔离在 `src/providers/`，通用服务与界面按 provider id 复用。

## 架构

![登录与模型请求路径架构图](assets/auth-flow.zh.svg)

图中实线表示登录与状态读取路径；虚线表示模型请求路径。模型请求由 `llm-pi-ai` 直接使用 `ctx.credentials` 中已保存的凭证，不经过本插件。

| Provider | pi-ai provider id | 登录方式 | 凭证记录 |
|---|---|---|---|
| OpenAI Codex | `openai-codex` | 浏览器登录 / 设备码 | `llm-pi-ai/openai-codex` |
| Claude | `anthropic` | 浏览器登录 / 复制代码 | `llm-pi-ai/anthropic` |

## 环境要求

- **DeepSeek Harness `0.4.0-rc.1`**（当前验证版本；`0.2.x` 曾用于 `0.1.x` 的早期验证）。
- **ChatGPT Plus / Pro** 或 **Claude Pro / Max** 订阅，至少一个。
- 对 DSH home 的写权限（默认 `~/.dsh`，或 `$DSH_HOME`）。

## 安装

### 通过 AI Agent 安装

将以下内容交给 Harness 中的 agent，可完成安装与验证：

```text
请为我现在使用的 profile 安装这个 DeepSeek Harness 插件：
https://github.com/callqh/dsh-subscription-oauth
完成后进行验证，步骤以仓库中的 INSTALL.md 为准。

约束：
- 只修改 ~/.dsh/profiles/ 下当前正在使用的 profile，修改任何文件前先备份。
- openai-codex 和 anthropic 路由必须保持 KEYLESS：
  providers: { "openai-codex": {}, "anthropic": {} }。
  不要添加 apiKeyEnv，否则订阅认证会被替换为 API Key。
- 如果当前 profile 为 desktop，dsh CLI 不会管理它，请使用应用内插件管理器。
- 不要自动重启 Harness，完成后告知何时需要重启。

完成后汇报：找到的 profile 与版本、所做改动、安装方式、在「设置 -> 订阅登录」中应看到的内容，以及任何失败信息。
```

### 手动安装

1. **声明 keyless 路由。** 在 `~/.dsh/profiles/<profile>/cordis.patch.yml` 中配置：

   ```yaml
   - id: llm-pi-ai
     name: "@deepseek-ai/dsh-llm-pi-ai"
     config:
       providers:
         openai-codex: {}
         anthropic: {}
   ```

   仅登录其中一个 provider 时，可只添加对应项。已有 `anthropic` 模型列表时，请保留原配置并补充缺少的 provider。值必须为空对象，以保留供应商自身认证方式；写入 `apiKeyEnv` 会切换到 API Key 认证。

2. **安装插件。**

   ```sh
   dsh plugin --profile web add github:callqh/dsh-subscription-oauth
   ```

   桌面端使用应用内插件管理器（CLI 不管理 `desktop` profile）。

3. **重启 Harness。** profile 的 bundle 列表在进程启动时组装。

完整步骤、权限说明与排错见 **[INSTALL.md](INSTALL.md)**。

## 使用

打开 **设置 → 订阅登录**。

### OpenAI Codex

1. 点击「使用 ChatGPT 账号登录」。
2. 选择登录方式：
   - **浏览器登录（默认）**：授权页在新标签页打开，回调由 `127.0.0.1:1455` 接收。
   - **设备码登录**：适用于浏览器位于其他机器的情况；需要在 ChatGPT 账户设置中启用 Codex 设备代码授权。
3. 登录完成后，卡片展示脱敏账号、套餐和 token 有效期，无需刷新页面。

### Claude

1. 点击「使用 Claude 账号登录」。
2. 选择登录方式：
   - **浏览器登录（默认）**：授权页在新标签页打开，本机回调自动完成。
   - **复制代码登录**：在 Anthropic 完成登录后，将页面给出的代码粘贴回卡片。
3. 登录完成后，卡片展示 token 有效期。

「退出登录」仅删除当前卡片的凭证记录，不影响另一个 provider。

## 从 dsh-codex-oauth 迁移

自 `0.3.0` 起，仓库、npm 包名与插件 id 统一为 **`dsh-subscription-oauth`**。旧版本名称为 `dsh-codex-oauth`。

如果你此前安装过 `dsh-codex-oauth`，请按以下步骤迁移：

1. 在 profile 的 `package.json` 中，将 `dsh.profile.bundles` 和 `dependencies` 里的 `dsh-codex-oauth` 替换为 `dsh-subscription-oauth`，依赖来源改为 `github:callqh/dsh-subscription-oauth`。
2. 重新执行 `pnpm install`。
3. 重启 Harness。设置侧栏中的入口为「订阅登录」。

GitHub 会对旧仓库 URL 提供重定向，但 profile 中应使用新包名与新仓库地址。已有凭证记录位于 `llm-pi-ai/*` 下，不需要迁移。

## 验证

本机验证环境为 DeepSeek Harness Desktop `0.4.0-rc.1`（macOS arm64）。详细记录见 [VERIFICATION.md](VERIFICATION.md)。

- `npm run check`：宿主与客户端类型检查、构建、预检全部通过。
- `npm test`：**56 / 56** 通过，覆盖凭证解析、宿主服务、Remote 描述符、真实 DOM 渲染与打包安装。
- `stage-verify --browser`：在一次性 profile 中执行 **45 项**检查，全部通过，包括：
  - Codex 与 Claude 的真实 authorization flow：方法选择、授权 URL、后续输入提示、本地回调端口、取消与释放；
  - 真实浏览器中设置页注册、两张卡片渲染与导航入口；
  - 安装包在不覆盖宿主依赖的布局下正常加载。
- 已有一次真实 ChatGPT 授权记录的经验证；**尚未在本机完成真实 Claude 授权**，目前验证到发起、交互与取消；**尚未向 Claude 或 Codex 模型发送真实请求**。

## 故障排查

页面和卡片不会空白或静默失败。每条提示对应明确原因：

| 提示 | 原因 | 处理 |
|---|---|---|
| 「正在连接 Harness…」 | 宿主接口尚未发布 | 等待；约 2 秒后会报错 |
| 「连不上 Harness 的登录服务（subscriptionAuth）」 | bundle 已加载，但宿主未发布 Remote contribution | 查看浏览器控制台 `[dsh-subscription-oauth]` 日志 |
| 「Codex / Claude 路由尚未在配置里声明」 | profile 缺少对应路由 | 按页面提示补充 keyless 路由并重启 |
| 「当前的 Harness 版本没有为 … 注册登录入口」 | `llm-pi-ai` 未挂载或目录中没有对应 provider | 检查 `llm-pi-ai` 加载状态与 Harness 版本 |
| 「界面组件缺失 …」 | 宿主重命名了 UI primitive | 携带 Harness 版本反馈 |

浏览器控制台日志以 `[dsh-subscription-oauth]` 开头。单个卡片渲染或请求失败由各自的错误边界隔离。

如果安装后 Harness 无法启动，请从 profile 的 `dsh.profile.bundles` 中移除 `dsh-subscription-oauth` 后重启。详见 [INSTALL.md](INSTALL.md#排错)。

## 安全

- token 仅保留在宿主侧，凭证由 pi-ai 写入 Harness 凭证库：
  `llm-pi-ai/openai-codex` 与 `llm-pi-ai/anthropic`。
- 浏览器端仅接收脱敏账号、套餐等级、有效期与额度信息；不会收到 token 或 refresh token。
- Codex 的 JWT 仅用于读取展示用套餐声明，不参与任何认证或刷新决策；Claude 的不透明 token 不被解码。
- 额度面板或指示器显示期间，宿主使用现有 Codex 授权向 `https://chatgpt.com/backend-api/wham/usage` 查询额度，通常每 5 分钟更新一次。不会发送对话内容或使用 Claude 凭证。

完整边界见 [SECURITY.md](SECURITY.md)。

## 开发

```sh
pnpm install
npm run check     # 类型检查（宿主 + 客户端）→ 构建 → 预检
npm test
```

### 目录结构

```text
src/
├── index.ts                 # 宿主入口，导出 SubscriptionAuthService
├── service.ts               # 通用 subscriptionAuth Remote 服务
├── route.ts                 # llm-pi-ai 路由探测
├── grant.ts                 # OAuth grant 公共解析
├── wire.ts                  # 宿主与客户端共享的 wire 类型
├── providers/
│   ├── types.ts             # Provider 适配器契约
│   ├── codex.ts             # OpenAI Codex 适配器
│   ├── claude.ts            # Claude 适配器
│   └── index.ts             # Provider 注册表
└── client/
    ├── index.ts             # 客户端入口与设置页注册
    ├── SubscriptionAuth.tsx # 「订阅登录」页面与卡片
    ├── providers.ts         # 卡片文案映射
    ├── api.ts               # Remote contribution
    ├── ErrorBoundary.tsx    # 单卡片错误边界
    └── locales.ts           # 中文 / 英文文案
```

### 新增 Provider

1. 在 `src/providers/` 新增 adapter，声明 pi-ai provider id、登录方法、凭证键和 grant 展示解析。
2. 在 `src/providers/index.ts` 注册。
3. 在 `src/wire.ts` 的 `ProviderId` 中加入新 id，并在 `src/client/providers.ts` 与 `src/client/locales.ts` 中补充文案。
4. 更新相关测试与文档。

### 构建产物与宿主依赖

`lib/` 与 `client/client.js` 是构建产物并提交到仓库，因为 `dsh.profile.bundles` 中的 bundle 导入失败会导致整个应用无法启动。修改 `src/` 后请运行 `npm run check`。

安装包不包含运行时依赖或 peer 依赖，也不执行安装期构建。`@deepseek-ai/*` 仅为开发依赖；运行时由 DSH 模块加载器提供宿主服务，避免旧版包覆盖内置授权和账号服务。`hoisted` 与 `isolated` 布局均受支持。

## 许可证

[MIT](LICENSE)
