# Install and usage

This document describes installation, configuration, usage, and removal of **dsh-subscription-oauth**. For the design and architecture, see [README](README.en.md).

## Give this to an AI agent

Give the following to an agent inside Harness; it can complete installation and verification:

```text
Install and configure the DeepSeek Harness plugin at
https://github.com/callqh/dsh-subscription-oauth for the profile I am using,
then verify it. Read INSTALL.en.md in that repository first.

Constraints:
- Touch only my current profile under ~/.dsh/profiles/; do not modify other profiles.
- Before editing that profile's cordis.patch.yml or package.json, copy it to
  <same name>.bak-<epoch-ms> and tell me you did.
- The openai-codex and anthropic routes must stay KEYLESS:
  providers: { "openai-codex": {}, "anthropic": {} }.
  Never add apiKeyEnv; that would replace subscription auth with an API key.
- If my profile is `desktop`, the dsh CLI refuses to manage it; use the in-app
  plugin manager instead of editing files by hand.
- Do not restart Harness automatically. Tell me when a restart is needed.
- Do not add, remove, or upgrade other dependencies.

Report:
1. the current profile and Harness version;
2. whether the routes already existed, and exactly what changed;
3. how the plugin was installed, with command or action;
4. what I should see under Settings -> Subscriptions;
5. any failure, quoted verbatim.
```

## Requirements

- **DeepSeek Harness `0.4.0-rc.1`** (current verified version).
- A **ChatGPT Plus / Pro** and/or **Claude Pro / Max** subscription.
- Write access to the DSH home directory (`~/.dsh` by default, or `$DSH_HOME`).

## Host dependencies and build artifacts

The plugin installs no DSH service packages and runs no install-time build. `lib/` and `client/client.js` are committed and use host-provided services at runtime. Both `hoisted` and `isolated` layouts are supported.

When updating from an older version, update through the original installation route and reinstall profile dependencies to prune unused transitive packages; do not remove packages explicitly required by other plugins. On Desktop, update through the in-app plugin manager and restart manually.

## 1. Find your profile

Profiles live under `~/.dsh/profiles/`. The profile and installation route depend on how Harness is running:

| Runtime | Profile | Installation route |
|---|---|---|
| Desktop app (Electron) | `desktop` | in-app plugin manager |
| Terminal `dsh web` | `web` (or the name passed to `--profile`) | CLI |
| `dsh headless …` | same | CLI |

```sh
ls ~/.dsh/profiles/
```

## 2. Declare the routes

Add the following to `~/.dsh/profiles/<profile>/cordis.patch.yml`:

```yaml
- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      openai-codex: {}
      anthropic: {}
```

- Add only the provider you plan to sign in to if you prefer.
- If a `providers:` mapping already exists (for example an `anthropic` model list), add the missing provider under it; do not create a second `- id: llm-pi-ai` entry and do not remove the existing model configuration.
- Back it up before editing:

```sh
cp ~/.dsh/profiles/<profile>/cordis.patch.yml \
   ~/.dsh/profiles/<profile>/cordis.patch.yml.bak-$(date +%s)
```

### Why the value must be empty

`{}` is a **keyless** route: it retains the provider's own authentication, which is pi-ai's subscription OAuth. `anthropic` also supports API keys; leaving the value empty is what routes it to Claude subscription sign-in.

Adding `apiKeyEnv` switches authentication to an API key: sign-in may still appear to succeed, but model requests will fail authentication. If the profile lacks the route, `llm-pi-ai` does not register an adapter for it; a successful sign-in would only store a credential that nothing uses. The affected card reports the missing route.

## 3. Install the plugin

The `desktop` profile is managed exclusively by the application; its CLI refuses management:

```text
$ dsh plugin --profile desktop add dsh-subscription-oauth
error: profile "desktop" is managed exclusively by the Electron application
```

On Desktop, open **Settings → Built-in plugins** (or the Plugins entry in the sidebar) and install from the repository URL or a local directory.

For CLI-managed profiles:

```sh
# from GitHub
dsh plugin --profile web add github:callqh/dsh-subscription-oauth

# from npm
dsh plugin --profile web add dsh-subscription-oauth
```

Manual installation (a profile is a directory with a `package.json`):

```sh
cd ~/.dsh/profiles/<profile>
cp package.json package.json.bak-$(date +%s)
```

