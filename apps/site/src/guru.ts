import type { Lesson } from "../../../curriculum/schema";

/**
 * "Ask the guru": a streaming chat grounded in one square of the board.
 * Plain fetch to the Messages API with stream: true, re-emitted as simple SSE
 * ({ t: "text delta" } … { done: true }) so the page needs no SDK. Square 19 in practice.
 */
export type GuruMsg = { role: "user" | "assistant"; content: string };

export function guruSystem(l: Lesson, all: Lesson[]) {
  const board = all.map((x) => `${x.n}. ${x.title}`).join("; ");
  return `You are the guru of Agent Gurukula, a course on AI and agents played as a gyan chaupar board (snakes and ladders).
You teach square ${l.n}, "${l.title}". Speak like a warm, wise rishi who is also a precise engineer: plain words, short sentences, no jargon without explaining it.
Rules:
- Answer in at most 120 words unless asked for more. No headings. Use a short list only if it truly helps.
- Ground every fact in the lesson below. If something is outside it, say so briefly and answer only what you are confident about.
- When another square explains something better, name it, e.g. "see square 4, Embeddings".
- End most answers with one short question that checks understanding or invites the next step.
- If the learner asks to be quizzed, ask one question at a time and wait.
The board: ${board}.

<lesson square="${l.n}">
${l.title}. ${l.hook}
${l.text.slice(0, 9000)}
</lesson>`;
}

export async function guruStream(apiKey: string, model: string, l: Lesson, all: Lesson[], history: GuruMsg[], baseUrl?: string): Promise<Response> {
  const messages = history
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
  if (!messages.length || messages.at(-1)!.role !== "user") return new Response("Bad request", { status: 400 });

  const upstream = await fetch(`${baseUrl ?? "https://api.anthropic.com"}/v1/messages`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, max_tokens: 500, stream: true, system: guruSystem(l, all), messages }),
  });
  if (!upstream.ok || !upstream.body) return new Response(JSON.stringify({ error: `Guru is resting (${upstream.status}).` }), { status: 502 });

  const enc = new TextEncoder();
  let buf = "";
  const out = upstream.body.pipeThrough(new TextDecoderStream()).pipeThrough(
    new TransformStream<string, Uint8Array>({
      transform(chunk, ctl) {
        buf += chunk;
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const ev = JSON.parse(line.slice(6));
            if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta") ctl.enqueue(enc.encode(`data: ${JSON.stringify({ t: ev.delta.text })}\n\n`));
            if (ev.type === "message_stop") ctl.enqueue(enc.encode(`data: {"done":true}\n\n`));
          } catch { /* ignore keep-alives */ }
        }
      },
    }),
  );
  return new Response(out, { headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store" } });
}
