// Mirrors contracts/api.md. Keep in sync with the contract.

export type ChatKind =
  | "out_of_stock"
  | "in_stock"
  | "low_stock"
  | "unsupported"
  | "no_data"
  | "capabilities";

export interface ChatRequest {
  message: string;
}

export interface Product {
  name: string;
  quantity: number;
}

export interface ChatResponse {
  kind: ChatKind;
  text: string;
  products: Product[];
  /** Present only when kind is in_stock or low_stock. */
  low_stock_threshold?: number;
  /** Present and true only when kind is low_stock and the user asked when something runs out. */
  prediction_requested?: boolean;
  /** Present only when kind is capabilities. */
  capabilities?: string[];
  /** Present only when kind is capabilities. */
  note?: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details: unknown[];
  };
}
