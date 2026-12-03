import { AssistantAvatar } from "./icons";

// Assistant "thinking" bubble (design/app/03-thinking.html). Dots cycle ". .. ..."; still under reduced motion.
export function ThinkingBubble() {
  return (
    <div className="anim-in-l mb-3 flex items-end gap-2" role="status">
      <AssistantAvatar />
      <div className="anim-glow flex h-11 w-[72px] items-center rounded-2xl rounded-bl-md bg-white px-4 shadow-sm ring-1 ring-ss-200">
        <span className="sr-only">Smart Shop is thinking</span>
        <span className="anim-think flex gap-[3px] text-2xl font-black leading-none text-ss-500" aria-hidden="true">
          <span>.</span>
          <span>.</span>
          <span>.</span>
        </span>
      </div>
    </div>
  );
}
