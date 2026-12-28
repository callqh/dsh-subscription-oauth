# Install and usage

Step-by-step setup for **dsh-codex-oauth**. The [README](README.en.md) explains
what the plugin is and how it works; this file is only about getting it running.

**Most people should start with the prompt below.** Hand it to your Harness
agent and it will do the whole thing. The walkthrough underneath is the same
procedure written out.

- [Give this to your AI agent](#give-this-to-your-ai-agent)
- [What you need](#what-you-need)
- [1. Find your profile](#1-find-your-profile)
- [2. Declare the routes](#2-declare-the-routes)
- [3. Install the plugin](#3-install-the-plugin)
- [4. Restart](#4-restart)
- [5. Check the page](#5-check-the-page)
- [6. Sign in](#6-sign-in)
- [7. Use the models](#7-use-the-models)
- [Uninstall](#uninstall)
- [Troubleshooting](#troubleshooting)

## Give this to your AI agent

Everything below is mechanical. Paste this into your Harness agent and let it do
the work:

```text
Install and set up the DeepSeek Harness plugin at
https://github.com/callqh/dsh-codex-oauth for the profile I am running,
then verify it. Read INSTALL.en.md in that repository first.

Ground rules:
- Work only on my profile under ~/.dsh/profiles/. Do not touch any other profile.
- Before editing that profile's cordis.patch.yml or package.json, copy it to
  <same name>.bak-<epoch-ms> and tell me you did.
- The openai-codex and anthropic routes must stay KEYLESS:
  providers: { "openai-codex": {}, "anthropic": {} }.
  Never add apiKeyEnv to them — that swaps the subscription auth for an API key
  and breaks the sign-in.
- If my profile is `desktop`, the dsh CLI refuses to manage it. Install through
  the in-app plugin manager instead of editing files by hand.
- Do not restart Harness yourself. Tell me when to, and stop there.
- Do not add, remove, or upgrade anything else.

When you are done, report:
1. which profile and which Harness version you found;
2. whether the routes were already declared, and exactly what you changed;
3. how you installed the plugin, with the exact command or action;
4. what I should see in Settings -> Subscriptions;
5. anything that failed, quoted verbatim.
```

## What you need

- **DeepSeek Harness `0.4.0-rc.1`** — this is the runtime the current build was
  verified against; the earlier `0.1.x` was built on the `0.2.x` line. Run
  `dsh --version` or read the version in **Settings → General**.
- A **ChatGPT Plus or Pro** subscription and/or a **Claude Pro / Max**
  subscription.
- Write access to your DSH home (`~/.dsh` by default, or `$DSH_HOME`).

## Host dependencies

This plugin installs no DSH service packages and runs no install-time build. It ships built artifacts and uses host-provided services at runtime. Both `hoisted` and `isolated` work. When upgrading an old installation, use the original installation route to update and reinstall profile dependencies, pruning unused old transitive DSH packages, then restart manually. Preserve packages explicitly required by other plugins. Do not grant incompatible-version exemptions as a workaround.

## 1. Find your profile

A profile is a directory under `~/.dsh/profiles/`. Which one you are using
decides how the plugin gets installed.

| Where you are running | Profile | Install route |
|---|---|---|
| The Desktop app (Electron) | `desktop` | the in-app plugin manager |
| `dsh web` from a terminal | `web` (or whatever you passed to `--profile`) | the CLI |
| `dsh headless …` | same | the CLI |

Not sure? The Desktop app always uses `desktop`. From a terminal, the profile is
the name after `--profile`, and `dsh` with no flag boots `web`.

```sh
ls ~/.dsh/profiles/
```

## 2. Declare the routes

Add this to your profile's `cordis.patch.yml`
(`~/.dsh/profiles/<profile>/cordis.patch.yml`):

```yaml
- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      openai-codex: {}
      anthropic: {}
```

Add only the one you plan to sign in to if you prefer. If a `providers:` mapping
already exists (for example an `anthropic` model list), add the missing provider
under it — do not create a second `- id: llm-pi-ai` entry and do not remove the
existing model configuration.

**Back it up first** — a malformed patch file stops the profile from booting:

```sh
cp ~/.dsh/profiles/<profile>/cordis.patch.yml \
   ~/.dsh/profiles/<profile>/cordis.patch.yml.bak-$(date +%s)
```

### Why the empty value matters

`{}` is a **keyless** route: it keeps the provider's own authentication, which
is pi-ai's subscription OAuth — the grant the sign-in writes. `anthropic` also
supports API keys, but leaving it empty is what routes it to Claude subscription
sign-in.

Adding an `apiKeyEnv` instead replaces that with an API key. The sign-in will
still appear to work and the models will stop authenticating.

Without the entry the Models page has no row for that provider, and `llm-pi-ai`
never registers its adapter for the route, so a successful sign-in would leave
you with a stored credential and nothing that uses it. The affected card says
so, in those words, if it finds the route missing.

## 3. Install the plugin

Both build outputs (`lib/` and `client/client.js`) are committed to the
repository, so **there is no build step and nothing to approve at install time**.

### Desktop → the plugin manager

The Desktop app owns the `desktop` profile and its CLI refuses to manage it:

```
$ dsh plugin --profile desktop add dsh-codex-oauth
error: profile "desktop" is managed exclusively by the Electron application
```

Open **Settings → Built-in plugins** (or the Plugins entry in the sidebar) and
install from the repository URL or a local checkout. Then continue to
[step 4](#4-restart).

### CLI-managed profiles → `dsh plugin add`

`dsh plugin` is a passthrough to `pnpm` inside the profile, so it takes the same
specifiers:

```sh
# from GitHub
dsh plugin --profile web add github:callqh/dsh-codex-oauth

# from npm
dsh plugin --profile web add dsh-codex-oauth
```

### By hand

If neither route is available, a profile is just a directory with a
`package.json`:

```sh
cd ~/.dsh/profiles/<profile>
cp package.json package.json.bak-$(date +%s)
```

Add `"dsh-codex-oauth"` to `dsh.profile.bundles`, and the dependency:

```jsonc
{
  "dsh": {
    "profile": {
      "bundles": ["@deepseek-ai/dsh-base", "@deepseek-ai/dsh-web-app", "dsh-codex-oauth"]
    }
  },
  "dependencies": {
    "dsh-codex-oauth": "github:callqh/dsh-codex-oauth"
  }
}
```

```sh
pnpm install
```

## 4. Restart

A profile's bundle list is composed **at process start**, so the plugin is not
loaded until Harness restarts. Quit and reopen — for the Desktop app that means
quitting the application, not reloading the window.

## 5. Check the page

Open **Settings → Subscriptions**. You should see two cards, OpenAI Codex and
Claude:

![Subscriptions, not signed in](assets/screenshot-settings.png)

"The Codex / Claude route is not declared yet" instead means step 2 did not take
effect — the affected card says what to add. Any other red text names what is
missing. See [Troubleshooting](#troubleshooting).

> Updating from 0.1.x renames the sidebar entry from **Codex sign-in** to
> **Subscriptions**; the Codex card is still there.

## 6. Sign in

### OpenAI Codex

Press **Sign in with ChatGPT**. The flow asks which method you want:

- **Browser login (default)**: the authorization page opens in a new tab, and
  the callback is caught on the host at `127.0.0.1:1455`. Complete the login
  there; the card flips to signed in within about a second, with no page
  refresh. While it waits, the card also offers a link and a **Copy link**
  button.
- **Device code login**: choose it if the browser is on another machine. The
  card shows a `XXXX-XXXX` code and the address to enter it on, with a copy
  button. This method needs **"Enable device code authorization for Codex"**
  turned on in ChatGPT → Settings → Account security & login.

Signed in, the card shows a masked **Account**, your **Plan** and the **Valid
until** expiry; the full account id never leaves the host.

### Claude

Press **Sign in with Claude**. The flow asks which method you want:

- **Browser login (default)**: the authorization page opens in a new tab and a
  local callback on the host catches the redirect automatically.
- **Copy code login**: complete the login in Anthropic's page and paste the
  code it shows back into the card.

Claude's OAuth access token is opaque, so the card shows only **Valid until**;
there are no account or plan rows to show. **Sign out** deletes only that
provider's credential and leaves the other card alone.

## 7. Use the models

Pick a model whose provider is `openai-codex` or `anthropic` in the model
picker. With the route declared and the credential stored, just send a message;
nothing per-session is needed.

## Uninstall

1. Press **Sign out** on each card whose credential you want gone;
2. Remove `dsh-codex-oauth` from the profile's `dsh.profile.bundles` and
   `dependencies` (or uninstall it with the plugin manager), then run
   `pnpm install`;
3. Restart.

Nothing else is written: no configuration outside the profile, no files in the
workspace.

## Troubleshooting

The page never goes blank, and never fails silently.

| Display | Meaning | What to do |
|---|---|---|
| "Connecting to Harness…" | The host interface has not been published yet | Wait; it gives up and reports after ~2s |
| "Cannot reach the Harness sign-in service (subscriptionAuth)" | The client bundle loaded but the host refused its Remote contribution | Check the browser console lines starting with `[dsh-codex-oauth]` |
| "ui-primitives module is missing …" | The host renamed a UI primitive | Report it with your Harness version |
| "The Codex / Claude route is not declared yet" | Step 2 is missing | Add the route the card names, then restart |
| "This Harness build registered no sign-in flow for …" | `llm-pi-ai` is not mounted or its catalog lacks that provider | Confirm `llm-pi-ai` loads and the host version is supported |

Client breadcrumbs are logged under a `[dsh-codex-oauth]` prefix; the last line
says how far it got:

```
[dsh-codex-oauth] client apply
[dsh-codex-oauth] Remote namespace "subscriptionAuth" mounted
[dsh-codex-oauth] slot "settings.section" is declared; adding the subscription-oauth section
[dsh-codex-oauth] subscription sign-in page mounted in its settings section
```

A card that throws while rendering or fetching is caught by its own error
boundary and the other card keeps working.

### Harness will not start after installing

A bundle that fails to import in `dsh.profile.bundles` fails the whole boot.
The recovery dialog's "disable third-party plugins and restore the profile
patch" is the way out. To fix it by hand: remove `"dsh-codex-oauth"` from
`dsh.profile.bundles` in the profile's `package.json` (leaving the
`dependencies` entry is harmless) and restart.

The `*.bak-<timestamp>` backup from step 2 is for exactly this case.
