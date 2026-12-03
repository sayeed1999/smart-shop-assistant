import type { ReactNode } from "react";
import type { ChatResponse } from "@/lib/api/types";
import { CapabilitiesCard } from "./CapabilitiesCard";
import { ErrorBubble } from "./ErrorBubble";
import { ProductListCard } from "./ProductListCard";
import { TextBubble } from "./TextBubble";
import { ThinkingBubble } from "./ThinkingBubble";
import { Welcome } from "./Welcome";

export type Message =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; reply: ChatResponse; shown: number }
  | { id: number; role: "pending" }
  | { id: number; role: "failed"; question: string };

function UserBubble({ text }: { text: string }) {
  return (
    <div className="anim-in-r mb-3 flex justify-end">
      <div className="max-w-[78%] break-words rounded-2xl rounded-br-md bg-gradient-to-br from-ss-500 to-sky-600 px-3.5 py-2.5 text-[14px] text-white shadow-md shadow-ss-500/25">
        {text}
      </div>
    </div>
  );
}

// Icons for empty answers (design/app/11-no-results.html).
function emptyIcon(reply: ChatResponse) {
  const svg = (cls: string, width: string, path: ReactNode) => (
    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${cls}`}>
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {path}
      </svg>
    </span>
  );
  switch (reply.kind) {
    case "no_data":
      return svg(
        "bg-slate-100 text-slate-500",
        "2",
        <>
          <ellipse cx="12" cy="6" rx="8" ry="3" />
          <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6" />
        </>,
      );
    case "in_stock":
      return svg("bg-amber-50 text-amber-600", "2", <path d="M21 8l-9-5-9 5v8l9 5 9-5z" />);
    case "out_of_stock":
    case "low_stock":
      return svg("bg-ss-50 text-ss-600", "2.6", <path d="M5 12l5 5 9-10" />);
    default:
      return undefined;
  }
}

function Answer({ reply, shown, onShowMore }: { reply: ChatResponse; shown: number; onShowMore: () => void }) {
  if (reply.kind === "capabilities") {
    return <CapabilitiesCard text={reply.text} items={reply.capabilities ?? []} note={reply.note} />;
  }
  if (reply.products.length === 0) return <TextBubble text={reply.text} icon={emptyIcon(reply)} />;
  return <ProductListCard reply={reply} shown={shown} onShowMore={onShowMore} />;
}

function Bubble({
  message,
  busy,
  onRetry,
  onShowMore,
}: {
  message: Message;
  busy: boolean;
  onRetry: (id: number, question: string) => void;
  onShowMore: (id: number) => void;
}) {
  switch (message.role) {
    case "user":
      return <UserBubble text={message.text} />;
    case "pending":
      return <ThinkingBubble />;
    case "failed":
      return <ErrorBubble disabled={busy} onRetry={() => onRetry(message.id, message.question)} />;
    case "assistant":
      return <Answer reply={message.reply} shown={message.shown} onShowMore={() => onShowMore(message.id)} />;
  }
}

export function MessageList({
  messages,
  busy,
  onPick,
  onRetry,
  onShowMore,
}: {
  messages: Message[];
  busy: boolean;
  onPick: (q: string) => void;
  onRetry: (id: number, question: string) => void;
  onShowMore: (id: number) => void;
}) {
  return (
    <div>
      <Welcome compact={messages.length > 0} busy={busy} onPick={onPick} />
      {messages.length > 0 && (
        <div className="mb-4 flex justify-center">
          <span className="rounded-full bg-black/5 px-3 py-1 text-[11px] text-slate-500">Today</span>
        </div>
      )}
      {messages.map((m) => (
        <Bubble key={m.id} message={m} busy={busy} onRetry={onRetry} onShowMore={onShowMore} />
      ))}
    </div>
  );
}
