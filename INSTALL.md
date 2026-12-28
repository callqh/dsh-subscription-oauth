# 安装与使用

本文档说明 **dsh-subscription-oauth** 的安装、配置、使用与卸载步骤。插件原理与架构见 [README](README.md)。

## 交给 AI Agent

将以下内容交给 Harness 中的 agent，可完成安装与验证：

```text
请为我现在使用的 profile 安装并配置这个 DeepSeek Harness 插件：
https://github.com/callqh/dsh-subscription-oauth
完成后进行验证。请先阅读仓库中的 INSTALL.md。

约束：
- 只修改 ~/.dsh/profiles/ 下当前正在使用的 profile，不要修改其他 profile。
- 修改该 profile 的 cordis.patch.yml 或 package.json 前，先复制一份为
  同名 .bak-<epoch-ms>，并告知已备份。
- openai-codex 和 anthropic 路由必须保持 KEYLESS：
  providers: { "openai-codex": {}, "anthropic": {} }。
  不要添加 apiKeyEnv，否则订阅认证会被替换为 API Key。
- 如果当前 profile 是 `desktop`，dsh CLI 不会管理它，请使用应用内插件管理器，
  不要手工修改文件。
- 不要自动重启 Harness，完成后告知何时需要重启。
- 不要增删或升级其他依赖。

完成后汇报：
1. 当前 profile 与 Harness 版本；
2. 路由是否已存在，以及具体改动；
3. 插件安装方式与命令或操作；
4. 在「设置 -> 订阅登录」中应看到的内容；
5. 任何失败信息（原文引用）。
```

## 环境要求

- **DeepSeek Harness `0.4.0-rc.1`**（当前验证版本）。
- **ChatGPT Plus / Pro** 或 **Claude Pro / Max** 订阅，至少一个。
- 对 DSH home 的写权限（默认 `~/.dsh`，或 `$DSH_HOME`）。

## 宿主依赖与构建产物

插件不安装 DSH 服务包，也不执行安装期构建；`lib/` 与 `client/client.js` 已随仓库提交，运行时复用宿主服务。`hoisted` 与 `isolated` 布局均可使用。

从旧版本更新时，应通过原安装途径更新，并重新安装 profile 依赖，以清理不再需要的传递依赖；不要删除其他插件明确依赖的包。Desktop 端请使用应用内插件管理器更新并手动重启。

## 1. 确认 profile

profile 位于 `~/.dsh/profiles/`。不同运行方式对应的 profile 与安装途径如下：

| 运行方式 | profile | 安装途径 |
|---|---|---|
| 桌面端应用（Electron） | `desktop` | 应用内插件管理器 |
| 终端 `dsh web` | `web`（或 `--profile` 指定的名称） | 命令行 |
| `dsh headless …` | 同上 | 命令行 |

```sh
ls ~/.dsh/profiles/
```

## 2. 声明路由

在 `~/.dsh/profiles/<profile>/cordis.patch.yml` 中添加：

```yaml
- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      openai-codex: {}
      anthropic: {}
```

- 仅登录一个 provider 时，可只添加对应项。
- 如果已有 `providers:`（例如 `anthropic` 模型列表），在原有 `providers:` 下补充缺少的 provider，不要新建第二个 `- id: llm-pi-ai` 项，也不要删除原有模型配置。
- 修改前备份：

```sh
cp ~/.dsh/profiles/<profile>/cordis.patch.yml \
   ~/.dsh/profiles/<profile>/cordis.patch.yml.bak-$(date +%s)
```

### 为什么必须使用空值

`{}` 表示 **keyless** 路由：保留供应商自身的认证方式，对应 pi-ai 的订阅 OAuth。`anthropic` 同时支持 API Key，留空才会使用 Claude 订阅登录。

写入 `apiKeyEnv` 会把认证方式改为 API Key：登录界面仍可能显示成功，但模型请求会出现认证失败。如果 profile 中缺少对应路由，`llm-pi-ai` 不会注册该路由的适配器；即使登录成功，也只是保存了一份不会被使用的凭证。此时对应卡片会提示路由未声明。

## 3. 安装插件

桌面端 `desktop` profile 由应用独占，CLI 会拒绝管理：

```text
$ dsh plugin --profile desktop add dsh-subscription-oauth
error: profile "desktop" is managed exclusively by the Electron application
```

桌面端请打开 **设置 → 内置插件**（或侧边栏「插件」），从仓库地址或本地目录安装。

CLI 管理的 profile：

```sh
# 从 GitHub 安装
dsh plugin --profile web add github:callqh/dsh-subscription-oauth

# 从 npm 安装
dsh plugin --profile web add dsh-subscription-oauth
```

手工安装（profile 即包含 `package.json` 的目录）：

```sh
cd ~/.dsh/profiles/<profile>
cp package.json package.json.bak-$(date +%s)
```

在 `dsh.profile.bundles` 中加入 `"dsh-subscription-oauth"`，并在 `dependencies` 中声明：

