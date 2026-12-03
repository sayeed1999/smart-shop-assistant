"use client";

import { useEffect, useRef, useState } from "react";
import { Composer } from "@/components/Composer";
import { Header } from "@/components/Header";
import { LaunchScreen } from "@/components/LaunchScreen";
import { MessageList, type Message } from "@/components/MessageList";
import { PAGE_SIZE } from "@/components/ProductListCard";
import { sendChat } from "@/lib/api/chat";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);

  // Scroll to the newest item when a message is added or resolved, but not on "See more".
  const scrollKey = messages.map((m) => `${m.id}${m.role}`).join(",");
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [scrollKey]);

  async function run(q: string, pendingId: number) {
    setBusy(true);
    let reply: Message;
    try {
      const r = await sendChat(q);
      reply = { id: pendingId, role: "assistant", reply: r, shown: PAGE_SIZE };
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

  // "See more": reveal the next page of an answer that is already loaded. No request.
  function showMore(id: number) {
    setMessages((m) =>
      m.map((x) =>
        x.id === id && x.role === "assistant"
          ? { ...x, shown: Math.min(x.shown + PAGE_SIZE, x.reply.products.length) }
          : x,
      ),
    );
  }

  return (
    <>
      <div className="mx-auto flex h-dvh w-full max-w-[480px] flex-col overflow-x-hidden bg-[#F4FAF8] text-slate-800">
        <Header thinking={busy} />
        <main className="relative flex-1 overflow-y-auto overflow-x-hidden px-4 py-4">
          <MessageList messages={messages} busy={busy} onPick={ask} onRetry={retry} onShowMore={showMore} />
          <div ref={endRef} />
        </main>
        <Composer disabled={busy} onSend={ask} />
      </div>
      <LaunchScreen />
    </>
  );
}
