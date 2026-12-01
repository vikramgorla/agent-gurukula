/** Single source of truth for the curriculum shown on the site. Keep in sync with ROADMAP.md. */
export type Lesson = { id: string; title: string; what: string; status: "live" | "next" | "planned" };

export const LESSONS: Lesson[] = [
  { id: "01", title: "Tool calling", what: "The raw protocol: tool_use → tool_result", status: "live" },
  { id: "02", title: "Type-safe structured output", what: "Zod → JSON Schema → validate → repair", status: "live" },
  { id: "03", title: "Agent loop & harness", what: "Loop, parallel tools, errors, HITL approval", status: "live" },
  { id: "04", title: "MCP server", what: "Tools, resources, prompts on a Worker", status: "live" },
  { id: "05", title: "Evals", what: "Golden sets, trajectory scoring, LLM judge, CI gate", status: "live" },
  { id: "06", title: "Streaming chat UI", what: "SSE, AI SDK useChat, Cloudflare AIChatAgent", status: "next" },
  { id: "07", title: "AG-UI protocol", what: "Event stream between agent backend and frontend", status: "next" },
  { id: "08", title: "MCP Apps", what: "Tools that return interactive UI (ui:// resources)", status: "next" },
  { id: "09", title: "Generative UI & A2UI", what: "Declarative UI payloads the client renders", status: "planned" },
  { id: "10", title: "A2A", what: "Agent cards, tasks, agent-to-agent delegation", status: "planned" },
  { id: "11", title: "Context engineering", what: "Prompts, compaction, caching, skills", status: "planned" },
  { id: "12", title: "Memory & RAG", what: "Vectorize, hybrid search, long-term memory", status: "planned" },
  { id: "13", title: "Multi-agent patterns", what: "Router, orchestrator-workers, sub-agents", status: "planned" },
  { id: "14", title: "Durable agents", what: "Durable Objects, Workflows, schedules", status: "planned" },
  { id: "15", title: "Observability", what: "OpenTelemetry GenAI traces, AI Gateway", status: "planned" },
  { id: "16", title: "Security", what: "Prompt injection, least privilege, MCP OAuth", status: "planned" },
  { id: "17", title: "Code mode", what: "Agents that write code against typed APIs", status: "planned" },
  { id: "18", title: "Browser & computer use", what: "Agents that drive real UIs", status: "planned" },
  { id: "19", title: "Voice & realtime agents", what: "Speech in/out, interruption handling", status: "planned" },
  { id: "20", title: "Agent commerce", what: "AP2, UCP, x402 payments", status: "planned" },
];
