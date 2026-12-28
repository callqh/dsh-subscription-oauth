/**
 * The sign-in page's two dictionaries.
 *
 * Written to one rule: every line has to answer "so what?". A state says what
 * is true, a failure says what happened and what to do about it, and anything
 * a user cannot act on does not appear at all. Provider-specific copy lives in
 * `PROVIDER_UI`, which points at keys in these tables.
 *
 * @module dsh-subscription-oauth/client/locales
 */

/** The locale namespace this plugin registers its dictionaries under. */
export const NS = 'subscription-oauth'

export const zh = {
  quota: 'Codex 剩余额度',
  quotaColors: '颜色随用量变化',
  quotaColorsHint: '剩余超过 50% 为绿色，降至 50% 变橙，降至 20% 变红。',
  colorUnsaved: '无法保存颜色设置，本次选择仅在当前页面生效。',
  testConnection: '测试连接',
  testHint: '测试仅查询额度，不发送模型请求。',
  testing: '正在测试连接…',
  quotaConnected: '额度接口连接成功',
  remaining: '剩余',
  primary: '主要额度',
  secondary: '次要额度',
  day: '天',
  hour: '小时',
  minute: '分钟',
  second: '秒',
  resetsIn: '距重置',
  resetDue: '等待额度更新',
  noReset: '暂未提供重置时间',
  refreshed: '更新于',
  refresh: '刷新额度',
  refreshing: '正在刷新…',
  quotaSignedOut: '请在「设置 → 订阅登录」中登录。',
  quotaExpired: '授权已过期。使用 Codex 后刷新额度，或重新登录。',
  quotaLimited: '查询过于频繁，请稍后刷新。',
  quotaUnavailable: '暂时无法读取额度，请稍后刷新。',
  nav: '订阅登录',
  heading: '订阅登录',
  intro: '用已有的 ChatGPT 或 Claude 订阅登录，不需要 API Key。',

  signedIn: '已登录',
  signedOut: '未登录',
  statusRunning: '登录中',
  statusFailed: '登录失败',

  account: '账号',
  plan: '套餐',
  expires: '有效期至',
  unknown: '未知',
  planPlus: 'Plus',
  planPro: 'Pro',

  codexTitle: 'OpenAI Codex',
  codexSubtitle: 'ChatGPT Plus / Pro 订阅',
  codexSignIn: '使用 ChatGPT 账号登录',
  codexSignInHint: '用已有的 ChatGPT 订阅登录，不需要 API Key。',
  codexSignOutConfirm: '退出后需要重新登录才能继续使用 Codex 模型。确定退出吗？',
  codexDone: '登录成功。Codex 模型现在可以使用了。',
  codexFlowMissing: '当前的 Harness 版本没有为 Codex 注册登录入口，无法发起登录。这通常意味着 llm-pi-ai 未挂载，或它的目录里没有 openai-codex。',
  codexRouteMissingTitle: 'Codex 路由尚未在配置里声明',
  codexRouteMissing: '登录本身可以完成，但 Harness 还不会把请求发给 Codex——profile 里缺少 llm-pi-ai 的 providers["openai-codex"]。在「模型」设置里添加该供应商（留空即用订阅登录，不需要 API Key），然后回到这里。',

  claudeTitle: 'Claude',
  claudeSubtitle: 'Claude Pro / Max 订阅',
  claudeSignIn: '使用 Claude 账号登录',
  claudeSignInHint: '用已有的 Claude 订阅登录，不需要 API Key。',
  claudeSignOutConfirm: '退出后需要重新登录才能继续使用 Claude 模型。确定退出吗？',
  claudeDone: '登录成功。Claude 模型现在可以使用了。',
  claudeFlowMissing: '当前的 Harness 版本没有为 Claude 注册登录入口，无法发起登录。这通常意味着 llm-pi-ai 未挂载，或它的目录里没有 anthropic。',
  claudeRouteMissingTitle: 'Claude 路由尚未在配置里声明',
  claudeRouteMissing: '登录本身可以完成，但 Harness 还不会把请求发给 Claude——profile 里缺少 llm-pi-ai 的 providers["anthropic"]。在「模型」设置里添加 Anthropic 供应商（留空即用订阅登录，不需要 API Key），然后回到这里。',

  signingIn: '等待浏览器完成登录…',
  stepInBrowser: '在浏览器里打开下面的地址，输入设备代码：',
  openPage: '打开授权页面',
  copyCode: '复制代码',
  copyLink: '复制链接',
  copied: '已复制',
  browserOpening: '授权页面会在新标签页打开。如果没有自动打开，点下面的链接，或复制后手动打开。',
  submit: '提交',
  cancel: '取消登录',
  signOut: '退出登录',

  checking: '正在读取登录状态…',
  connecting: '正在连接 Harness…',
  namespaceMissing: '连不上 Harness 的登录服务（subscriptionAuth）。插件已加载，但主进程没有把接口挂上——请把控制台里 [dsh-subscription-oauth] 开头的日志发出来。',
  working: '处理中…',

  cancelled: '已取消登录，没有产生任何凭证。',
  failed: '登录没有完成',

  seamsMissing: 'Harness 的授权或凭证服务没有挂载，这台机器上无法完成登录。',
  retry: '重试',
} as const

