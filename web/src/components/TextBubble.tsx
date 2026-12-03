import type { ReactNode } from "react";
import { AssistantAvatar } from "./icons";

// Plain assistant sentence (design/app/05-more-questions.html, 11-no-results.html).
export function TextBubble({ text, icon }: { text: string; icon?: ReactNode }) {
  return (
    <div className="anim-in-l mb-3 flex items-end gap-2">
      <AssistantAvatar />
      <div className="flex max-w-[84%] items-center gap-2.5 break-words rounded-2xl rounded-bl-md bg-white px-4 py-3 text-[14px] leading-snug shadow-sm ring-1 ring-black/5">
        {icon}
        <span className="min-w-0">{text}</span>
      </div>
    </div>
  );
}
