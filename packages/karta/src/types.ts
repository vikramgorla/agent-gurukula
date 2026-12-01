// Provider-neutral message types. Shaped like the Anthropic Messages API
// because it is the most explicit about tool_use / tool_result blocks,
// but nothing outside `anthropic.ts` depends on a provider.

export type TextBlock = { type: "text"; text: string };
export type ToolUseBlock = {
  type: "tool_use";
  id: string;
  name: string;
  input: unknown;
};
export type ToolResultBlock = {
  type: "tool_result";
  tool_use_id: string;
  content: string;
  is_error?: boolean;
};

export type ContentBlock = TextBlock | ToolUseBlock | ToolResultBlock;

export type Message =
  | { role: "user"; content: string | ContentBlock[] }
  | { role: "assistant"; content: ContentBlock[] };

/** What the model sees about a tool: name, description, JSON Schema. */
export type ToolSpec = {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
};

export type StopReason = "end_turn" | "tool_use" | "max_tokens" | "other";

export type Usage = { inputTokens: number; outputTokens: number };

export type ModelRequest = {
  system?: string;
  messages: Message[];
  tools?: ToolSpec[];
  /** Force a specific tool (used for structured output). */
  toolChoice?: { type: "auto" } | { type: "any" } | { type: "tool"; name: string };
  maxTokens?: number;
};

export type ModelResponse = {
  content: ContentBlock[];
  stopReason: StopReason;
  usage: Usage;
};

/** The only thing the harness needs from an LLM provider. */
export interface Model {
  readonly id: string;
  generate(req: ModelRequest): Promise<ModelResponse>;
}
