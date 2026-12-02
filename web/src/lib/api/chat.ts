import { postJSON } from "./client";
import type { ChatRequest, ChatResponse } from "./types";

// POST /v1/chat. Resolves with the success body; rejects with ApiError (has `code`).
export function sendChat(message: string): Promise<ChatResponse> {
  const body: ChatRequest = { message };
  return postJSON<ChatResponse>("/v1/chat", body);
}
