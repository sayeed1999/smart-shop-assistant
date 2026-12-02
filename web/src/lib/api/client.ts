import { config } from "@/lib/config";
import { logger } from "@/lib/logger";
import type { ApiErrorBody } from "./types";

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details: unknown[];

  constructor(code: string, message: string, status: number, details: unknown[] = []) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export async function postJSON<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${config.apiUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    logger.error("api request failed", { method: "POST", path, code: "NETWORK_ERROR" });
    throw new ApiError("NETWORK_ERROR", "Could not reach the server.", 0);
  }

  if (!res.ok) {
    let parsed: Partial<ApiErrorBody> | null = null;
    try {
      parsed = (await res.json()) as Partial<ApiErrorBody>;
    } catch {
      parsed = null;
    }
    const code = parsed?.error?.code ?? "INTERNAL_ERROR";
    const message = parsed?.error?.message ?? "Something went wrong.";
    logger.warn("api error", { method: "POST", path, status: res.status, code });
    throw new ApiError(code, message, res.status, parsed?.error?.details ?? []);
  }

  return (await res.json()) as T;
}
