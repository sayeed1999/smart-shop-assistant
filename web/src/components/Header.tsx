import { Logo } from "./icons";

// Gradient header (design/app/02-welcome.html). Subtitle reads "Thinking..." while an answer is pending.
export function Header({ thinking = false }: { thinking?: boolean }) {
  return (
    <header className="relative shrink-0 overflow-hidden bg-gradient-to-br from-ss-500 via-teal-600 to-[#0B3B5A] px-4 pb-4 pt-5 text-white">
      <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-8 h-32 w-32 rounded-full bg-sky-400/25 blur-2xl" />
      <div className="relative flex items-center gap-3">
        <Logo className="h-10 w-10 shrink-0 drop-shadow-lg" />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-[17px] font-bold tracking-tight">Smart Shop</span>
          <span className="block text-xs text-white/80" aria-live="polite">
            {thinking ? "Thinking..." : "Inventory assistant"}
          </span>
        </span>
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium backdrop-blur">Read-only</span>
      </div>
    </header>
  );
}
