import { ArrowRight, HelpCircle, Sparkle } from "./icons";

export const HELP_QUESTION = "What can I do?";

const CHIPS = [
  {
    text: "Which products are out of stock?",
    tile: "from-rose-500 to-pink-600 shadow-rose-500/30",
    icon: (
      <>
        <path d="M21 8l-9-5-9 5v8l9 5 9-5z" />
        <path d="M9 10l6 6M15 10l-6 6" />
      </>
    ),
  },
  {
    text: "Which products are in stock?",
    tile: "from-ss-500 to-teal-600 shadow-ss-500/30",
    icon: (
      <>
        <path d="M21 8l-9-5-9 5v8l9 5 9-5z" />
        <path d="M8.5 12l2.5 2.5 4.5-5" />
      </>
    ),
  },
  {
    text: "Which products are running low?",
    tile: "from-amber-400 to-orange-500 shadow-amber-500/30",
    icon: (
      <>
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M3 7v10h18" />
      </>
    ),
  },
] as const;

type Props = {
  compact: boolean;
  busy: boolean;
  onPick: (q: string) => void;
};

// Welcome message: always the first item of the conversation.
// Full form on a new visit (02-welcome.html), compact once questions were asked (03/04).
export function Welcome({ compact, busy, onPick }: Props) {
  return compact ? <CompactWelcome busy={busy} onPick={onPick} /> : <FullWelcome busy={busy} onPick={onPick} />;
}

function FullWelcome({ busy, onPick }: Omit<Props, "compact">) {
  return (
    <section className="relative flex flex-col pt-3">
      <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-ss-400/20 blur-3xl" />

      <div className="anim-rise relative mx-auto h-24 w-24" style={{ animationDelay: "0.05s" }}>
        <div className="anim-breathe absolute -inset-3 rounded-full bg-gradient-to-br from-ss-400/50 to-sky-400/40 blur-xl" />
        <div className="anim-orbit absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#0EA982,#7EE8C6,#38BDF8,#8B5CF6,#0EA982)] p-[3px]">
          <div className="h-full w-full rounded-full bg-[#F4FAF8]" />
        </div>
        <div className="anim-float absolute inset-[9px] grid place-items-center rounded-full bg-gradient-to-br from-ss-500 to-sky-700 text-white shadow-xl shadow-ss-500/40">
          <svg viewBox="0 0 24 24" className="h-9 w-9" fill="currentColor" aria-hidden="true">
            <path d="M12 2l2.2 6.3L20 10l-5.8 1.7L12 18l-2.2-6.3L4 10l5.8-1.7z" />
            <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z" opacity=".75" />
          </svg>
        </div>
        <span className="anim-twinkle absolute -right-2 top-1 h-2 w-2 rounded-full bg-ss-400" style={{ animationDelay: "0.4s" }} />
        <span className="anim-twinkle absolute -left-3 bottom-4 h-1.5 w-1.5 rounded-full bg-violet-400" style={{ animationDelay: "1.2s" }} />
      </div>

      <h1 className="anim-rise relative mt-6 text-center text-[26px] font-bold leading-tight tracking-tight" style={{ animationDelay: "0.15s" }}>
        Hi, I&apos;m your{" "}
        <span className="bg-gradient-to-r from-ss-500 to-sky-600 bg-clip-text text-transparent">shop assistant</span>
      </h1>
      <p className="anim-rise relative mx-auto mt-2 max-w-[300px] text-center text-sm leading-relaxed text-slate-500" style={{ animationDelay: "0.25s" }}>
        Ask me about your stock in plain words. I can tell you what is out of stock, what you have, and what is running low.
      </p>

      <div className="anim-rise relative mt-7 flex items-center gap-2 px-1" style={{ animationDelay: "0.35s" }}>
        <Sparkle className="h-3.5 w-3.5 text-ss-500" />
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Try asking</h2>
      </div>

      <div className="relative mt-3 space-y-3">
        {CHIPS.map((c, i) => (
          <button
            key={c.text}
            type="button"
            disabled={busy}
            onClick={() => onPick(c.text)}
            className="anim-rise group block w-full rounded-2xl bg-gradient-to-r from-rose-400/50 via-ss-400/40 to-sky-400/50 p-px text-left shadow-lg shadow-ss-500/10 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ss-500/25 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            style={{ animationDelay: `${0.5 + i * 0.15}s` }}
          >
            <span className="card-shine flex items-center gap-3 rounded-[15px] bg-white px-4 py-3.5">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow-md ${c.tile}`}>
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {c.icon}
                </svg>
              </span>
              <span className="min-w-0 flex-1 text-[15px] font-semibold">{c.text}</span>
              <ArrowRight className="h-5 w-5 text-ss-500 transition group-hover:translate-x-1" />
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={() => onPick(HELP_QUESTION)}
        className="anim-rise relative mx-auto mt-5 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-ss-600 transition hover:bg-ss-50 disabled:cursor-not-allowed disabled:opacity-50"
        style={{ animationDelay: "0.95s" }}
      >
        <HelpCircle className="h-4 w-4" />
        {HELP_QUESTION}
      </button>
    </section>
  );
}

function CompactWelcome({ busy, onPick }: Omit<Props, "compact">) {
  return (
    <section className="mb-5 rounded-3xl bg-white/70 p-4 ring-1 ring-black/5">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-ss-500 to-sky-700 text-white shadow-md shadow-ss-500/30">
          <Sparkle className="h-5 w-5" />
        </span>
        <p className="text-[13.5px] leading-snug text-slate-600">
          <b className="text-slate-800">Hi, I&apos;m your shop assistant.</b> Ask me about your stock in plain words.
        </p>
      </div>
      <div className={`mt-3 space-y-1.5 ${busy ? "opacity-50" : ""}`} aria-disabled={busy || undefined}>
        {CHIPS.map((c) => (
          <button
            key={c.text}
            type="button"
            disabled={busy}
            onClick={() => onPick(c.text)}
            className="chip flex w-full items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-left text-[13px] font-medium text-slate-700 shadow-sm ring-1 ring-ss-200 disabled:cursor-not-allowed disabled:shadow-none disabled:ring-slate-200"
          >
            {c.text}
            <ArrowRight className="h-4 w-4 shrink-0 text-ss-500" />
          </button>
        ))}
        <button
          type="button"
          disabled={busy}
          onClick={() => onPick(HELP_QUESTION)}
          className="mt-0.5 inline-flex items-center gap-1 px-1 pt-1 text-xs font-medium text-ss-600 hover:underline disabled:cursor-not-allowed disabled:text-slate-500 disabled:no-underline"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          {HELP_QUESTION}
        </button>
      </div>
    </section>
  );
}
