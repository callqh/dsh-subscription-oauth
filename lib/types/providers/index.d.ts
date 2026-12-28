import type { SubscriptionProviderDefinition } from './types.ts';
/** Every supported subscription sign-in. */
export declare const PROVIDERS: readonly SubscriptionProviderDefinition[];
/** The adapter behind one presentation id, or undefined for an unknown id. */
export declare function providerById(id: string): SubscriptionProviderDefinition | undefined;
export type { SubscriptionProviderDefinition } from './types.ts';
