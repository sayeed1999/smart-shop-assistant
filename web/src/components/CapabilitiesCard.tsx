import { AssistantAvatar } from "./icons";

// Icon tiles in the order of design/app/06-what-can-i-do.html; items take them by position.
const TILES = [
  {
    bg: "from-rose-500 to-pink-600",
    icon: (
      <>
        <path d="M21 8l-9-5-9 5v8l9 5 9-5z" />
        <path d="M9 10l6 6M15 10l-6 6" />
      </>
    ),
  },
  { bg: "from-ss-500 to-teal-600", icon: <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" /> },
  {
    bg: "from-amber-400 to-orange-500",
    icon: (
      <>
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M3 7v10h18" />
      </>
    ),
  },
  { bg: "from-sky-500 to-indigo-600", icon: <path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9" /> },
];

// Reply of kind `capabilities` (R-08).
export function CapabilitiesCard({ text, items, note }: { text: string; items: string[]; note?: string }) {
  return (
    <div className="anim-in-l mb-3 flex items-end gap-2">
      <AssistantAvatar />
      <div className="w-[86%] overflow-hidden rounded-2xl rounded-bl-md bg-white shadow-lg shadow-ss-500/10 ring-1 ring-black/5">
        <p className="px-4 pt-3.5 text-[14px] font-semibold">{text}</p>
        <ul className="space-y-2.5 px-4 py-3 text-[13.5px] leading-snug">
          {items.map((item, i) => {
            const tile = TILES[i % TILES.length];
            return (
              <li key={`${item}-${i}`} className="anim-row-rise flex items-center gap-3" style={{ animationDelay: `${0.2 + i * 0.1}s` }}>
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br text-white ${tile.bg}`}>
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {tile.icon}
                  </svg>
                </span>
                {item}
              </li>
            );
          })}
        </ul>
        {note && (
          <div
            className="anim-row-rise mx-3 mb-3 flex items-start gap-2 rounded-xl bg-ss-50 px-3 py-2.5 text-[12.5px] leading-snug text-ss-700"
            style={{ animationDelay: `${0.3 + items.length * 0.1}s` }}
          >
            <svg
              viewBox="0 0 24 24"
              className="mt-0.5 h-4 w-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            <span>{note}</span>
          </div>
        )}
        <p className="px-4 pb-3.5 text-[12.5px] text-slate-500">Just ask in your own words.</p>
      </div>
    </div>
  );
}
