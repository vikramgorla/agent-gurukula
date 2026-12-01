import { readFile } from "node:fs/promises";
import { anthropic } from "./anthropic.js";

/**
 * Workload Identity Federation (WIF) for the Claude API.
 *
 * Instead of a long-lived `sk-ant-...` key, the workload presents a short-lived
 * OIDC JWT from an identity provider it already has (GitHub Actions, AWS, GCP,
 * Kubernetes...) and exchanges it for an Anthropic access token that expires in
 * minutes. Nothing static to store, rotate or leak.
 *
 *   GitHub OIDC JWT ──POST /v1/oauth/token (jwt-bearer)──► sk-ant-oat01-… (Bearer)
 */
export type WifConfig = {
  /** Returns the IdP-issued JWT. Re-read on every exchange (tokens rotate). */
  identityToken: () => Promise<string>;
  federationRuleId: string; // fdrl_...
  organizationId: string; // UUID
  serviceAccountId?: string; // svac_...
  workspaceId?: string; // wrkspc_... (required if the rule covers >1 workspace)
  baseUrl?: string;
  fetch?: typeof fetch;
  now?: () => number;
};

/** Returns a function that yields a valid access token, exchanging and caching as needed. */
export function workloadIdentityToken(cfg: WifConfig): () => Promise<string> {
  const f = cfg.fetch ?? fetch;
  const now = cfg.now ?? Date.now;
  let cached: { token: string; expiresAt: number } | undefined;

  return async () => {
    // Refresh 2 minutes before expiry, like the official SDKs.
    if (cached && now() < cached.expiresAt - 120_000) return cached.token;

    const body: Record<string, string> = {
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: (await cfg.identityToken()).trim(),
      federation_rule_id: cfg.federationRuleId,
      organization_id: cfg.organizationId,
    };
    if (cfg.serviceAccountId) body.service_account_id = cfg.serviceAccountId;
    if (cfg.workspaceId) body.workspace_id = cfg.workspaceId;

    const res = await f(`${cfg.baseUrl ?? "https://api.anthropic.com"}/v1/oauth/token`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      // Every assertion denial is an opaque 401; the Console's auth history has the reason.
      throw new Error(`WIF token exchange failed (${res.status}): ${await res.text()}`);
    }
    const json = (await res.json()) as { access_token: string; expires_in: number };
    cached = { token: json.access_token, expiresAt: now() + json.expires_in * 1000 };
    return cached.token;
  };
}

/** Reads the standard ANTHROPIC_* WIF env vars (same names the official SDKs use). */
export function workloadIdentityFromEnv(env: Record<string, string | undefined> = process.env) {
  const file = env.ANTHROPIC_IDENTITY_TOKEN_FILE;
  const rule = env.ANTHROPIC_FEDERATION_RULE_ID;
  const org = env.ANTHROPIC_ORGANIZATION_ID;
  if (!file || !rule || !org) return undefined;
  return workloadIdentityToken({
    identityToken: () => readFile(file, "utf8"),
    federationRuleId: rule,
    organizationId: org,
    serviceAccountId: env.ANTHROPIC_SERVICE_ACCOUNT_ID || undefined,
    workspaceId: env.ANTHROPIC_WORKSPACE_ID || undefined,
  });
}

/**
 * Model from the environment: ANTHROPIC_API_KEY if set (it wins, like in the SDKs),
 * otherwise Workload Identity Federation. Node-only (reads the token file).
 */
export function anthropicFromEnv(env: Record<string, string | undefined> = process.env) {
  const model = env.MODEL || undefined;
  if (env.ANTHROPIC_API_KEY) return anthropic({ apiKey: env.ANTHROPIC_API_KEY, model });
  const getToken = workloadIdentityFromEnv(env);
  if (getToken) return anthropic({ getToken, model });
  return undefined;
}
