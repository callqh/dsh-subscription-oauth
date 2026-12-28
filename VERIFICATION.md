# VERIFICATION

Last verified: 2026-12-28, on this machine (macOS, arm64).

Package rename: version `0.3.0` renames the repository, npm package and plugin id to
`dsh-subscription-oauth` (`subscription-oauth`). The full checks below were re-run
after the rename and the removal of the screenshot asset.

Runtime under test: packaged **DeepSeek Harness Desktop 0.4.0-rc.1** (the
`app.asar` extracted for the CLI), bundled **Node 24.22.3**, **pnpm 12.4.2**.
Development type-checking uses the pinned `0.2.0-rc.2` packages declared in
`devDependencies`.

## What was run

### 1. `npm run check` — passed

Host and client type-check, build (`lib/` + `client/client.js`), then the
preflight gate: manifest shape, committed artifacts present, no host packages or
install scripts, patch row spelling, no build-machine paths in published files.

### 2. `npm test` — 56/56 passed

Lanes: grant projection (`grant.test.mjs`), host service over real Cordis
contexts (`host.test.mjs`), client wiring (`client.test.mjs`), descriptors
against the real reflection registry (`descriptors.test.mjs`), real-browser
render with jsdom (`render.test.mjs`), packaging (`packaging.test.mjs`).

Coverage relevant to the two-provider change:

- Codex and Claude grant parsing, including Claude's opaque token (no invented
  account or plan) and masking on the host.
- Per-provider credential keys, route probes and flow availability.
- Two concurrent sign-ins: separate questions, answers and cancellation; a
  failure on one provider leaves the other running.
- Remote methods carry `provider` (and `value` for `answer`), and an unknown
  provider is refused by every method.
- Both cards render independently; Codex shows account/plan/expiry, Claude only
  expiry; a missing seam/flow/route and a failed status call each stay inside
  their own card.
- Packed tarball installs in hoisted/isolated layouts without DSH packages or
  install scripts.

### 3. `scripts/stage-verify.mjs --browser` — 45/45 passed

The script packs the distribution, installs it into a throwaway profile whose
composition mirrors the real `desktop` profile's patch layer (with both
`providers.openai-codex` and `providers.anthropic` ensured), boots the extracted
Desktop CLI against an isolated `DSH_HOME`, and checks:

- the profile boots with the bundle; no entry fails to activate;
- the client bundle is in the page's module graph;
- `subscriptionAuth/status` for **both** `codex` and `claude` answers
  `ready`, `routeConfigured`, `flowAvailable` and a flow label;
- `subscriptionAuth/answer` accepts both `provider` and `value`;
- the Models directory lists and addresses both `openai-codex` and `anthropic`;
- real flow probes (no outbound auth traffic; cancelled on every path):
  - first question is a select; options include `browser`/`device_code` for
    Codex and `browser`/`copy_code` for Claude;
  - the browser branch relays the provider's authorize URL with no code;
  - the follow-up question is relayed as a text prompt;
  - pi-ai's loopback callback server answers HTTP 400 "State mismatch" on
    `127.0.0.1:1455` (Codex) and `127.0.0.1:53692` (Claude);
  - cancelling settles as cancelled and releases the callback port.
- real browser (Playwright): console breadcrumbs, Remote namespace mounted,
  section registered, **Subscriptions / 订阅登录** in the settings nav, both
  cards render signed-out with sign-in controls. No screenshot is committed;
  the README uses the SVG architecture diagram `assets/auth-flow.zh.svg` /
  `assets/auth-flow.en.svg` instead.

Environment note: extracting `app.asar` does not preserve the execute bit on the
`cua-macos` native helper; the boot audit then reports `dsh-cua-macos` did not
activate. `chmod +x` on that helper before staging removes that unrelated
failure. The verification run above was after doing so.

## Not verified in this build

- **A real Claude authorization completed on this machine.** The real
  `anthropic` flow was started, driven through its prompt and callback shapes,
  and cancelled without exchanging tokens. Completing the browser login and
  seeing the stored grant appear needs a human with a Claude subscription.
- **Re-reading a real Codex credential after the update.** The earlier 0.1.x
  record included a completed real ChatGPT authorization; this session did not
  repeat that sign-in or inspect the credential.
- **A real request to a Codex or Claude model.** Routing and auth are wired
  through pi-ai, but no model response has been exercised from this plugin.
- Signed-in and in-flight UI states are covered by the jsdom render tests, not
  by an interactive screenshot; no image assets other than the SVG diagrams are
  committed.

## Scope / safety

- No real profile under `~/.dsh/profiles` was changed.
- Staging used a temporary `DSH_HOME`; attempts were cancelled; no credential
  was written during the staged probes.
- The plugin does not implement OAuth, store tokens, refresh tokens, or issue
  model requests. Codex usage queries are described in SECURITY.md.
