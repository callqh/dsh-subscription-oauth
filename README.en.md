# dsh-subscription-oauth

**A DeepSeek Harness plugin for signing in to OpenAI Codex with a ChatGPT Plus / Pro subscription and to Claude with a Claude Pro / Max subscription.**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-0.4.0--rc.1-4B6EF5)](https://github.com/deepseek-ai/deepseek-harness)

English | [中文](README.md)

## Overview

DeepSeek Harness already ships the protocol and infrastructure needed for subscription sign-in: `llm-pi-ai` registers OAuth authorization flows for the `openai-codex` and `anthropic` providers, while pi-ai implements the provider flows, token refresh, and credential storage. What Harness does not provide is a user-facing entry point.

This plugin adds a **Settings → Subscriptions** page as the entry and display layer for those flows:

- starts and cancels sign-in, relaying authorization URLs, device codes, choices, and text prompts;
- reads and displays masked sign-in status (account, plan, expiry);
- deletes the matching credential record on sign-out.

The plugin **does not implement OAuth and does not store or refresh tokens**. Credential persistence, token refresh, and request authentication remain the responsibility of Harness and pi-ai.

## Features

- **Unified settings entry**: a **Subscriptions** page with one card for OpenAI Codex and one for Claude.
- **Codex subscription sign-in**: browser login and device-code login, with masked account, plan, and token expiry.
- **Codex quota**: see remaining percentages and reset countdowns in Subscriptions and beside the model picker when using Codex. The indicator prioritizes the five-hour window. Enable color thresholds in settings.
- **Claude subscription sign-in**: browser login and copy-code login; since Anthropic's OAuth access token is opaque, the card shows the expiry only.
- **Independent state**: each provider has its own flow, polling, error boundary, and credential key; one provider's sign-in or failure does not affect the other.
- **Least privilege**: the host side uses `ctx.authorization`, `ctx.credentials`, and `ctx.settings`; the browser never receives a full token.
- **Provider adapters**: vendor differences live in `src/providers/`, while the generic service and UI are reused by provider id.

## Architecture

![Sign-in and model-request architecture](assets/auth-flow.en.svg)

Solid lines show the sign-in and status paths; the dashed line shows the model-request path. Model requests use the stored credential directly through `llm-pi-ai` and do not pass through this plugin.

| Provider | pi-ai provider id | Login methods | Credential record |
|---|---|---|---|
| OpenAI Codex | `openai-codex` | Browser login / device code | `llm-pi-ai/openai-codex` |
| Claude | `anthropic` | Browser login / copy code | `llm-pi-ai/anthropic` |

## Requirements

- **DeepSeek Harness `0.4.0-rc.1`** (current verified version; `0.2.x` was used for earlier `0.1.x` verification).
- A **ChatGPT Plus / Pro** and/or **Claude Pro / Max** subscription.
- Write access to the DSH home directory (`~/.dsh` by default, or `$DSH_HOME`).

## Install

### Install with an AI agent

Give the following to an agent inside Harness:

```text
Install the DeepSeek Harness plugin at
https://github.com/callqh/dsh-subscription-oauth for the profile I am using,
then verify it. Follow INSTALL.en.md in that repository.

Constraints:
- Touch only my current profile under ~/.dsh/profiles/, and back up any file before editing it.
- The openai-codex and anthropic routes must stay KEYLESS:
  providers: { "openai-codex": {}, "anthropic": {} }.
  Never add apiKeyEnv; that would replace subscription auth with an API key.
- If my profile is `desktop`, the dsh CLI refuses to manage it; use the in-app plugin manager.
- Do not restart Harness automatically. Tell me when a restart is needed.

Report: the profile and version found, what changed, how it was installed, what I should see under
Settings -> Subscriptions, and any error messages.
```

### Manual installation

1. **Declare keyless routes.** Add the following to `~/.dsh/profiles/<profile>/cordis.patch.yml`:

   ```yaml
   - id: llm-pi-ai
     name: "@deepseek-ai/dsh-llm-pi-ai"
     config:
       providers:
         openai-codex: {}
         anthropic: {}
   ```

   Add only the provider you use if you prefer. If an `anthropic` model list already exists, keep it and add the missing provider. The value must be an empty object to retain the provider's own authentication; adding `apiKeyEnv` switches to API-key authentication.

2. **Install the plugin.**

   ```sh
   dsh plugin --profile web add github:callqh/dsh-subscription-oauth
   ```

   On Desktop, use the in-app plugin manager; the CLI does not manage the `desktop` profile.

3. **Restart Harness.** A profile's bundle list is composed at process start.

For the full procedure, permissions, and troubleshooting, see **[INSTALL.en.md](INSTALL.en.md)**.

## Usage

Open **Settings → Subscriptions**.

### OpenAI Codex

1. Select **Sign in with ChatGPT**.
2. Choose a login method:
   - **Browser login (default)**: the authorization page opens in a new tab and the callback is received on `127.0.0.1:1455`.
   - **Device code login**: for a browser on another machine; this requires enabling Codex device-code authorization in your ChatGPT account settings.
3. After sign-in, the card shows the masked account, plan, and token expiry without a page refresh.

### Claude

1. Select **Sign in with Claude**.
2. Choose a login method:
   - **Browser login (default)**: the authorization page opens in a new tab and a local callback completes the flow.
   - **Copy code login**: complete sign-in on Anthropic's page and paste the code back into the card.
3. After sign-in, the card shows the token expiry.

**Sign out** deletes only the credential record for that card and does not affect the other provider.

## Migrating from dsh-codex-oauth

Starting with `0.3.0`, the repository, npm package, and plugin id are **`dsh-subscription-oauth`**. The previous name was `dsh-codex-oauth`.

To migrate an existing `dsh-codex-oauth` installation:

1. In the profile's `package.json`, replace `dsh-codex-oauth` with `dsh-subscription-oauth` in `dsh.profile.bundles` and `dependencies`, using `github:callqh/dsh-subscription-oauth` as the source.
2. Run `pnpm install` again.
3. Restart Harness. The settings entry is **Subscriptions**.

GitHub redirects the old repository URL, but profiles should use the new package name and repository address. Existing credential records remain under `llm-pi-ai/*` and need no migration.

## Verification

Verified on DeepSeek Harness Desktop `0.4.0-rc.1` (macOS arm64). See [VERIFICATION.md](VERIFICATION.md) for the full record.

- `npm run check`: host and client type-check, build, and preflight all pass.
- `npm test`: **56 / 56** pass, covering grant parsing, the host service, Remote descriptors, real DOM rendering, and packed installation.
- `stage-verify --browser`: **45 / 45** checks pass in a throwaway profile, including:
  - real authorization flows for Codex and Claude: method selection, authorization URL, follow-up prompt, loopback callback, cancellation, and port release;
  - registration and rendering of both cards in a real browser, plus the settings navigation entry;
  - installation without shadowing host dependencies.
- A real ChatGPT sign-in has been completed previously; **a real Claude sign-in has not been completed on this machine**, and verification currently covers starting, interacting with, and cancelling the flow. **No real request has been sent to a Claude or Codex model.**

## Troubleshooting

The page and cards never fail silently. Each message maps to a specific cause:

| Message | Cause | Action |
|---|---|---|
| "Connecting to Harness…" | Host interface not published yet | Wait; an error is reported after about two seconds |
| "Cannot reach the Harness sign-in service (subscriptionAuth)" | The bundle loaded but the host did not publish the Remote contribution | Check browser console lines starting with `[dsh-subscription-oauth]` |
| "The Codex / Claude route is not declared yet" | The profile lacks the matching route | Add the keyless route shown on the card and restart |
| "This Harness build registered no sign-in flow for …" | `llm-pi-ai` is not mounted or the catalog lacks that provider | Check `llm-pi-ai` and the Harness version |
| "ui-primitives module is missing …" | The host renamed a UI primitive | Report with the Harness version |

Browser console logs are prefixed with `[dsh-subscription-oauth]`. A render or request failure in one card is isolated by its own error boundary.

If Harness does not start after installation, remove `dsh-subscription-oauth` from the profile's `dsh.profile.bundles` and restart. See [INSTALL.en.md](INSTALL.en.md#troubleshooting).

## Security

- Tokens remain on the host, written by pi-ai to the Harness credential store under `llm-pi-ai/openai-codex` and `llm-pi-ai/anthropic`.
- The browser receives only a masked account, plan tier, expiry, and quota facts; tokens and refresh tokens are never sent.
- Codex's JWT is decoded only for a display plan claim and never used for authentication or refresh decisions; Claude's opaque token is not decoded at all.
- While the quota panel or indicator is mounted, the host queries `https://chatgpt.com/backend-api/wham/usage` with the existing Codex grant, normally every five minutes. No conversation content or Claude credentials are sent.

See [SECURITY.md](SECURITY.md) for the full boundary.

## Development

```sh
pnpm install
npm run check     # typecheck (host + client) → build → preflight
npm test
```

### Layout

```text
src/
├── index.ts                 # host entry, exports SubscriptionAuthService
├── service.ts               # generic subscriptionAuth Remote service
├── route.ts                 # llm-pi-ai route probe
├── grant.ts                 # shared OAuth grant parsing
├── wire.ts                  # shared host/client wire types
├── providers/
│   ├── types.ts             # provider adapter contract
│   ├── codex.ts             # OpenAI Codex adapter
│   ├── claude.ts            # Claude adapter
│   └── index.ts             # provider registry
└── client/
    ├── index.ts             # client entry and settings page registration
    ├── SubscriptionAuth.tsx # Subscriptions page and cards
    ├── providers.ts         # card copy mapping
    ├── api.ts               # Remote contribution
    ├── ErrorBoundary.tsx    # per-card error boundary
    └── locales.ts           # Chinese / English copy
```

### Adding a provider

1. Add an adapter under `src/providers/` declaring its pi-ai provider id, login method, credential key, and grant-facts reader.
2. Register it in `src/providers/index.ts`.
3. Add the id to `ProviderId` in `src/wire.ts` and add copy in `src/client/providers.ts` and `src/client/locales.ts`.
4. Update tests and documentation.

### Build artifacts and host dependencies

`lib/` and `client/client.js` are build outputs committed to the repository, because a bundle that fails to import in `dsh.profile.bundles` prevents the whole application from starting. Run `npm run check` after changing anything under `src/`.

The distribution has no runtime or peer dependencies and runs no install-time build. `@deepseek-ai/*` packages are development dependencies only; at runtime, DSH's module loader supplies the host services, preventing old packages from shadowing built-in authorization and account services. Both `hoisted` and `isolated` layouts are supported.

## License

[MIT](LICENSE)
