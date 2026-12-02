"use client";

import { useEffect, useRef, useState } from "react";
import { Composer } from "@/components/Composer";
import { Header } from "@/components/Header";
import { MessageList, type Message } from "@/components/MessageList";
import { sendChat } from "@/lib/api/chat";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages]);

  async function run(q: string, pendingId: number) {
    setBusy(true);
    let reply: Message;
    try {
      const r = await sendChat(q);
      reply = {
        id: pendingId,
        role: "assistant",
        text: r.text,
        kind: r.kind,
        products: r.products,
      };
    } catch {
      reply = { id: pendingId, role: "failed", question: q };
    }
    setMessages((m) => m.map((x) => (x.id === pendingId ? reply : x)));
    setBusy(false);
  }

  function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const userId = nextId.current++;
    const pendingId = nextId.current++;
    setMessages((m) => [
      ...m,
      { id: userId, role: "user", text: q },
      { id: pendingId, role: "pending" },
    ]);
    void run(q, pendingId);
  }

  function retry(id: number, question: string) {
    if (busy) return;
    setMessages((m) => m.map((x) => (x.id === id ? { id, role: "pending" } : x)));
    void run(question, id);
  }

  return (
    <div className="mx-auto flex h-dvh w-full max-w-[480px] flex-col overflow-x-hidden bg-gray-50 text-gray-900">
      <Header />
      <main className="flex-1 overflow-y-auto p-4">
        <MessageList messages={messages} busy={busy} onPick={ask} onRetry={retry} />
        <div ref={endRef} />
      </main>
      <Composer disabled={busy} onSend={ask} />
    </div>
  );
}