export const en = {
  quota: 'Codex remaining quota',
  quotaColors: 'Color by usage',
  quotaColorsHint: 'Green above 50% remaining, orange at 50%, red at 20% or less.',
  colorUnsaved: 'Could not save this setting. It applies only to the current page.',
  testConnection: 'Test connection',
  testHint: 'The test checks quota without sending a model request.',
  testing: 'Testing connection…',
  quotaConnected: 'Quota service connected',
  remaining: 'Remaining',
  primary: 'Primary limit',
  secondary: 'Secondary limit',
  day: 'd',
  hour: 'h',
  minute: 'm',
  second: 's',
  resetsIn: 'Resets in',
  resetDue: 'Awaiting updated quota',
  noReset: 'Reset time unavailable',
  refreshed: 'Updated',
  refresh: 'Refresh quota',
  refreshing: 'Refreshing…',
  quotaSignedOut: 'Sign in under Settings → Subscriptions.',
  quotaExpired: 'Authorization expired. Refresh after using Codex or sign in again.',
  quotaLimited: 'Too many requests. Refresh later.',
  quotaUnavailable: 'Quota unavailable. Refresh later.',
  nav: 'Subscriptions',
  heading: 'Subscription sign-in',
  intro: 'Sign in with the ChatGPT or Claude subscription you already have. No API key needed.',

  signedIn: 'Signed in',
  signedOut: 'Not signed in',
  statusRunning: 'Signing in',
  statusFailed: 'Sign-in failed',

  account: 'Account',
  plan: 'Plan',
  expires: 'Valid until',
  unknown: 'Unknown',
  planPlus: 'Plus',
  planPro: 'Pro',

  codexTitle: 'OpenAI Codex',
  codexSubtitle: 'ChatGPT Plus / Pro subscription',
  codexSignIn: 'Sign in with ChatGPT',
  codexSignInHint: 'Uses the ChatGPT subscription you already have. No API key needed.',
  codexSignOutConfirm: 'After signing out you will need to sign in again to use Codex models. Sign out?',
  codexDone: 'Signed in. Codex models are ready to use.',
  codexFlowMissing: 'This Harness build registered no sign-in flow for Codex, so one cannot be started. That usually means llm-pi-ai is not mounted, or its catalog ships no openai-codex.',
  codexRouteMissingTitle: 'The Codex route is not declared yet',
  codexRouteMissing: 'Signing in will work, but Harness still will not route requests to Codex: the profile declares no providers["openai-codex"] for llm-pi-ai. Add that provider in Models settings (leave it empty — the subscription sign-in needs no API key), then come back.',

  claudeTitle: 'Claude',
  claudeSubtitle: 'Claude Pro / Max subscription',
  claudeSignIn: 'Sign in with Claude',
  claudeSignInHint: 'Uses the Claude subscription you already have. No API key needed.',
  claudeSignOutConfirm: 'After signing out you will need to sign in again to use Claude models. Sign out?',
  claudeDone: 'Signed in. Claude models are ready to use.',
  claudeFlowMissing: 'This Harness build registered no sign-in flow for Claude, so one cannot be started. That usually means llm-pi-ai is not mounted, or its catalog ships no anthropic.',
  claudeRouteMissingTitle: 'The Claude route is not declared yet',
  claudeRouteMissing: 'Signing in will work, but Harness still will not route requests to Claude: the profile declares no providers["anthropic"] for llm-pi-ai. Add the Anthropic provider in Models settings (leave it empty — the subscription sign-in needs no API key), then come back.',

  signingIn: 'Waiting for the browser to finish…',
  stepInBrowser: 'Open this address in your browser and enter the device code:',
  openPage: 'Open authorization page',
  copyCode: 'Copy code',
  copyLink: 'Copy link',
  copied: 'Copied',
  browserOpening: 'The authorization page opens in a new tab. If it did not, use the link below or copy it.',
  submit: 'Submit',
  cancel: 'Cancel sign-in',
  signOut: 'Sign out',

  checking: 'Reading sign-in state…',
  connecting: 'Connecting to Harness…',
  namespaceMissing: 'Cannot reach the Harness sign-in service (subscriptionAuth). The plugin loaded, but the host did not publish the interface — please share the console lines starting with [dsh-subscription-oauth].',
  working: 'Working…',

  cancelled: 'Sign-in cancelled. Nothing was stored.',
  failed: 'Sign-in did not finish',

  seamsMissing: 'This Harness has no authorization or credential service mounted, so signing in is not possible here.',
  retry: 'Retry',
} as const

/** Every key the card renders, so a missing translation is a type error. */
export type MessageKey = keyof typeof zh

/**
 * Bind one dictionary lookup to a locale service.
 *
 * The service's own `bind` returns a function typed against an open string
 * key; this narrows it so a typo in a key is caught at build time instead.
 * @param bind - the dictionary lookup the locale service returned.
 * @returns a lookup restricted to {@link MessageKey}.
 */
export function bindMessages(bind: (key: string) => string): (key: MessageKey) => string {
  return (key) => bind(key)
}
