# Security

## What this plugin can reach

It runs inside the Harness host process, so it can reach whatever the host can.
The question worth answering is what it *does* reach, and that is deliberately
small: three Cordis services and one fixed Codex usage endpoint.

| Service | Used for | Not used for |
|---|---|---|
| `ctx.authorization` | starting, cancelling and observing the `openai-codex` and `anthropic` flows | registering a flow of its own |
| `ctx.credentials` | reading grants for display and Codex usage; deleting it on sign-out | writing, copying or rotating anything |
| `ctx.settings` | one read-only `describe()` to see whether each route is declared | any write |

The only direct network call is a GET to `https://chatgpt.com/backend-api/wham/usage`.
The host sends the existing Codex bearer token and optional account ID, rejects
redirects and times out after ten seconds. The browser cannot override the URL,
headers or account. Only numeric quota facts or a fixed status cross Remote.
The browser stores the color preference, not credentials or usage, in localStorage.

## Where the credentials live

Each provider has one record in the harness credential store, under its own
key — `llm-pi-ai/openai-codex` for Codex and `llm-pi-ai/anthropic` for Claude.
The payload is written by pi-ai in pi-ai's format and is not modified by this plugin:
Codex's record is read to project an account id, a plan tier and an expiry
for display and to authenticate usage requests; Claude's is read to project an expiry.

There is no second copy. In particular this plugin does **not** write an API key,
does not use the `apiKeyEnv` route, and does not touch `~/.codex/auth.json` or
any Claude Code credential file.

## What crosses to the browser

`status(provider)` returns, for one provider:

```
ready, signedIn, accountId (masked), planType, expiresAt,
routeConfigured, flowAvailable, flowLabel,
attempt: { phase, notice: { message, url, code }, prompt, error }
```

Codex's `accountId` is truncated **on the host** (`acct-012…cdef`), so the full
value has no path to the wire. `planType` is a tier name. Claude's token is
opaque and the host reports no account or plan for it. No token, no refresh
token, no signing material, and no unredacted record is ever returned.

The `notice.code` field is the device-code the human has to type — it is shown on
screen by design, not a secret. The browser never sends a credential back; the
only arguments it sends are a provider id (`codex` / `claude`) and, for a text
prompt, the value the human typed.

## Token decoding

Codex's `grantFacts()` base64-decodes the access token's middle segment to read
`https://api.openai.com/auth.chatgpt_plan_type` for the plan label. That decode
happens on the host, its result is a tier string, and **nothing in this plugin
makes a decision from it** — not refresh, not expiry, not validity. The decode is
wrapped so a token that is not a JWT yields `null` rather than an exception.

Claude's access token is opaque and is never decoded or parsed; only the
numeric `expires` field beside it is read.

## Failure modes that are deliberately contained

- **A missing seam does not fail the boot.** `authorization` and `credentials`
  arrive through nested injects rather than a `static inject`. On a profile
  bundle an entry that never activates fails the whole application start, so the
  plugin always activates and reports what it cannot do (`status().ready`).
- **A settings service that throws is not a fault the user sees.** The route
  probe folds every failure into `null`, which the card renders as silence.
- **A crash while rendering stays in one card.** Each provider card has its own
  error boundary and the page has an outer one, because an exception in a slot
  entry otherwise blanks the whole settings dialog.
- **One provider's state cannot affect another's.** Each has its own flow key,
  attempt, route memo and polling; the host methods take the provider id and
  refuse anything that is not `codex` or `claude`.
- **A host missing a UI primitive disables the page instead of rendering it.**
  The primitives are reached through the page's module table, so a rename would
  hand the card an `undefined` component; the entry checks first.

## Third-party surface

The sign-in runs against the OAuth endpoints and `client_id` embedded in the
installed pi-ai runtime for each provider. Codex's device-code flow includes
`https://auth.openai.com/api/accounts/deviceauth/*`, which is not a published
OAuth endpoint; Claude's flow uses Anthropic's OAuth endpoints. Availability and
terms are OpenAI's and Anthropic's call, and this plugin cannot mitigate a change
on their side.

It also shares one OAuth session with any installed CLI that uses the same
client — Codex CLI for `openai-codex`, Claude Code for `anthropic`. Whichever
side refreshes can invalidate the other's older refresh token. That is a
consequence of using the same client, not something this plugin can avoid.

## Reporting

This is a local, private package. If it is ever published, file issues on the
repository rather than opening a public issue for anything credential-shaped.
