var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
/**
 * The sign-in surface for the subscription providers this plugin knows.
 *
 * Everything this class does is translation. The protocol belongs to pi-ai,
 * the conversation belongs to `ctx.authorization`, the credential record
 * belongs to `ctx.credentials`, and the route belongs to `llm-pi-ai`. What is
 * missing upstream is a surface that calls `begin()` and renders what the flow
 * says, so that is the whole of what is here:
 *
 *   quota()           → read Codex usage without refreshing credentials
 *   signIn(provider)  → ctx.authorization.begin({ key, method, interaction })
 *   status(provider)  → the seam's own bookkeeping + the stored grant + the route probe
 *   answer(provider)  → the return value of the one prompt the flow is waiting on
 *   cancel(provider)  → ctx.authorization.cancel(key)
 *   signOut(provider) → ctx.credentials.deleteRecord(key)
 *
 * Each provider gets its own attempt, route probe and flow key, so a login in
 * progress for one vendor never changes the state of another. The provider
 * differences themselves live in `src/providers/`; this class is generic.
 *
 * Only quota() uses an existing Codex access token for a fixed usage endpoint.
 * Token refresh and writes remain with pi-ai. No tokens cross Remote.
 *
 * @module dsh-subscription-oauth/service
 */
import { AuthorizationDeclinedError } from '@deepseek-ai/dsh-authorization';
import { QuotaReader } from "./quota.js";
import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol';
import { maskAccountId } from "./grant.js";
import { PROVIDERS } from "./providers/index.js";
import { RouteProbe } from "./route.js";
/** The Cordis service key, which is also the Remote wire namespace. */
const SERVICE_KEY = 'subscriptionAuth';
/** One string member, with the empty string treated as absent. */
function textOf(value) {
    return typeof value === 'string' && value.length > 0 ? value : null;
}
/** The message of a caught value, whatever it turned out to be. */
function messageOf(error) {
    return error instanceof Error ? error.message : String(error);
}
/**
 * The `subscriptionAuth` Remote service.
 *
 * It mounts unconditionally and reports what it cannot do, rather than
 * declaring the seams as required dependencies. That is a boot-safety
 * decision, not a stylistic one: this package is composed into a profile's
 * `dsh.profile.bundles`, where an entry that never activates fails the whole
 * application boot rather than merely going quiet. A composition missing
 * `authorization` or `credentials` therefore has to produce a panel that says
 * so, and it does — `status().ready` is false and every action refuses.
 */
