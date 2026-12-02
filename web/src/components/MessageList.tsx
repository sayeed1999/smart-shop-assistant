import type { ChatKind, Product } from "@/lib/api/types";

export type Message =
  | { id: number; role: "user"; text: string }
  | {
      id: number;
      role: "assistant";
      text: string;
      kind: ChatKind;
      products: Product[];
    }
  | { id: number; role: "pending" }
  | { id: number; role: "failed"; question: string };

const SUGGESTIONS = [
  "Which products are out of stock?",
  "What do I have in stock?",
  "Which products are running low?",
];

function Bubble({
  message,
  busy,
  onRetry,
}: {
  message: Message;
  busy: boolean;
  onRetry: (id: number, question: string) => void;
}) {
  if (message.role === "user") {
    return (
      <div className="ml-auto max-w-[80%] break-words rounded-lg bg-blue-600 px-3 py-2 text-white">
        {message.text}
      </div>
    );
  }
  if (message.role === "pending") {
    return (
      <div className="inline-block rounded-lg border bg-white px-3 py-2 text-gray-500">
        Assistant is working...
      </div>
    );
  }
  if (message.role === "failed") {
    return (
      <div className="max-w-[85%] break-words rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-red-800">
        Something went wrong. Please try again.
        <button
          type="button"
          disabled={busy}
          onClick={() => onRetry(message.id, message.question)}
          className="mt-2 block w-fit rounded bg-red-600 px-3 py-1 text-white disabled:opacity-50"
        >
          Try again
        </button>
      </div>
    );
  }
  return (
    <div className="max-w-[85%] break-words rounded-lg border bg-white px-3 py-2">
      {message.text}
      {message.products.length > 0 && (
        <ul className="list-disc pl-5">
          {message.products.map((p, i) => (
            <li key={`${p.name}-${i}`}>
              {message.kind === "out_of_stock" ? p.name : `${p.name}: ${p.quantity}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function MessageList({
  messages,
  busy,
  onPick,
  onRetry,
}: {
  messages: Message[];
  busy: boolean;
  onPick: (q: string) => void;
  onRetry: (id: number, question: string) => void;
}) {
  if (messages.length === 0) {
    return (
      <>
        <p className="mt-6 text-center text-gray-600">
          Ask a question about your inventory. No login needed.
        </p>
        <p className="mb-2 mt-6 text-sm text-gray-500">Try asking:</p>
        <div className="flex flex-col gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              disabled={busy}
              onClick={() => onPick(s)}
              className="rounded border bg-white px-3 py-2 text-left"
            >
              {s}
            </button>
          ))}
        </div>
      </>
    );
  }
  return (
    <div className="space-y-3 text-sm">
      {messages.map((m) => (
        <Bubble key={m.id} message={m} busy={busy} onRetry={onRetry} />
      ))}
    </div>
  );
}
