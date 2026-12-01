import { describe, expect, it } from "vitest";
import { workloadIdentityToken } from "../src/wif.js";

describe("workloadIdentityToken", () => {
  it("exchanges the OIDC JWT via jwt-bearer and caches until near expiry", async () => {
    const calls: any[] = [];
    let t = 0;
    const fakeFetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, body: JSON.parse(String(init.body)) });
      return new Response(JSON.stringify({ access_token: `sk-ant-oat01-${calls.length}`, token_type: "Bearer", expires_in: 600 }));
    }) as unknown as typeof fetch;

    const get = workloadIdentityToken({
      identityToken: async () => "eyJ.github.jwt\n",
      federationRuleId: "fdrl_1",
      organizationId: "org-uuid",
      workspaceId: "wrkspc_1",
      fetch: fakeFetch,
      now: () => t,
    });

    expect(await get()).toBe("sk-ant-oat01-1");
    expect(calls[0].url).toBe("https://api.anthropic.com/v1/oauth/token");
    expect(calls[0].body).toEqual({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: "eyJ.github.jwt",
      federation_rule_id: "fdrl_1",
      organization_id: "org-uuid",
      workspace_id: "wrkspc_1",
    });

    t = 400_000; // still > 2 min before expiry → cached
    expect(await get()).toBe("sk-ant-oat01-1");
    t = 500_000; // within refresh window → new exchange
    expect(await get()).toBe("sk-ant-oat01-2");
  });

  it("surfaces exchange failures", async () => {
    const get = workloadIdentityToken({
      identityToken: async () => "jwt",
      federationRuleId: "fdrl_1",
      organizationId: "org",
      fetch: (async () => new Response("Authentication failed", { status: 401 })) as unknown as typeof fetch,
    });
    await expect(get()).rejects.toThrow(/401/);
  });
});
