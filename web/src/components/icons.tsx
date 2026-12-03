// Shared marks used across the chat (from design/app).

export function Logo({ className, animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#fff" />
      <path
        className={animated ? "anim-draw" : undefined}
        d="M9.5 12.5h13l-1 10.2a2 2 0 0 1-2 1.8h-7a2 2 0 0 1-2-1.8z"
        fill="none"
        stroke="#0EA982"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        className={animated ? "anim-draw" : undefined}
        style={animated ? { animationDelay: "0.9s" } : undefined}
        d="M13 12.5v-1.8a3 3 0 0 1 6 0v1.8"
        fill="none"
        stroke="#0EA982"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path d="M25 4.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="#8B5CF6" />
    </svg>
  );
}

export function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.2 6.3L20 10l-5.8 1.7L12 18l-2.2-6.3L4 10l5.8-1.7z" />
    </svg>
  );
}

export function ArrowRight({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function HelpCircle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.2M12 17h.01" />
    </svg>
  );
}

/** Small round assistant avatar shown left of every assistant bubble. */
export function AssistantAvatar() {
  return (
    <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-ss-500 to-sky-700 text-white shadow-md shadow-ss-500/30">
      <Sparkle className="h-4 w-4" />
    </div>
  );
}