```jsonc
{
  "dsh": {
    "profile": {
      "bundles": ["@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app", "dsh-subscription-oauth"]
    }
  },
  "dependencies": {
    "dsh-subscription-oauth": "github:callqh/dsh-subscription-oauth"
  }
}
```

```sh
pnpm install
```

## 4. 重启

profile 的 bundle 列表在进程启动时组装。退出整个应用并重新打开（不是刷新窗口）后插件才会加载。

## 5. 检查设置页

打开 **设置 → 订阅登录**，应看到 OpenAI Codex 与 Claude 两张卡片，结构如下：

![登录与模型请求路径架构图](assets/auth-flow.zh.svg)

- 如果卡片显示「Codex / Claude 路由尚未在配置里声明」，检查第 2 步。
- 如果显示「当前的 Harness 版本没有为 … 注册登录入口」，检查 `llm-pi-ai` 是否加载、Harness 版本是否受支持。
- 其他错误信息会指出具体缺失项，见[排错](#排错)。

## 6. 登录

### OpenAI Codex

点击 **使用 ChatGPT 账号登录**，选择登录方式：

- **浏览器登录（默认）**：授权页在新标签页打开，回调由主机侧 `127.0.0.1:1455` 接收。完成后约一秒卡片变为已登录，无需刷新页面。
- **设备码登录**：浏览器位于其他机器时使用。卡片会显示 `XXXX-XXXX` 与可复制的地址。需要先在 ChatGPT → 设置 → 账户安全与登录中开启**「为 Codex 启用设备代码授权」**。

登录后卡片展示脱敏账号、套餐与有效期。

### Claude

点击 **使用 Claude 账号登录**，选择登录方式：

- **浏览器登录（默认）**：授权页在新标签页打开，主机自动接收本机回调。
- **复制代码登录**：在 Anthropic 完成登录后，将页面给出的代码粘贴回卡片并提交。

Claude 的 OAuth access token 是不透明令牌，不包含账号或套餐声明，因此卡片仅展示有效期。

点击 **退出登录** 仅删除当前 provider 的凭证记录，不影响另一张卡片。

## 7. 使用模型

在模型选择器中选择对应供应商的模型：

- Codex：`openai-codex`
- Claude：`anthropic`

路由已声明且凭证已保存后，直接发送消息即可，无需为每个会话额外配置。

## 从 dsh-codex-oauth 迁移

自 `0.3.0` 起包名与插件 id 改为 `dsh-subscription-oauth`。旧版 `dsh-codex-oauth` 的迁移步骤：

1. 退出登录（可选，凭证记录位于 `llm-pi-ai/*`，迁移后继续有效）。
2. 在 profile 的 `package.json` 中，将 `dsh.profile.bundles` 与 `dependencies` 里的 `dsh-codex-oauth` 替换为 `dsh-subscription-oauth`；依赖来源改为 `github:callqh/dsh-subscription-oauth`。
3. 重新执行 `pnpm install`。
4. 重启 Harness。

不要同时保留新旧两个包，否则可能出现重复的 `subscriptionAuth` 服务或重复的 bundle 条目。

## 卸载

1. 在「订阅登录」页面点击对应卡片的 **退出登录**，删除凭证；
2. 从 profile 的 `dsh.profile.bundles` 和 `dependencies` 中移除 `dsh-subscription-oauth`（或使用插件管理器卸载），并执行 `pnpm install`；
3. 重启 Harness。

插件不会在 profile 之外写入配置文件，也不会在工作区创建文件。

## 排错

| 现象 | 原因 | 处理 |
|---|---|---|
| 「正在连接 Harness…」 | 宿主接口尚未发布 | 等待；约 2 秒后会报错 |
| 「连不上 Harness 的登录服务（subscriptionAuth）」 | bundle 已加载，但宿主未发布 Remote contribution | 查看浏览器控制台 `[dsh-subscription-oauth]` 日志 |
| 「界面组件缺失 …」 | 宿主重命名了 UI primitive | 提供 Harness 版本信息 |
| 「Codex / Claude 路由尚未在配置里声明」 | 缺少第 2 步路由 | 按卡片提示补充路由并重启 |
| 「当前的 Harness 版本没有为 … 注册登录入口」 | `llm-pi-ai` 未挂载或目录中无对应 provider | 检查 `llm-pi-ai` 与 Harness 版本 |

浏览器控制台日志前缀为 `[dsh-subscription-oauth]`：

```text
[dsh-subscription-oauth] client apply
[dsh-subscription-oauth] Remote namespace "subscriptionAuth" mounted
[dsh-subscription-oauth] slot "settings.section" is declared; adding the subscription-oauth section
[dsh-subscription-oauth] subscription sign-in page mounted in its settings section
```

单张卡片渲染或请求失败会被其错误边界隔离，不影响另一张卡片。

### 安装后应用无法启动

`dsh.profile.bundles` 中任何 bundle 导入失败都会阻止整个应用启动。可使用恢复弹窗中的「禁用第三方插件并恢复 profile patch」，或手工从 `package.json` 的 `dsh.profile.bundles` 中移除 `"dsh-subscription-oauth"` 后重启。第 2 步的 `*.bak-<时间戳>` 备份可用于恢复配置。
