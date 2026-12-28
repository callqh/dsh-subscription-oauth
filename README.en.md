# dsh-codex-oauth

**Sign in to OpenAI Codex and Claude from DeepSeek Harness with your ChatGPT Plus/Pro or Claude Pro/Max subscription.**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-0.4.0--rc.1-4B6EF5)](https://github.com/deepseek-ai/deepseek-harness)

English | [中文](README.md)

Harness already ships everything a subscription sign-in needs: the OAuth flow,
token refresh, the credential store and the provider transport. pi-ai's catalog
has both `openai-codex` and `anthropic`, and `llm-pi-ai` registers an
authorization flow for each — but nothing calls them.

This plugin is that entrance: one **Subscriptions** settings page with a card
for Codex and a card for Claude. It implements no OAuth, stores no token, and
owns no refresh loop.

> The package name and plugin id remain `dsh-codex-oauth`, so an update from
> 0.1.x needs no reinstall or config change. The settings entry is now called
> **Subscriptions** instead of **Codex sign-in**.

## Set it up with an AI agent

Paste this into your Harness agent:

```text
Install the DeepSeek Harness plugin at https://github.com/callqh/dsh-codex-oauth
for the profile I am running, then verify it. INSTALL.en.md in that repository
has the exact steps.

Rules:
- Touch only my profile under ~/.dsh/profiles/, and back up any file before you
  edit it.
- The openai-codex and anthropic routes must stay KEYLESS:
  providers: { "openai-codex": {}, "anthropic": {} }.
  Never add apiKeyEnv — it swaps the subscription auth for an API key.
- If my profile is `desktop`, the dsh CLI refuses to manage it; use the in-app
  plugin manager.
- Do not restart Harness yourself. Tell me when to.

Then report: the profile and version you found, what you changed, how you
installed, what I should see in Settings -> Subscriptions, and anything that
failed, quoted verbatim.
```

Prefer to do it yourself, or want to check its work? **[INSTALL.en.md](INSTALL.en.md)**
is the same procedure written out.

## Install

**1. Declare the routes.** Add to
`~/.dsh/profiles/<profile>/cordis.patch.yml`:

```yaml
- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      openai-codex: {}
      anthropic: {}
```

Add only the one you plan to sign in to if you prefer; keep any existing
`anthropic` model list and just add the missing provider. The empty value is
the point: it keeps the provider's own authentication, which is the matching
subscription OAuth. An `apiKeyEnv` here would replace that with an API key and
the sign-in would stop working.

**2. Install the plugin.** On Desktop use the in-app plugin manager — the CLI
refuses to manage that profile. Elsewhere:

```sh
dsh plugin --profile web add github:callqh/dsh-codex-oauth
```

**3. Restart.** A profile's bundle list is composed at process start.

## Use

Open **Settings → Subscriptions**.

![Subscriptions, not signed in](assets/screenshot-settings.png)

The page has two independent cards, **OpenAI Codex** and **Claude**, each with
its own sign-in and sign-out:

- **Codex**: choose **Browser login** (default — the callback lands on
  `127.0.0.1:1455`) or **Device code** when the browser is on another machine.
- **Claude**: choose **Browser login** (default — an automatic local callback)
  or **Copy code login** (paste the code Anthropic shows you).

Signed in, the Codex card shows a masked account, your plan and the token's
expiry. Claude's access token is opaque and carries no account or plan claims,
so its card shows only the expiry. Both cards flip without a page refresh, and
signing out deletes only that provider's credential.

## Verified

- `npm test` — 56 cases across five lanes.
- `npm run stage-verify -- --browser` — 45 checks in a throwaway profile,
  driving the real Codex and Claude flows (method select, authorization URL,
  follow-up prompt, loopback callback, cancellation and port release) and
  rendering both cards in a real browser.
- A real ChatGPT sign-in has been completed on this machine; the credential it
  left is read back by the card. **A real Claude sign-in has not been completed
  on this machine yet** — it is verified up to starting, interacting with and
  cancelling the real flow. **No real request has been sent to a Claude or Codex
  model yet either.** If that is where it breaks for you, please open an issue.

Details: [VERIFICATION.md](VERIFICATION.md).

## Not working?

The page never goes blank. What it says, and what to do:

| Display | Meaning |
|---|---|
| "Connecting to Harness…" | The host interface has not been published yet; it gives up after ~2s |
| "Cannot reach the Harness sign-in service (subscriptionAuth)" | The bundle loaded but the host refused its Remote contribution |
| "The Codex / Claude route is not declared yet" | Step 1 is missing — the affected card prints what to add |
| "This Harness build registered no sign-in flow for Codex / Claude" | `llm-pi-ai` is not mounted, or its catalog lacks that provider |
| "ui-primitives module is missing …" | A host build that renamed a UI primitive |

The browser console carries the reason, under a `[dsh-codex-oauth]` prefix. The
last line it prints says how far it got. One card failing to render or fetch
does not affect the other.

If Harness will not start after installing, remove `"dsh-codex-oauth"` from
`dsh.profile.bundles` in the profile's `package.json` and restart — that is the
only place this plugin can break a boot, and [INSTALL.en.md](INSTALL.en.md) has
the rest.

## Development

```sh
pnpm install
npm run check     # typecheck (host + client) → build → preflight assertions
npm test
```

`src/` is TypeScript; `lib/` and `client/client.js` are build outputs and both
are committed, because a bundle that fails to import in a profile's
`dsh.profile.bundles` fails the whole application boot. Run `npm run check`
after changing anything under `src/`.

Provider differences live in `src/providers/`: each adapter declares only its
pi-ai provider id, login method, credential key and grant-facts reader. The
generic service (`src/service.ts`), route probe (`src/route.ts`) and settings
cards (`src/client/SubscriptionAuth.tsx`) are reused by provider id. Both the
host and render tests cover that one provider's login or failure never changes
the other's state.

### Host dependencies and upgrades

The distribution has no runtime or peer dependencies and runs no install-time build.
`@deepseek-ai/*` packages are development dependencies only. At runtime, DSH's
module loader supplies the host's services, preventing old packages from shadowing
built-in authorization and account services ([Issue #3](https://github.com/callqh/dsh-codex-oauth/issues/3)).
Both `hoisted` and `isolated` layouts are supported; changing the profile layout is unnecessary.

This removes dependency shadowing, not the need to check compatibility when host APIs change.
After upgrading an old installation, reinstall the profile dependencies to prune unused old
packages from its lockfile. Preserve dependencies explicitly required by other plugins.
On Desktop, update through the in-app Plugin Manager, then restart manually.

## Security

Tokens stay on the host. Each credential lives in one place — the harness
credential store, under `llm-pi-ai/openai-codex` or `llm-pi-ai/anthropic`,
written by pi-ai in pi-ai's format — and the browser receives only a masked
account, a plan tier and an expiry where those exist. [SECURITY.md](SECURITY.md)
has the full boundary.

## License

[MIT](LICENSE)
