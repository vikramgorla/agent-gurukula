---
n: 34
slug: agent-commerce
title: "Agent commerce and payments"
part: 5
era: "2025–2026"
hook: "When an agent buys something for you, who proves you said yes? New protocols for checkout, mandates and machine payments."
minutes: 25
concepts: [commerce, protocol, security]
needs: [24, 32]
visual:
  kind: sequence
  actors: ["You", "Shopping agent", "Merchant", "Payment provider"]
  steps:
    - { from: 0, to: 1, label: "ski pass under CHF 80, this Saturday", note: "You give an intent with limits." }
    - { from: 1, to: 2, label: "discover + cart (UCP)", note: "Commerce protocols let agents find products, build a cart and check out in a common format." }
    - { from: 1, to: 0, label: "Verbier day pass CHF 79, buy?", note: "You approve. That approval is signed as a mandate (AP2), a verifiable record of what you authorised." }
    - { from: 1, to: 3, label: "tokenised payment + mandate", note: "The agent never sees your card number; the merchant stays merchant of record." }
    - { from: 3, to: 2, label: "paid", note: "For machine-to-machine micropayments, x402 uses HTTP 402 Payment Required instead." }
    - { from: 2, to: 0, label: "pass in your wallet", note: "Order, receipt and audit trail." }
sources:
  - { title: "Descope, Developer guide to agentic commerce protocols (ACP, UCP, AP2, x402, MPP)", url: "https://www.descope.com/blog/post/developer-guide-agentic-commerce" }
  - { title: "Shopify, Universal Commerce Protocol", url: "https://www.shopify.com/ucp" }
  - { title: "x402", url: "https://www.x402.org" }
quiz:
  - q: "An AP2 mandate is\u2026"
    a: ["A signed record of what the user authorised", "A credit card number", "A shipping label", "A discount code"]
    c: 0
    why: "Proof of consent for agent payments."
  - q: "x402 uses which HTTP status?"
    a: ["402 Payment Required", "404 Not Found", "200 OK", "500 Server Error"]
    c: 0
    why: "Revived for machine-to-machine payments."
  - q: "UCP was unveiled by Google and Shopify to cover\u2026"
    a: ["The shopping journey from discovery to checkout and orders", "Only refunds", "Video streaming", "Email"]
    c: 0
    why: "Announced 11 January 2026."
updated: "2026-12-01"
---
## Story
Agents that browse and buy raise a hard question: did the human really authorise this payment, and for how much? In September 2025 Google introduced the **Agent Payments Protocol (AP2)**, built on signed **mandates** that record what the user approved. Coinbase's **x402** revived the long-unused HTTP 402 "Payment Required" status so that one machine can pay another programmatically, for example per API call; Cloudflare backed it, and it moved to a foundation under the Linux Foundation.

Checkout needed a standard too. OpenAI and Stripe launched the **Agentic Commerce Protocol (ACP)** for buying inside ChatGPT, and on 11 January 2026 Google and Shopify unveiled the **Universal Commerce Protocol (UCP)** for the whole journey from discovery to cart, checkout and orders, with AP2 as its payment-authorisation extension. Different layers, different backers; developers now choose by use case.

## Key ideas
- **Intent and limits** from the human, **mandates** as proof of consent.
- **Tokenised payments**: agents never handle raw card details.
- **Checkout protocols** (UCP, ACP) versus **machine payments** (x402).
- **Human approval** for purchases stays the default.

## See it
Follow a ski-pass purchase from your request to the receipt, and see where your consent is captured.

## Build it
The x402 idea in a Worker: answer 402 with payment requirements until a valid payment header arrives (simplified; use a facilitator library to verify in production).

```ts
export default {
  async fetch(req: Request) {
    const paid = req.headers.get("X-PAYMENT");
    if (!paid) return Response.json(
      { accepts: [{ scheme: "exact", network: "base", maxAmountRequired: "10000", asset: "USDC", payTo: "0xYourAddress" }] },
      { status: 402 });
    // verify `paid` with an x402 facilitator before serving
    return Response.json({ lesson: "premium content" });
  },
};
```

## Where it breaks
This is where today ends. The last square is the one that keeps moving.
