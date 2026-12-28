window.__ModuleLoader__.load({
	id: "dsh-subscription-oauth",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		//#region \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		//#endregion
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		_deepseek_ai_dsh_client_ui_primitives = __toESM(_deepseek_ai_dsh_client_ui_primitives, 1);
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/client/api.ts
		/** The Remote namespace, which is the host Service key. */
		const NAMESPACE = "subscriptionAuth";
		/** The package name this contribution is attributed to in diagnostics. */
		const PACKAGE = "dsh-subscription-oauth";
		/** The schema of an argument this plugin sends: a string. */
		const TEXT_SCHEMA = Object.freeze({ "~standard": Object.freeze({
			version: 1,
			vendor: "dsh-subscription-oauth",
			validate: (value) => typeof value === "string" ? { value } : { issues: [{ message: "expected a string" }] }
		}) });
		/** The parameter codec for one endpoint's field, named the generated way. */
		function strictTextCodec(method, field) {
			return {
				mode: "strict",
				typeSymbol: `${PACKAGE}#${NAMESPACE}/${method}:${field}`,
				create: () => TEXT_SCHEMA
			};
		}
		/** The result codec every method here uses. See {@link SrcJsonCodec}. */
		const SRC_JSON_RESULT = Object.freeze({ mode: "src-json" });
		/**
		* Declare one unary method.
		* @param method - the host method name, and the endpoint's last segment.
		* @param parameters - its parameters, in signature order.
		* @returns the descriptor.
		*/
		function unary(method, parameters = []) {
			return {
				id: `${PACKAGE}#${NAMESPACE}/${method}`,
				service: NAMESPACE,
				namespace: NAMESPACE,
				method,
				invocation: { kind: "direct" },
				parameters: parameters.map((name) => ({
					name,
					wire: name,
					source: "json",
					codec: strictTextCodec(method, name)
				})),
				result: SRC_JSON_RESULT
			};
		}
		/** The five methods the host Service exports, in declaration order. */
		const CONTRIBUTION = Object.freeze({
			package: PACKAGE,
			descriptors: [
				unary("status", ["provider"]),
				unary("signIn", ["provider"]),
				unary("answer", ["provider", "value"]),
				unary("cancel", ["provider"]),
				unary("signOut", ["provider"])
			]
		});
		/**
		* Unwrap a Remote answer, or throw the host's own message.
		* @param response - what a method of {@link SubscriptionAuthApi} returned.
		* @returns the host's value.
		* @throws {Error} carrying the host's message when the call failed.
		*/
		function unwrap(response) {
			if (response.ok) return response.value;
			const message = response.error?.message;
			throw new Error(typeof message === "string" && message.length > 0 ? message : "与 Harness 主进程通信失败");
		}
		//#endregion
		//#region \0subscription-css:src/client/SubscriptionAuth.module.css.mjs
		const css = "._4vOOKW_page{flex-direction:column;gap:16px;max-width:760px;padding-bottom:24px;display:flex}._4vOOKW_pageHead{flex-direction:column;gap:4px;display:flex}._4vOOKW_pageTitle{color:var(--dsw-alias-label-primary);margin:0;font-size:16px;font-weight:600;line-height:24px}._4vOOKW_pageIntro{color:var(--dsw-alias-label-tertiary);margin:0;font-size:13px;line-height:20px}._4vOOKW_pageHint{color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:20px}._4vOOKW_pageError{color:var(--dsw-alias-state-error-primary);font-size:13px;line-height:20px}._4vOOKW_cards{flex-direction:column;gap:12px;display:flex}._4vOOKW_root{background:var(--dsw-alias-bg-layer-1,transparent);border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg,12px);flex-direction:column;gap:12px;padding:16px;display:flex}._4vOOKW_head{align-items:flex-start;gap:12px;min-height:24px;display:flex}._4vOOKW_titles{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}._4vOOKW_title{color:var(--dsw-alias-label-primary);margin:0;font-size:14px;font-weight:600;line-height:22px}._4vOOKW_subtitle{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}._4vOOKW_body{flex-direction:column;gap:8px;display:flex}._4vOOKW_facts{grid-template-columns:56px minmax(0,1fr);align-items:baseline;gap:6px 12px;font-size:13px;line-height:22px;display:grid}._4vOOKW_label{color:var(--dsw-alias-label-tertiary)}._4vOOKW_value{color:var(--dsw-alias-label-primary);overflow-wrap:anywhere;min-width:0}._4vOOKW_hint{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}._4vOOKW_error{color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px}._4vOOKW_notice{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}._4vOOKW_done{color:var(--dsw-alias-state-success-primary,var(--dsw-alias-label-secondary));font-size:12px;line-height:18px}._4vOOKW_warning{background:var(--dsw-alias-state-warn-tertiary,transparent);border:1px solid var(--dsw-alias-state-warn-primary,var(--dsw-alias-border-l2));border-radius:var(--dsw-radius-md,8px);color:var(--dsw-alias-label-primary);flex-direction:column;gap:2px;padding:8px 10px;font-size:12px;line-height:18px;display:flex}._4vOOKW_warning strong{color:var(--dsw-alias-state-warn-label,var(--dsw-alias-label-primary));font-weight:600}._4vOOKW_actions{flex-wrap:wrap;align-items:center;gap:8px;display:flex}._4vOOKW_device{flex-direction:column;gap:6px;display:flex}._4vOOKW_code{background:var(--dsw-alias-bg-module-platform,var(--dsw-alias-bg-layer-2));border:1px dashed var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);color:var(--dsw-alias-label-primary);letter-spacing:3px;align-self:flex-start;padding:6px 12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:20px;font-weight:600}._4vOOKW_link{color:var(--dsw-alias-brand-primary);overflow-wrap:anywhere;font-size:12px;text-decoration:none}._4vOOKW_link:hover{text-decoration:underline}._4vOOKW_choices{flex-direction:column;gap:6px;display:flex}._4vOOKW_choice{text-align:left;flex-direction:column;align-items:flex-start;gap:1px;display:flex}._4vOOKW_choiceHint{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}._4vOOKW_answerRow{flex-wrap:wrap;align-items:center;gap:8px;display:flex}._4vOOKW_answerRow>:first-child{flex:1;min-width:180px}._4vOOKW_spin{flex:none;animation:1s linear infinite _4vOOKW_spin}@keyframes _4vOOKW_spin{to{transform:rotate(360deg)}}";
		const tagId = "dsh-subscription-oauth/SubscriptionAuth.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-subscription-oauth";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var SubscriptionAuth_module_css_default = {
			"facts": "_4vOOKW_facts",
			"pageIntro": "_4vOOKW_pageIntro",
			"pageHint": "_4vOOKW_pageHint",
			"subtitle": "_4vOOKW_subtitle",
			"device": "_4vOOKW_device",
			"title": "_4vOOKW_title",
			"pageTitle": "_4vOOKW_pageTitle",
			"head": "_4vOOKW_head",
			"done": "_4vOOKW_done",
			"actions": "_4vOOKW_actions",
			"choice": "_4vOOKW_choice",
			"pageHead": "_4vOOKW_pageHead",
			"choiceHint": "_4vOOKW_choiceHint",
			"cards": "_4vOOKW_cards",
			"value": "_4vOOKW_value",
			"page": "_4vOOKW_page",
			"choices": "_4vOOKW_choices",
			"root": "_4vOOKW_root",
			"error": "_4vOOKW_error",
			"link": "_4vOOKW_link",
			"answerRow": "_4vOOKW_answerRow",
			"titles": "_4vOOKW_titles",
			"body": "_4vOOKW_body",
			"hint": "_4vOOKW_hint",
			"code": "_4vOOKW_code",
			"pageError": "_4vOOKW_pageError",
			"notice": "_4vOOKW_notice",
			"spin": "_4vOOKW_spin",
			"label": "_4vOOKW_label",
			"warning": "_4vOOKW_warning"
		};
		//#endregion
		//#region src/client/ErrorBoundary.tsx
		/**
		* Keep one throwing card from taking the settings dialog with it.
		*
		* A slot entry's component is rendered by the host's own tree, so an exception
		* during render propagates into the dialog that owns the slot and the user
		* loses the whole page — not just this card. The boundary is deliberately the
		* smallest thing that can work: it renders the failure in place, in the
		* card's own words, and offers nothing it cannot deliver.
		*
		* @module dsh-subscription-oauth/client/ErrorBoundary
		*/
		/**
		* Render `children`, or the failure that replaced them.
		*
		* React only routes render-time throws to the nearest boundary in the same
		* tree; this is that boundary for one card, and it is per-provider so a broken
		* Codex card cannot affect the Claude card beside it.
		*/
		var CardErrorBoundary = class extends react.Component {
			state = { message: null };
			/**
			* @param error - what the subtree threw.
			* @returns the state that replaces the subtree.
			*/
			static getDerivedStateFromError(error) {
				return { message: error instanceof Error ? error.message : String(error) };
			}
			/**
			* Report the failure where a developer can see it.
			* @param error - what the subtree threw.
			* @param info - React's component stack.
			*/
			componentDidCatch(error, info) {
				console.warn("[dsh-subscription-oauth] a subscription sign-in card failed to render", error, info.componentStack);
			}
			/**
			* @returns the card, or its failure notice.
			*/
			render() {
				const { labels, children } = this.props;
				const { message } = this.state;
				if (message === null) return children;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: SubscriptionAuth_module_css_default.root,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: SubscriptionAuth_module_css_default.error,
						children: `${labels.title}：${message}`
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: SubscriptionAuth_module_css_default.actions,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: SubscriptionAuth_module_css_default.hint,
							onClick: () => this.setState({ message: null }),
							children: labels.retry
						})
					})]
				});
			}
		};
		//#endregion
		//#region src/client/providers.ts
		/** The cards this page renders, Codex first. */
		const PROVIDER_UI = Object.freeze([{
			id: "codex",
			title: "codexTitle",
			subtitle: "codexSubtitle",
			signIn: "codexSignIn",
			signInHint: "codexSignInHint",
			signOutConfirm: "codexSignOutConfirm",
			done: "codexDone",
			flowMissing: "codexFlowMissing",
			routeMissingTitle: "codexRouteMissingTitle",
			routeMissing: "codexRouteMissing"
		}, {
			id: "claude",
			title: "claudeTitle",
			subtitle: "claudeSubtitle",
			signIn: "claudeSignIn",
			signInHint: "claudeSignInHint",
			signOutConfirm: "claudeSignOutConfirm",
			done: "claudeDone",
			flowMissing: "claudeFlowMissing",
			routeMissingTitle: "claudeRouteMissingTitle",
			routeMissing: "claudeRouteMissing"
		}]);
		//#endregion
		//#region src/client/SubscriptionAuth.tsx
		/**
		* The subscription sign-in page, rendered in its own `settings.section`.
		*
		* One page, one card per provider. The page only waits for the host's Remote
		* namespace; each card owns its status, its running attempt, its timers and
		* its own error boundary, so a login in progress — or a render failure — for
		* one vendor never touches the other.
		*
		* Everything a card shows comes from `status(provider)`, and it renders the
		* states a user can be in: not signed in, signing in (including whatever
		* question the flow is currently asking), signed in, and unable to sign in at
		* all. It never holds a credential and never sees a token.
		*
		* The polling is deliberately bounded: a card polls only while its own attempt
		* is in flight, a little over a second, and stops the moment the flow settles.
		* The alternative — a stream or event channel — needs a hand-written
		* descriptor for a non-unary method, and a wrong descriptor there fails at
		* mount rather than at runtime, which is a worse trade for a flow whose whole
		* interactive window is a couple of minutes.
		*
		* @module dsh-subscription-oauth/client/SubscriptionAuth
		*/
		/** How often a running attempt is re-read. Short enough to feel live. */
		const POLL_MS = 1200;
		/**
		* How often to look for the namespace, and how many times before giving up.
		*
		* The namespace is created in this same page, moments after `$mount` resolves,
		* so a couple of seconds is already generous. The budget is deliberately short:
		* a page stuck on "connecting" is the same silence the give-up state exists to
		* remove, and two seconds of it is a diagnostic rather than a hang.
		*/
		const CONNECT_MS = 250;
		const CONNECT_ATTEMPTS = 8;
		/** The phase an attempt is in, defaulted so the first render has one. */
		function phaseOf(status) {
			return status?.attempt.phase ?? "idle";
		}
		/**
		* Render the subscription sign-in page.
		* @param props - the mounted Remote namespace getter and the bound dictionary.
		* @returns the page.
		*/
		function SubscriptionAuth({ getApi, t }) {
			const [remote, setRemote] = (0, react.useState)(() => getApi() === void 0 ? "connecting" : "ready");
			const mounted = (0, react.useRef)(true);
			(0, react.useEffect)(() => {
				mounted.current = true;
				console.info("[dsh-subscription-oauth] subscription sign-in page mounted in its settings section");
				return () => {
					mounted.current = false;
				};
			}, []);
			(0, react.useEffect)(() => {
				if (remote !== "connecting") return void 0;
				let cancelled = false;
				let attempts = 0;
				let timer = null;
				const tick = () => {
					if (cancelled) return;
					if (getApi() !== void 0) {
						setRemote("ready");
						return;
					}
					attempts += 1;
					if (attempts >= CONNECT_ATTEMPTS) {
						setRemote("missing");
						console.warn("[dsh-subscription-oauth] the subscriptionAuth Remote namespace never appeared");
						return;
					}
					timer = setTimeout(tick, CONNECT_MS);
				};
				tick();
				return () => {
					cancelled = true;
					if (timer !== null) clearTimeout(timer);
				};
			}, [remote, getApi]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: SubscriptionAuth_module_css_default.page,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
					className: SubscriptionAuth_module_css_default.pageHead,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
						className: SubscriptionAuth_module_css_default.pageTitle,
						children: t("heading")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: SubscriptionAuth_module_css_default.pageIntro,
						children: t("intro")
					})]
				}), remote === "ready" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: SubscriptionAuth_module_css_default.cards,
					children: PROVIDER_UI.map((provider) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CardErrorBoundary, {
						labels: {
							title: t("failed"),
							retry: t("retry")
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProviderCard, {
							provider,
							getApi,
							t
						})
					}, provider.id))
				}) : remote === "missing" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: SubscriptionAuth_module_css_default.pageError,
					children: t("namespaceMissing")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: SubscriptionAuth_module_css_default.pageHint,
					children: t("connecting")
				})]
			});
		}
		/** One provider's card. Its state and timers are entirely its own. */
		function ProviderCard({ provider, getApi, t }) {
			const [status, setStatus] = (0, react.useState)(null);
			const [flash, setFlash] = (0, react.useState)(null);
			const [answer, setAnswer] = (0, react.useState)("");
			const [copied, setCopied] = (0, react.useState)("");
			const [busy, setBusy] = (0, react.useState)(false);
			const mounted = (0, react.useRef)(true);
			const opened = (0, react.useRef)("");
			(0, react.useEffect)(() => {
				mounted.current = true;
				return () => {
					mounted.current = false;
				};
			}, []);
			/**
			* Re-read this provider's status. Never throws at the caller.
			* @returns the status, or null when the host is not reachable.
			*/
			const reload = (0, react.useCallback)(async () => {
				const api = getApi();
				if (api === void 0) return null;
				try {
					const next = unwrap(await api.status(provider.id));
					if (mounted.current) setStatus(next);
					return next;
				} catch (error) {
					if (mounted.current) setFlash({
						tone: "error",
						text: messageOf(error)
					});
					return null;
				}
			}, [getApi, provider.id]);
			(0, react.useEffect)(() => {
				reload();
			}, [reload]);
			const phase = phaseOf(status);
			(0, react.useEffect)(() => {
				if (phase !== "running") return void 0;
				let cancelled = false;
				let timer = null;
				const tick = async () => {
					const next = await reload();
					if (cancelled) return;
					if (next === null) return;
					if (next.attempt.phase === "running") {
						timer = setTimeout(() => {
							tick();
						}, POLL_MS);
						return;
					}
					setBusy(false);
					if (next.attempt.phase === "authorized") setFlash({
						tone: "done",
						text: t(provider.done)
					});
					else if (next.attempt.phase === "cancelled") setFlash({
						tone: "notice",
						text: t("cancelled")
					});
				};
				timer = setTimeout(() => {
					tick();
				}, POLL_MS);
				return () => {
					cancelled = true;
					if (timer !== null) clearTimeout(timer);
				};
			}, [
				phase,
				reload,
				t,
				provider.done
			]);
			/** Run one host action, surfacing whatever it says. */
			const run = (0, react.useCallback)(async (action) => {
				const api = getApi();
				if (api === void 0) {
					setFlash({
						tone: "error",
						text: t("namespaceMissing")
					});
					return;
				}
				setBusy(true);
				setFlash(null);
				try {
					await action(api);
				} catch (error) {
					if (mounted.current) setFlash({
						tone: "error",
						text: messageOf(error)
					});
				} finally {
					if (mounted.current) setBusy(false);
				}
			}, [getApi, t]);
			const start = () => {
				opened.current = "";
				run(async (api) => {
					const attempt = unwrap(await api.signIn(provider.id));
					setAnswer("");
					await reload();
					if (attempt.phase === "failed") setFlash({
						tone: "error",
						text: attempt.error ?? t("failed")
					});
				});
			};
			const send = (value) => {
				run(async (api) => {
					unwrap(await api.answer(provider.id, value));
					setAnswer("");
					await reload();
				});
			};
			const cancel = () => {
				run(async (api) => {
					unwrap(await api.cancel(provider.id));
					setFlash({
						tone: "notice",
						text: t("cancelled")
					});
					await reload();
				});
			};
			const signOut = () => {
				if (!window.confirm(t(provider.signOutConfirm))) return;
				run(async (api) => {
					setStatus(unwrap(await api.signOut(provider.id)));
					setFlash(null);
				});
			};
			/** Copy one string, marking which control did it for the acknowledgement. */
			const copy = (0, react.useCallback)((what, value) => {
				navigator.clipboard?.writeText(value).then(() => {
					if (!mounted.current) return;
					setCopied(what);
					setTimeout(() => {
						if (mounted.current) setCopied("");
					}, 1500);
				}).catch((error) => {
					if (mounted.current) setFlash({
						tone: "error",
						text: messageOf(error)
					});
				});
			}, []);
			const noticeUrl = status?.attempt.notice?.url ?? null;
			const noticeCode = status?.attempt.notice?.code ?? null;
			(0, react.useEffect)(() => {
				if (noticeUrl === null || noticeCode !== null) return;
				if (opened.current === noticeUrl) return;
				opened.current = noticeUrl;
				try {
					window.open(noticeUrl, "_blank", "noopener,noreferrer");
				} catch {}
			}, [noticeUrl, noticeCode]);
			const signedIn = status?.signedIn === true;
			const running = phase === "running";
			const ready = status?.ready !== false;
			const canSignIn = ready && status?.flowAvailable === true;
			const attempt = status?.attempt ?? null;
			const tagTone = signedIn ? "success" : running ? "info" : phase === "failed" ? "danger" : "neutral";
			const tagLabel = signedIn ? t("signedIn") : running ? t("statusRunning") : phase === "failed" ? t("statusFailed") : t("signedOut");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: SubscriptionAuth_module_css_default.root,
				"data-provider": provider.id,
				"aria-label": t(provider.title),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: SubscriptionAuth_module_css_default.head,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: SubscriptionAuth_module_css_default.titles,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								className: SubscriptionAuth_module_css_default.title,
								children: t(provider.title)
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: SubscriptionAuth_module_css_default.subtitle,
								children: t(provider.subtitle)
							})]
						}), status === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Tag, {
							tone: tagTone,
							children: tagLabel
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: SubscriptionAuth_module_css_default.body,
						children: [
							status === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: SubscriptionAuth_module_css_default.hint,
								children: t("checking")
							}) : !ready ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: SubscriptionAuth_module_css_default.error,
								children: t("seamsMissing")
							}) : signedIn ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SubscriptionAuth_module_css_default.facts,
								children: [
									status.accountId === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: SubscriptionAuth_module_css_default.label,
										children: t("account")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: SubscriptionAuth_module_css_default.value,
										children: status.accountId
									})] }),
									status.planType === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: SubscriptionAuth_module_css_default.label,
										children: t("plan")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: SubscriptionAuth_module_css_default.value,
										children: planLabel(status.planType, t)
									})] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: SubscriptionAuth_module_css_default.label,
										children: t("expires")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: SubscriptionAuth_module_css_default.value,
										children: timeLabel(status.expiresAt, t)
									})
								]
							}) : running && attempt !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AttemptBody, {
								attempt,
								t,
								onCopy: copy,
								copied,
								answer,
								onAnswerChange: setAnswer,
								onSend: send,
								busy
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: SubscriptionAuth_module_css_default.hint,
								children: status.flowAvailable ? t(provider.signInHint) : t(provider.flowMissing)
							}),
							status !== null && status.routeConfigured === false ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SubscriptionAuth_module_css_default.warning,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: t(provider.routeMissingTitle) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(provider.routeMissing) })]
							}) : null,
							phase === "failed" && attempt?.error != null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: SubscriptionAuth_module_css_default.error,
								children: `${t("failed")}：${attempt.error}`
							}) : null,
							flash === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: flash.tone === "error" ? SubscriptionAuth_module_css_default.error : flash.tone === "done" ? SubscriptionAuth_module_css_default.done : SubscriptionAuth_module_css_default.notice,
								children: flash.text
							})
						]
					}),
					status === null || !ready ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: SubscriptionAuth_module_css_default.actions,
						children: [signedIn ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							disabled: busy,
							onClick: signOut,
							children: t("signOut")
						}) : running ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							disabled: busy,
							onClick: cancel,
							children: t("cancel")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "primary",
							size: "sm",
							disabled: busy || !canSignIn,
							icon: busy ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconLoadingOutlineRegular, {
								size: 16,
								className: SubscriptionAuth_module_css_default.spin
							}) : void 0,
							onClick: start,
							children: busy ? t("working") : t(provider.signIn)
						}), !running && !signedIn ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "ghost",
							size: "sm",
							disabled: busy,
							onClick: () => {
								reload();
							},
							children: t("retry")
						}) : null]
					})
				]
			});
		}
		/** The body of a running attempt: what the flow last said, and what it asks. */
		function AttemptBody(props) {
			const { attempt, t, answer, busy, copied, onCopy, onAnswerChange, onSend } = props;
			const notice = attempt.notice;
			const prompt = attempt.prompt;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [notice?.code != null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: SubscriptionAuth_module_css_default.device,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: SubscriptionAuth_module_css_default.hint,
						children: notice.message.length > 0 ? notice.message : t("stepInBrowser")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
						className: SubscriptionAuth_module_css_default.code,
						children: notice.code
					}),
					notice.url === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
						className: SubscriptionAuth_module_css_default.link,
						href: notice.url,
						target: "_blank",
						rel: "noreferrer",
						children: notice.url
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: SubscriptionAuth_module_css_default.actions,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
							variant: "outline",
							size: "sm",
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconCopyOutlineRegular, { size: 16 }),
							onClick: () => onCopy("code", notice.code ?? ""),
							children: copied === "code" ? t("copied") : t("copyCode")
						})
					})
				]
			}) : notice?.url != null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: SubscriptionAuth_module_css_default.device,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: SubscriptionAuth_module_css_default.hint,
					children: t("browserOpening")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: SubscriptionAuth_module_css_default.actions,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
						className: SubscriptionAuth_module_css_default.link,
						href: notice.url,
						target: "_blank",
						rel: "noreferrer",
						children: t("openPage")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						variant: "outline",
						size: "sm",
						icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconLinkOutlineRegular, { size: 16 }),
						onClick: () => onCopy("link", notice.url ?? ""),
						children: copied === "link" ? t("copied") : t("copyLink")
					})]
				})]
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: SubscriptionAuth_module_css_default.hint,
				children: notice?.message != null && notice.message.length > 0 ? notice.message : t("signingIn")
			}), prompt === null ? null : prompt.kind === "select" && prompt.options !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: SubscriptionAuth_module_css_default.choices,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: SubscriptionAuth_module_css_default.hint,
					children: prompt.message
				}), prompt.options.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					size: "sm",
					disabled: busy,
					className: SubscriptionAuth_module_css_default.choice,
					onClick: () => onSend(option.id),
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: option.label }), option.description === null ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: SubscriptionAuth_module_css_default.choiceHint,
						children: option.description
					})]
				}, option.id))]
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: SubscriptionAuth_module_css_default.choices,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: SubscriptionAuth_module_css_default.hint,
					children: prompt.message
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					className: SubscriptionAuth_module_css_default.answerRow,
					onSubmit: (event) => {
						event.preventDefault();
						onSend(answer);
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Input, {
						type: prompt.kind === "secret" ? "password" : "text",
						value: answer,
						placeholder: prompt.placeholder ?? "",
						"aria-label": prompt.message,
						onChange: (event) => onAnswerChange(event.target.value)
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
						type: "submit",
						variant: "outline",
						size: "sm",
						disabled: busy,
						children: t("submit")
					})]
				})]
			})] });
		}
		/**
		* The two tiers the subscription copy names, so they read as products.
		*
		* Everything else is deliberately not translated: those values are the
		* vendor's own tier identifiers, and putting a localised product name on one
		* would be inventing a plan that may not exist.
		*/
		const PLAN_MESSAGE = {
			plus: "planPlus",
			pro: "planPro"
		};
		/**
		* The plan tier, as something a person can read.
		*
		* The claim is an internal identifier — `self_serve_business_prolite` is a real
		* one — and printing it verbatim makes a working card look broken. Known tiers
		* get their product name; the rest are formatted from the identifier itself
		* (separators to spaces, words capitalised), which is presentation, not a claim
		* about what the plan is called.
		*/
		function planLabel(planType, t) {
			if (planType === null) return t("unknown");
			const message = PLAN_MESSAGE[planType];
			if (message !== void 0) return t(message);
			return planType.split(/[_-]+/).filter((word) => word.length > 0).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
		}
		/** An absolute expiry, or "unknown" when the grant carried none. */
		function timeLabel(expiresAt, t) {
			if (expiresAt === null || expiresAt <= 0) return t("unknown");
			return new Date(expiresAt).toLocaleString();
		}
		/** The message of a caught value, whatever it turned out to be. */
		function messageOf(error) {
			return error instanceof Error ? error.message : String(error);
		}
		/**
		* The host module's members this page renders.
		*
		* They arrive through the page's platform seed table rather than through a
		* package this bundle can check at build time, so a host that renamed or
		* dropped one would hand the card an `undefined` component and the throw would
		* blank the whole settings dialog. The entry checks this list first and skips
		* registration instead — the card going missing is a smaller failure than the
		* page going missing.
		*/
		const REQUIRED_PRIMITIVES = [
			"Button",
			"Input",
			"Tag",
			"IconCopyOutlineRegular",
			"IconLinkOutlineRegular",
			"IconLoadingOutlineRegular"
		];
		//#endregion
		//#region src/client/locales.ts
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
		const NS = "subscription-oauth";
		const zh = {
			nav: "订阅登录",
			heading: "订阅登录",
			intro: "用已有的 ChatGPT 或 Claude 订阅登录，不需要 API Key。",
			signedIn: "已登录",
			signedOut: "未登录",
			statusRunning: "登录中",
			statusFailed: "登录失败",
			account: "账号",
			plan: "套餐",
			expires: "有效期至",
			unknown: "未知",
			planPlus: "Plus",
			planPro: "Pro",
			codexTitle: "OpenAI Codex",
			codexSubtitle: "ChatGPT Plus / Pro 订阅",
			codexSignIn: "使用 ChatGPT 账号登录",
			codexSignInHint: "用已有的 ChatGPT 订阅登录，不需要 API Key。",
			codexSignOutConfirm: "退出后需要重新登录才能继续使用 Codex 模型。确定退出吗？",
			codexDone: "登录成功。Codex 模型现在可以使用了。",
			codexFlowMissing: "当前的 Harness 版本没有为 Codex 注册登录入口，无法发起登录。这通常意味着 llm-pi-ai 未挂载，或它的目录里没有 openai-codex。",
			codexRouteMissingTitle: "Codex 路由尚未在配置里声明",
			codexRouteMissing: "登录本身可以完成，但 Harness 还不会把请求发给 Codex——profile 里缺少 llm-pi-ai 的 providers[\"openai-codex\"]。在「模型」设置里添加该供应商（留空即用订阅登录，不需要 API Key），然后回到这里。",
			claudeTitle: "Claude",
			claudeSubtitle: "Claude Pro / Max 订阅",
			claudeSignIn: "使用 Claude 账号登录",
			claudeSignInHint: "用已有的 Claude 订阅登录，不需要 API Key。",
			claudeSignOutConfirm: "退出后需要重新登录才能继续使用 Claude 模型。确定退出吗？",
			claudeDone: "登录成功。Claude 模型现在可以使用了。",
			claudeFlowMissing: "当前的 Harness 版本没有为 Claude 注册登录入口，无法发起登录。这通常意味着 llm-pi-ai 未挂载，或它的目录里没有 anthropic。",
			claudeRouteMissingTitle: "Claude 路由尚未在配置里声明",
			claudeRouteMissing: "登录本身可以完成，但 Harness 还不会把请求发给 Claude——profile 里缺少 llm-pi-ai 的 providers[\"anthropic\"]。在「模型」设置里添加 Anthropic 供应商（留空即用订阅登录，不需要 API Key），然后回到这里。",
			signingIn: "等待浏览器完成登录…",
			stepInBrowser: "在浏览器里打开下面的地址，输入设备代码：",
			openPage: "打开授权页面",
			copyCode: "复制代码",
			copyLink: "复制链接",
			copied: "已复制",
			browserOpening: "授权页面会在新标签页打开。如果没有自动打开，点下面的链接，或复制后手动打开。",
			submit: "提交",
			cancel: "取消登录",
			signOut: "退出登录",
			checking: "正在读取登录状态…",
			connecting: "正在连接 Harness…",
			namespaceMissing: "连不上 Harness 的登录服务（subscriptionAuth）。插件已加载，但主进程没有把接口挂上——请把控制台里 [dsh-subscription-oauth] 开头的日志发出来。",
			working: "处理中…",
			cancelled: "已取消登录，没有产生任何凭证。",
			failed: "登录没有完成",
			seamsMissing: "Harness 的授权或凭证服务没有挂载，这台机器上无法完成登录。",
			retry: "重试"
		};
		const en = {
			nav: "Subscriptions",
			heading: "Subscription sign-in",
			intro: "Sign in with the ChatGPT or Claude subscription you already have. No API key needed.",
			signedIn: "Signed in",
			signedOut: "Not signed in",
			statusRunning: "Signing in",
			statusFailed: "Sign-in failed",
			account: "Account",
			plan: "Plan",
			expires: "Valid until",
			unknown: "Unknown",
			planPlus: "Plus",
			planPro: "Pro",
			codexTitle: "OpenAI Codex",
			codexSubtitle: "ChatGPT Plus / Pro subscription",
			codexSignIn: "Sign in with ChatGPT",
			codexSignInHint: "Uses the ChatGPT subscription you already have. No API key needed.",
			codexSignOutConfirm: "After signing out you will need to sign in again to use Codex models. Sign out?",
			codexDone: "Signed in. Codex models are ready to use.",
			codexFlowMissing: "This Harness build registered no sign-in flow for Codex, so one cannot be started. That usually means llm-pi-ai is not mounted, or its catalog ships no openai-codex.",
			codexRouteMissingTitle: "The Codex route is not declared yet",
			codexRouteMissing: "Signing in will work, but Harness still will not route requests to Codex: the profile declares no providers[\"openai-codex\"] for llm-pi-ai. Add that provider in Models settings (leave it empty — the subscription sign-in needs no API key), then come back.",
			claudeTitle: "Claude",
			claudeSubtitle: "Claude Pro / Max subscription",
			claudeSignIn: "Sign in with Claude",
			claudeSignInHint: "Uses the Claude subscription you already have. No API key needed.",
			claudeSignOutConfirm: "After signing out you will need to sign in again to use Claude models. Sign out?",
			claudeDone: "Signed in. Claude models are ready to use.",
			claudeFlowMissing: "This Harness build registered no sign-in flow for Claude, so one cannot be started. That usually means llm-pi-ai is not mounted, or its catalog ships no anthropic.",
			claudeRouteMissingTitle: "The Claude route is not declared yet",
			claudeRouteMissing: "Signing in will work, but Harness still will not route requests to Claude: the profile declares no providers[\"anthropic\"] for llm-pi-ai. Add the Anthropic provider in Models settings (leave it empty — the subscription sign-in needs no API key), then come back.",
			signingIn: "Waiting for the browser to finish…",
			stepInBrowser: "Open this address in your browser and enter the device code:",
			openPage: "Open authorization page",
			copyCode: "Copy code",
			copyLink: "Copy link",
			copied: "Copied",
			browserOpening: "The authorization page opens in a new tab. If it did not, use the link below or copy it.",
			submit: "Submit",
			cancel: "Cancel sign-in",
			signOut: "Sign out",
			checking: "Reading sign-in state…",
			connecting: "Connecting to Harness…",
			namespaceMissing: "Cannot reach the Harness sign-in service (subscriptionAuth). The plugin loaded, but the host did not publish the interface — please share the console lines starting with [dsh-subscription-oauth].",
			working: "Working…",
			cancelled: "Sign-in cancelled. Nothing was stored.",
			failed: "Sign-in did not finish",
			seamsMissing: "This Harness has no authorization or credential service mounted, so signing in is not possible here.",
			retry: "Retry"
		};
		/**
		* Bind one dictionary lookup to a locale service.
		*
		* The service's own `bind` returns a function typed against an open string
		* key; this narrows it so a typo in a key is caught at build time instead.
		* @param bind - the dictionary lookup the locale service returned.
		* @returns a lookup restricted to {@link MessageKey}.
		*/
		function bindMessages(bind) {
			return (key) => bind(key);
		}
		//#endregion
		//#region src/client/index.ts
		/**
		* dsh-subscription-oauth — browser entry.
		*
		* ## The seat
		*
		* The page is its own `settings.section`, so it appears in the settings sidebar
		* as **Subscriptions**. Inside it, one card per supported provider (Codex and
		* Claude) shares the same generic sign-in components while keeping independent
		* state and error boundaries.
		*
		* It was first written into `settings.models.provider-card`, the keyed slot the
		* Models page renders inside each provider row. That seat is contextually right
		* and was rejected on contact with a user: those rows are the API-key editor,
		* and a subscription sign-in sitting inside one reads as part of that editor —
		* as if the ChatGPT login were an alternative way to fill in the same field. It
		* is not; it is a different thing that happens to configure the same route.
		*
		* The section seat also drops a whole class of silent failure. The provider-card
		* seat is keyed by the row's `settingsNs` (`llm-pi-ai`, derived from the loader
		* entry id), so a profile that renames that row loses the card with no error
		* anywhere; and the row itself only exists once the route is declared. A
		* section is declared by the shell and keyed by nothing.
		*
		* One host-contract fact this file still depends on:
		*
		* - The page's module table — not a package this bundle could depend on — is
		*   where `@deepseek-ai/dsh-client-ui-primitives` comes from (it is one of the
		*   platform seed words). The gate below turns a host that renamed one of the
		*   primitives into a missing card instead of a blank settings dialog.
		*
		* ## Why registration does not wait for the Remote namespace
		*
		* The first version nested the slot registration inside
		* `ctx.inject(['remote.subscriptionAuth'], …)`, so nothing was registered until
		* `$mount` had resolved and the namespace service existed. That is one async
		* step too many in front of the only thing the user can see: if the mount fails
		* — for any reason, including one this plugin has not anticipated — the plugin
		* produces no card, no entry and no explanation. Silence is indistinguishable
		* from "not installed", and it is the worst available outcome.
		*
		* Registration now depends only on `slots` and `locale`, both declared in
		* `inject` above. The page resolves the namespace lazily through `ctx.get` and
		* says what it is waiting for while it does, so every failure has a visible
		* shape. The breadcrumbs below exist for the same reason: they make the console
		* answer "did this bundle even run".
		*
		* @module dsh-subscription-oauth/client
		*/
		/** This plugin's own name. Also the prefix of every line this file logs. */
		const name = "subscription-oauth";
		/** Prefix for the breadcrumbs; grepping the console for it finds all of them. */
		const TAG = "[dsh-subscription-oauth]";
		const inject = [
			"slots",
			"locale",
			"remote"
		];
		/** The slot: one page in the settings sidebar. */
		const SLOT = "settings.section";
		/** This section's id, and the order it takes among the built-in sections. */
		const SECTION_ID = "subscription-oauth";
		const SECTION_ORDER = 14;
		/**
		* Register the page.
		* @param ctx - the client context carrying the slots, locale and remote seams.
		*/
		function apply(ctx) {
			console.info(`${TAG} client apply`);
			const missing = missingPrimitives(_deepseek_ai_dsh_client_ui_primitives);
			if (missing.length > 0) {
				console.warn(`${TAG} this host's ui-primitives module is missing ${missing.join(", ")}; the subscription sign-in page is disabled rather than allowed to blank the settings dialog`);
				return;
			}
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "subscription-auth: dictionaries");
			const lookup = ctx.locale.bind(NS);
			const t = bindMessages(lookup);
			ctx.effect(() => {
				let dispose;
				let unloaded = false;
				ctx.remote.$mount(CONTRIBUTION).then((off) => {
					console.info(`${TAG} Remote namespace ${JSON.stringify(NAMESPACE)} mounted`);
					if (unloaded) off();
					else dispose = off;
				}).catch((error) => {
					console.warn(`${TAG} could not mount the ${NAMESPACE} Remote namespace`, error);
				});
				return async () => {
					unloaded = true;
					await dispose?.();
				};
			}, "subscription-auth: Remote contribution");
			ctx.slots.inject(SLOT, () => {
				console.info(`${TAG} slot ${JSON.stringify(SLOT)} is declared; adding the ${SECTION_ID} section`);
				return ctx.slots.register({
					name: SLOT,
					id: SECTION_ID,
					order: SECTION_ORDER,
					label: () => lookup("nav"),
					locale: NS,
					inject: () => ({ t: lookup })
				}, () => (0, react.createElement)(CardErrorBoundary, { labels: {
					title: t("failed"),
					retry: t("retry")
				} }, (0, react.createElement)(SubscriptionAuth, {
					getApi: () => ctx.get(`remote.${NAMESPACE}`),
					t
				})));
			});
		}
		/**
		* Which primitives this bundle renders that the host module does not export.
		* @param mod - the host's ui-primitives module.
		* @returns the missing member names, empty when the host is compatible.
		*/
		function missingPrimitives(mod, required = REQUIRED_PRIMITIVES) {
			return required.filter((member) => mod[member] === void 0);
		}
		//#endregion
		exports.REQUIRED_PRIMITIVES = REQUIRED_PRIMITIVES;
		exports.apply = apply;
		exports.inject = inject;
		exports.missingPrimitives = missingPrimitives;
		exports.name = name;
		return module.exports;
	}
});
