# dsh-codex-oauth

**在 DeepSeek Harness 里用订阅登录 OpenAI Codex 和 Claude。**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-0.4.0--rc.1-4B6EF5)](https://github.com/deepseek-ai/deepseek-harness)

[English](README.en.md) | 中文

Harness 其实已经把订阅登录该有的都带上了：OAuth 流程、token 刷新、凭证存储、连供应商接口的传输层。pi-ai 的目录里有 `openai-codex` 和 `anthropic` 两个供应商，`llm-pi-ai` 也为它们各自注册了 authorization flow——但没有任何地方去调用它们。

这个插件就是那个入口：在设置里给出一页「订阅登录」，Codex 和 Claude 各一张卡片。它不实现 OAuth，不存 token，也不管刷新。

> 包名和插件 id 仍是 `dsh-codex-oauth`，从 0.1.x 更新不需要重装或改配置；设置里的入口已从「Codex 登录」改为「订阅登录」。

## 交给 AI 装

把下面这段丢给 Harness 里的 agent：

```text
请为我现在使用的 profile 安装这个 DeepSeek Harness 插件：
https://github.com/callqh/dsh-codex-oauth
装完做验证。确切步骤在那个仓库的 INSTALL.md 里。

硬性要求：
- 只动 ~/.dsh/profiles/ 下我正在用的那一个 profile，改任何文件前先备份。
- openai-codex 和 anthropic 路由必须保持 KEYLESS：
  providers: { "openai-codex": {}, "anthropic": {} }。
  绝对不要加 apiKeyEnv —— 那会把订阅认证换成 API Key。
- 如果我的 profile 是 `desktop`，dsh CLI 拒绝管理它，请用应用内的插件管理器。
- 不要自己重启 Harness，告诉我什么时候重启。

做完汇报：你找到的 profile 与版本、你改了什么、怎么装的、我应该在
「设置 -> 订阅登录」里看到什么，以及任何失败的原文错误信息。
```

想自己动手、或者要核对它干了什么，完整步骤在 **[INSTALL.md](INSTALL.md)**。

## 安装

**1. 声明路由。** 在 `~/.dsh/profiles/<profile>/cordis.patch.yml` 里加：

```yaml
- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      openai-codex: {}
      anthropic: {}
```

只登录其中一个，就只加那一行；已有的 `anthropic` 模型列表请保留，只补缺少的供应商。值必须是空的。空值才会保留供应商自己的认证方式，也就是对应的订阅 OAuth。这里写上 `apiKeyEnv`，认证就变成 API Key 了，订阅登录随即失效。

**2. 装插件。** 桌面端用应用内的插件管理器——CLI 不管理那个 profile。其它情况：

```sh
dsh plugin --profile web add github:callqh/dsh-codex-oauth
```

**3. 重启。** profile 的 bundle 列表是启动时组装的，不重启不会加载。

## 用法

打开 **设置 → 订阅登录**。

![订阅登录，未登录状态](assets/screenshot-settings.png)

页面里有 **OpenAI Codex** 和 **Claude** 两张卡片，各自独立登录、独立退出：

- **Codex**：点「使用 ChatGPT 账号登录」，选**浏览器登录**（默认，回调落到 `127.0.0.1:1455`）或**设备码**（浏览器不在这台机器上时用）。
- **Claude**：点「使用 Claude 账号登录」，选**浏览器登录**（默认，回调自动落到本机）或**复制代码登录**（把 Anthropic 给出的代码粘贴回来）。

登录后，Codex 卡片显示脱敏账号、套餐和 token 有效期；Claude 的 access token 是不透明令牌，没有账号与套餐声明，所以只显示有效期。两张卡片都不用刷新页面就会切到已登录；退出登录只删除对应供应商的凭证。

## 验证到什么程度

- `npm test` —— 56 个用例，含安装包回归验证。
- `npm run stage-verify -- --browser` —— 在一个一次性 profile 里跑 45 项检查，驱动 Codex 和 Claude 的真实 flow：首问方法选择、授权 URL 通知、后续输入提示、本地回调端口、取消与释放；并用真实浏览器渲染两张卡片。
- 本机曾完成过一次真实的 ChatGPT 授权，卡片能把那份凭证读回来。**Claude 的真实授权尚未在本机完成**，目前验证到发起、交互和取消；**也还没向 Claude 或 Codex 模型发过真实请求**。如果你正好卡在这里，欢迎开 issue。

细节见 [VERIFICATION.md](VERIFICATION.md)。

## 出问题了

卡片和页面都不会白屏。每一条提示都对应一个明确的原因：

| 显示 | 含义 |
|---|---|
| 「正在连接 Harness…」 | 宿主接口还没发布，约 2 秒后会放弃并报错 |
| 「连不上 Harness 的登录服务（subscriptionAuth）」 | bundle 加载了，但宿主拒绝了它的 Remote contribution |
| 「Codex / Claude 路由尚未在配置里声明」 | 缺第 1 步——对应卡片会把要加的 YAML 说明打出来 |
| 「当前的 Harness 版本没有为 Codex / Claude 注册登录入口」 | `llm-pi-ai` 未挂载，或目录里没有对应供应商 |
| 「界面组件缺失 …」 | 宿主重命名了某个 UI primitive |

真正的原因在浏览器控制台里，日志以 `[dsh-codex-oauth]` 开头，最后一条会告诉你它走到了哪一步。一张卡片渲染或请求失败不会影响另一张。

如果装完 Harness 起不来：从 profile 的 `package.json` 里把 `"dsh-codex-oauth"` 从 `dsh.profile.bundles` 中删掉，然后重启。旧版本还可能因依赖覆盖内置服务而阻止启动，见下方升级说明。[INSTALL.md](INSTALL.md) 里有完整说明。

## 开发

```sh
pnpm install
npm run check     # 类型检查（宿主 + 客户端）→ 构建 → 预检断言
npm test
```

`src/` 是 TypeScript，`lib/` 和 `client/client.js` 是构建产物，两个都提交进仓库了——因为 `dsh.profile.bundles` 里的 bundle 一旦导入失败，整个应用都起不来。改完 `src/` 下任何东西，跑一次 `npm run check`。

结构上，供应商差异隔离在 `src/providers/`：每个 adapter 只声明自己的 pi-ai provider id、登录方法、凭证键和 grant 展示解析；通用服务（`src/service.ts`）、路由探测（`src/route.ts`）和设置卡片（`src/client/SubscriptionAuth.tsx`）按 provider id 复用。客户端测试和渲染测试都覆盖「一个 provider 的登录/失败不影响另一个」。

### 宿主依赖与升级

安装包没有运行时依赖或 peer 依赖，也不会在安装时执行构建。`@deepseek-ai/*` 仅保留为开发依赖；运行时由 DSH 的模块加载器提供当前宿主的服务，避免旧版包覆盖内置授权和账号服务（[Issue #3](https://github.com/callqh/dsh-codex-oauth/issues/3)）。
`hoisted` 和 `isolated` 均可使用，无需更改 profile 的依赖布局。

这消除了安装依赖造成的版本覆盖，但不保证未来宿主 API 变更仍然兼容。
已安装旧版本时，更新插件后重新安装 profile 依赖，以清理锁文件中不再需要的旧包；不要删除其他插件明确依赖的包。Desktop 使用应用内插件管理器更新，然后手动重启。

## 安全

token 只留在宿主侧。凭证只存一份——harness 凭证库里 `llm-pi-ai/openai-codex` 和 `llm-pi-ai/anthropic` 两条记录，由 pi-ai 按其自己的格式写入——浏览器端只拿得到脱敏账号、套餐等级和有效期。完整边界见 [SECURITY.md](SECURITY.md)。

## 许可

[MIT](LICENSE)
