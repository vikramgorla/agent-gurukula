import { describe, expect, it, vi } from "vitest";
import curriculum from "../../../curriculum/curriculum.json";
import type { Lesson } from "../../../curriculum/schema";
import { guruStream, guruSystem } from "../src/guru";

const lessons = curriculum.lessons as unknown as Lesson[];

describe("guru", () => {
  it("grounds the system prompt in the square", () => {
    const sys = guruSystem(lessons[12]!, lessons);
    expect(sys).toContain('square 12, "Tool calling"');
    expect(sys).toContain("<lesson square=\"12\">");
  });

  it("re-emits Anthropic text deltas as simple SSE", async () => {
    const upstream = [
      'event: message_start\ndata: {"type":"message_start"}\n\n',
      'event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"Nama"}}\n\n',
      'event: content_block_delta\ndata: {"type":"content_block_delta","delta":{"type":"text_delta","text":"ste."}}\n\n',
      'event: message_stop\ndata: {"type":"message_stop"}\n\n',
    ].join("");
    const fetchMock = vi.fn(async () => new Response(upstream, { headers: { "content-type": "text/event-stream" } }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await guruStream("k", "m", lessons[0]!, lessons, [{ role: "user", content: "hi" }]);
    const body = await res.text();
    expect(body).toContain('{"t":"Nama"}');
    expect(body).toContain('{"t":"ste."}');
    expect(body).toContain('{"done":true}');
    const sent = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(sent.stream).toBe(true);
    vi.unstubAllGlobals();
  });

  it("refuses a conversation that does not end with the learner", async () => {
    const res = await guruStream("k", "m", lessons[0]!, lessons, [{ role: "assistant", content: "hi" }]);
    expect(res.status).toBe(400);
  });
});