let SubscriptionAuthService = (() => {
    let _classSuper = TypertRemoteService;
    let _instanceExtraInitializers = [];
    let _quota_decorators;
    let _status_decorators;
    let _signIn_decorators;
    let _answer_decorators;
    let _cancel_decorators;
    let _signOut_decorators;
    return class SubscriptionAuthService extends _classSuper {
        static {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _quota_decorators = [Remote];
            _status_decorators = [Remote];
            _signIn_decorators = [Remote];
            _answer_decorators = [Remote];
            _cancel_decorators = [Remote];
            _signOut_decorators = [Remote];
            __esDecorate(this, null, _quota_decorators, { kind: "method", name: "quota", static: false, private: false, access: { has: obj => "quota" in obj, get: obj => obj.quota }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _status_decorators, { kind: "method", name: "status", static: false, private: false, access: { has: obj => "status" in obj, get: obj => obj.status }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _signIn_decorators, { kind: "method", name: "signIn", static: false, private: false, access: { has: obj => "signIn" in obj, get: obj => obj.signIn }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _answer_decorators, { kind: "method", name: "answer", static: false, private: false, access: { has: obj => "answer" in obj, get: obj => obj.answer }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _cancel_decorators, { kind: "method", name: "cancel", static: false, private: false, access: { has: obj => "cancel" in obj, get: obj => obj.cancel }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(this, null, _signOut_decorators, { kind: "method", name: "signOut", static: false, private: false, access: { has: obj => "signOut" in obj, get: obj => obj.signOut }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(this, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        }
        /**
         * The seams, filled in as the host mounts them.
         *
         * A readonly CONTAINER whose contents change, rather than a field that gets
         * reassigned, and deliberately not a `#private` field. Both are forced by how
         * Cordis hands a service to its caller: `ctx.get()` returns a traceable
         * PROXY, and a Remote call reaches the method through it. A `#private` member
         * is unreachable through a proxy — the brand check is on the proxy, not on
         * the target, so every method would throw "Cannot read private member" — and
         * a plain field assignment lands on the proxy rather than on the service.
         * Mutating the contents of a container read through the proxy is the shape
         * that works, and it is the shape the harness's own services use.
         */
        usage = (__runInitializers(this, _instanceExtraInitializers), new QuotaReader());
        async quota() {
            return this.usage.read(this.seams.credentials);
        }
        seams = { authorization: undefined, credentials: undefined, settings: undefined };
        /**
         * One runtime per provider, in display order.
         *
         * Container semantics again: the array itself is never reassigned, while each
         * runtime's attempt changes over time.
         */
        runtimes;
        /**
         * @param ctx - the owning context, which this Service registers itself in.
         */
        constructor(ctx) {
            super(ctx, SERVICE_KEY);
            this.runtimes = PROVIDERS.map((definition) => ({
                definition,
                route: new RouteProbe(definition.providerId, () => this.seams.settings),
                attempt: null,
            }));
            // Every seam arrives through a nested inject, so nothing here gates the
            // plugin's own activation. See the class note.
            ctx.inject(['authorization'], (scoped) => {
                this.seams.authorization = scoped.authorization;
            });
            ctx.inject(['credentials'], (scoped) => {
                this.seams.credentials = scoped.credentials;
            });
            ctx.inject(['settings'], (scoped) => {
                this.seams.settings = scoped.get('settings');
            });
            // A sign-in still waiting for its human must not outlive the plugin that
            // shows it: the pending question is withdrawn and every attempt cancelled
            // upstream, rather than left to time out against the flow's own deadline.
            ctx.effect(() => () => {
                this.usage.invalidate();
                for (const runtime of this.runtimes) {
                    runtime.attempt?.prompt?.decline();
                    runtime.attempt = null;
                    this.seams.authorization?.cancel(runtime.definition.credentialKey);
                }
            }, 'subscription-auth: withdraw running sign-ins');
        }
        /**
         * How one provider's sign-in stands: the stored grant, the route and the
         * current attempt.
         *
         * Every field is safe for a browser. The account id is masked here rather
         * than in the panel, so the full one has no path to the wire at all.
         * @param provider - the presentation id, `codex` or `claude`.
         */
        async status(provider) {
            const runtime = this.runtimeOf(provider);
            const { definition } = runtime;
            const authorization = this.seams.authorization;
            const credentials = this.seams.credentials;
            const ready = authorization !== undefined && credentials !== undefined;
            let signedIn = false;
            let accountId = null;
            let planType = null;
            let expiresAt = null;
            if (credentials !== undefined) {
                try {
                    const facts = definition.grantFacts(await credentials.readRecord(definition.credentialKey));
                    signedIn = facts.signedIn;
                    accountId = maskAccountId(facts.accountId);
                    planType = facts.planType;
                    expiresAt = facts.expiresAt;
                }
                catch {
                    // An unreadable store is "not signed in" for display purposes; the
                    // request path does its own read and reports its own error.
                }
            }
            const entry = authorization?.describe(definition.credentialKey);
            return {
                ready,
                signedIn,
                accountId,
                planType,
                expiresAt,
                routeConfigured: runtime.route.read(),
                flowAvailable: entry !== undefined,
                flowLabel: entry === undefined ? null : entry.label,
                attempt: this.attemptView(runtime),
            };
        }
        /**
         * Begin the sign-in, or report the one already running for this provider.
         *
         * Returns as soon as the attempt is under way: the flow itself takes minutes
         * (a human has to finish it in a browser), so {@link status} is how a caller
         * follows it.
         * @param provider - the presentation id, `codex` or `claude`.
         */
        async signIn(provider) {
            const runtime = this.runtimeOf(provider);
            const authorization = this.seams.authorization;
            if (authorization === undefined)
                throw new Error('Harness 的授权服务未就绪，无法发起登录');
            // One attempt per key is the seam's own rule, and a second `begin()` would
            // be refused with ALREADY_IN_FLIGHT. Reporting the live attempt is the
            // answer the caller actually wants, so the refusal never has to surface.
            if (runtime.attempt?.phase === 'running')
                return this.attemptView(runtime);
            const { definition } = runtime;
            const attempt = { phase: 'running', notice: null, prompt: null, error: null };
            runtime.attempt = attempt;
            const interaction = {
                notify: (notice) => {
                    // The seam's vocabulary: a device-code notice carries where to go and
                    // what to type there together, so the two can never drift apart.
                    attempt.notice = {
                        message: textOf(notice.message) ?? '',
                        url: textOf(notice.url),
                        code: textOf(notice.code),
                    };
                },
                prompt: (prompt) => new Promise((resolve, reject) => {
                    let settled = false;
                    const withdraw = () => {
                        if (attempt.prompt === pending)
                            attempt.prompt = null;
                    };
                    const pending = {
                        view: promptView(prompt),
                        answer: (value) => {
                            if (settled)
                                return;
                            settled = true;
                            withdraw();
                            resolve(value);
                        },
                        decline: () => {
                            if (settled)
                                return;
                            settled = true;
                            withdraw();
                            reject(new AuthorizationDeclinedError('the user cancelled the sign-in'));
                        },
                    };
                    // A second question while one is open would strand the first, which is
                    // the seam's contract to prevent and this line's to survive.
                    attempt.prompt?.decline();
                    attempt.prompt = pending;
                }),
            };
            void authorization.begin({
                key: definition.credentialKey,
                method: definition.loginMethod,
                interaction,
            }).then((outcome) => {
                attempt.prompt?.decline();
                if (provider === 'codex' && outcome.status === 'authorized')
                    this.usage.invalidate();
                attempt.phase = outcome.status === 'authorized' ? 'authorized' : 'cancelled';
                // A route the user has just added or removed is exactly the kind of
                // change that follows a sign-in, so the memo is dropped with it.
                runtime.route.invalidate();
            }, (error) => {
                attempt.prompt?.decline();
                attempt.phase = 'failed';
                attempt.error = messageOf(error);
            });
            return this.attemptView(runtime);
        }
        /**
         * Answer the question this provider's flow is blocked on.
         * @param provider - the presentation id, `codex` or `claude`.
         * @param value - typed text, or the chosen option's id.
         * @returns the attempt as it stands after the answer.
         */
        async answer(provider, value) {
            const runtime = this.runtimeOf(provider);
            const prompt = runtime.attempt?.prompt;
            if (prompt === null || prompt === undefined)
                throw new Error('当前没有等待回答的问题');
            prompt.answer(typeof value === 'string' ? value : '');
            return this.attemptView(runtime);
        }
        /**
         * Withdraw one provider's attempt.
         *
         * The human saying no is an outcome, not a fault, so this reports the
         * attempt rather than throwing.
         * @param provider - the presentation id, `codex` or `claude`.
         */
        async cancel(provider) {
            const runtime = this.runtimeOf(provider);
            const attempt = runtime.attempt;
            attempt?.prompt?.decline();
            this.seams.authorization?.cancel(runtime.definition.credentialKey);
            if (attempt !== null && attempt.phase === 'running')
                attempt.phase = 'cancelled';
            return this.attemptView(runtime);
        }
        /**
         * Forget one provider's credential.
         *
         * The record is the whole of the local session — there is no second copy
         * anywhere, here or in the browser — so deleting it is the entire sign-out.
         * @param provider - the presentation id, `codex` or `claude`.
         */
        async signOut(provider) {
            const runtime = this.runtimeOf(provider);
            const credentials = this.seams.credentials;
            if (credentials === undefined)
                throw new Error('Harness 的凭证服务未就绪，无法退出登录');
            runtime.attempt?.prompt?.decline();
            runtime.attempt = null;
            this.seams.authorization?.cancel(runtime.definition.credentialKey);
            await credentials.deleteRecord(runtime.definition.credentialKey);
            if (provider === 'codex')
                this.usage.invalidate();
            runtime.route.invalidate();
            return this.status(provider);
        }
        /** Resolve one provider's runtime, refusing unknown ids with a wire-safe message. */
        runtimeOf(provider) {
            const runtime = this.runtimes.find((candidate) => candidate.definition.id === provider);
            if (runtime === undefined) {
                throw new Error(`不支持的登录方式：${provider}（支持 ${this.runtimes.map((candidate) => candidate.definition.id).join('、')}）`);
            }
            return runtime;
        }
        /** The wire view of one runtime's attempt, defaulting to idle. */
        attemptView(runtime) {
            const attempt = runtime.attempt;
            if (attempt === null) {
                return { phase: 'idle', notice: null, prompt: null, error: null };
            }
            return {
                phase: attempt.phase,
                notice: attempt.notice,
                prompt: attempt.prompt === null ? null : attempt.prompt.view,
                error: attempt.error,
            };
        }
    };
})();
export { SubscriptionAuthService };
/**
 * Narrow one seam prompt into the view a panel renders.
 *
 * An unrecognised `kind` becomes `text`: the seam's vocabulary is closed, so
 * the only way to reach the fallback is a version skew, and offering a text
 * field is a better answer to an unexpected question than rendering nothing.
 */
function promptView(prompt) {
    const kind = prompt.kind === 'select' || prompt.kind === 'secret' ? prompt.kind : 'text';
    const rawOptions = Array.isArray(prompt.options) ? prompt.options : null;
    return {
        kind,
        message: textOf(prompt.message) ?? '',
        placeholder: textOf(prompt.placeholder),
        options: rawOptions === null
            ? null
            : rawOptions.map((option) => ({
                id: textOf(option.id) ?? '',
                label: textOf(option.label) ?? '',
                description: textOf(option.description),
            })),
    };
}
