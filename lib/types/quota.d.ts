import type { CredentialProvider } from '@deepseek-ai/dsh-credentials';
import type { CodexQuota } from './wire.ts';
/** Project the standard Codex limits, not code reviews or model-specific extras. */
export declare function parseQuota(data: unknown, checkedAt: number): CodexQuota;
/** One host request shared by concurrent composers. No persistent grant or quota cache. */
export declare class QuotaReader {
    private pending;
    invalidate(): void;
    read(credentials: CredentialProvider | undefined): Promise<CodexQuota>;
    private request;
}