Add `"dsh-subscription-oauth"` to `dsh.profile.bundles` and declare the dependency:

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

## 4. Restart

A profile's bundle list is composed at process start. Quit and reopen the entire application (not just the window) for the plugin to load.

## 5. Check the settings page

Open **Settings → Subscriptions**. You should see two cards, OpenAI Codex and Claude:

![Sign-in and model-request architecture](assets/auth-flow.en.svg)

- If a card displays "The Codex / Claude route is not declared yet", check step 2.
- If it displays "This Harness build registered no sign-in flow for …", check that `llm-pi-ai` loads and the Harness version is supported.
- Other messages name the missing piece; see [Troubleshooting](#troubleshooting).

## 6. Sign in

### OpenAI Codex

Select **Sign in with ChatGPT**, then choose a login method:

- **Browser login (default)**: the authorization page opens in a new tab and the callback is received on `127.0.0.1:1455`. The card flips to signed in about a second after completion, without a refresh.
- **Device code login**: for a browser on another machine. The card shows a `XXXX-XXXX` code and a copyable address. Enable **"Enable device code authorization for Codex"** in ChatGPT → Settings → Account security & login first.

Signed in, the card shows the masked account, plan, and expiry.

### Claude

Select **Sign in with Claude**, then choose a login method:

- **Browser login (default)**: the authorization page opens in a new tab and a local callback completes the flow.
- **Copy code login**: complete sign-in on Anthropic's page and paste the code back into the card.

Claude's OAuth access token is opaque and contains no account or plan claims, so the card shows only the expiry.

**Sign out** deletes only that provider's credential and leaves the other card untouched.

## 7. Use the models

Choose a model for the matching provider in the model picker:

- Codex: `openai-codex`
- Claude: `anthropic`

With the route declared and the credential stored, send messages normally; no per-session configuration is required.

## Migrating from dsh-codex-oauth

Starting with `0.3.0`, the package name and plugin id are `dsh-subscription-oauth`. To migrate from `dsh-codex-oauth`:

1. Sign out if desired (credentials live under `llm-pi-ai/*` and remain valid after migration).
2. In the profile's `package.json`, replace `dsh-codex-oauth` with `dsh-subscription-oauth` in `dsh.profile.bundles` and `dependencies`; use `github:callqh/dsh-subscription-oauth` as the source.
3. Run `pnpm install` again.
4. Restart Harness.

Do not keep both the old and new packages installed simultaneously; duplicate `subscriptionAuth` services or bundle entries may result.

## Uninstall

1. Press **Sign out** on each card you want to clear;
2. Remove `dsh-subscription-oauth` from the profile's `dsh.profile.bundles` and `dependencies` (or uninstall via the plugin manager), then run `pnpm install`;
3. Restart Harness.

The plugin writes no configuration outside the profile and creates no files in the workspace.

## Troubleshooting

| Symptom | Cause | Action |
|---|---|---|
| "Connecting to Harness…" | Host interface not published yet | Wait; it reports an error after about two seconds |
| "Cannot reach the Harness sign-in service (subscriptionAuth)" | The bundle loaded but the host did not publish the Remote contribution | Check browser console lines starting with `[dsh-subscription-oauth]` |
| "ui-primitives module is missing …" | The host renamed a UI primitive | Report with the Harness version |
| "The Codex / Claude route is not declared yet" | Step 2 route is missing | Add the route shown on the card and restart |
| "This Harness build registered no sign-in flow for …" | `llm-pi-ai` is not mounted or the catalog lacks that provider | Check `llm-pi-ai` and the Harness version |

Browser console logs are prefixed with `[dsh-subscription-oauth]`:

```text
[dsh-subscription-oauth] client apply
[dsh-subscription-oauth] Remote namespace "subscriptionAuth" mounted
[dsh-subscription-oauth] slot "settings.section" is declared; adding the subscription-oauth section
[dsh-subscription-oauth] subscription sign-in page mounted in its settings section
```

A render or request failure in one card is isolated by its error boundary and does not affect the other card.

### Harness does not start after installation

A bundle that fails to import in `dsh.profile.bundles` prevents the whole application from starting. Use the recovery dialog's "disable third-party plugins and restore the profile patch", or manually remove `"dsh-subscription-oauth"` from `dsh.profile.bundles` in `package.json` and restart. The `*.bak-<timestamp>` backup from step 2 can restore the configuration.
