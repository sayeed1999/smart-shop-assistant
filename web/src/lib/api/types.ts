// Mirrors contracts/api.md. Keep in sync with the contract.

export type ChatKind =
  | "out_of_stock"
  | "in_stock"
  | "low_stock"
  | "unsupported"
  | "no_data";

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
  low_stock_threshold?: number;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details: unknown[];
  };
}
