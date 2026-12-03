import type { ChatResponse, Product } from "@/lib/api/types";
import { AssistantAvatar } from "./icons";

type Variant = { header: string; shadow: string; blob: string; label: string; title: string; legend?: string; width: string };

function variantFor(reply: ChatResponse): Variant | null {
  if (reply.prediction_requested) return null;
  const t = reply.low_stock_threshold;
  switch (reply.kind) {
    case "out_of_stock":
      return {
        header: "from-rose-500 to-pink-600",
        shadow: "shadow-rose-500/10",
        blob: "bg-white/15",
        label: "text-white/80",
        title: "Out of stock",
        width: "w-[84%]",
      };
    case "in_stock":
      return {
        header: "from-ss-500 to-sky-700",
        shadow: "shadow-ss-500/10",
        blob: "bg-white/15",
        label: "text-white/80",
        title: "In stock",
        legend: t === undefined ? undefined : `Amber = low (${t} units or fewer)`,
        width: "w-[86%]",
      };
    case "low_stock":
      return {
        header: "from-amber-400 to-orange-500",
        shadow: "shadow-amber-500/10",
        blob: "bg-white/20",
        label: "text-white/85",
        title: t === undefined ? "Low stock" : `Low stock · ${t} units or fewer`,
        width: "w-[84%]",
      };
    default:
      return null;
  }
}

function badgeClass(p: Product, reply: ChatResponse): string {
  const t = reply.low_stock_threshold;
  if (p.quantity === 0) return "bg-rose-50 text-rose-600";
  if (reply.kind === "low_stock" || (t !== undefined && p.quantity <= t)) return "bg-amber-50 text-amber-700";
  return "bg-ss-50 text-ss-700";
}

/** Products shown per "See more" step (R-09). */
export const PAGE_SIZE = 10;

export function countLabel(n: number): string {
  return n === 1 ? "1 product" : `${n} products`;
}

// Product answer card (design/app/04, 05, 07, 08, 09). Rows keep the order received.
// `shown` lives on the message in the conversation state; "See more" never makes a request.
export function ProductListCard({
  reply,
  shown,
  onShowMore,
}: {
  reply: ChatResponse;
  shown: number;
  onShowMore: () => void;
}) {
  const v = variantFor(reply);
  const total = reply.products.length;
  const visible = reply.products.slice(0, Math.min(shown, total));

  return (
    <div className="anim-in-l mb-3 flex items-end gap-2">
      <AssistantAvatar />
      <div
        className={`${v ? v.width : "w-[84%]"} overflow-hidden rounded-2xl rounded-bl-md bg-white ring-1 ring-black/5 ${
          v ? `shadow-lg ${v.shadow}` : "shadow-sm"
        }`}
      >
        {v ? (
          <div className={`relative overflow-hidden bg-gradient-to-br px-4 py-3 text-white ${v.header}`}>
            <div className={`pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full blur-xl ${v.blob}`} />
            <p className={`relative text-[11px] font-semibold uppercase tracking-wider ${v.label}`}>{v.title}</p>
            <p className="relative text-2xl font-bold">{countLabel(total)}</p>
            {v.legend && <p className="relative mt-0.5 text-[11px] text-white/75">{v.legend}</p>}
          </div>
        ) : (
          <p className="break-words px-4 pb-2 pt-3 text-[14px] leading-snug">{reply.text}</p>
        )}
        <ul className="divide-y divide-slate-100 px-4 text-[13.5px]">
          {visible.map((p, i) => (
            <li
              key={`${p.name}-${i}`}
              className={
                i < PAGE_SIZE
                  ? "anim-row-rise flex items-center justify-between gap-3 py-2"
                  : "anim-reveal -mx-4 flex items-center justify-between gap-3 px-4 py-2"
              }
              style={{
                animationDelay: i < PAGE_SIZE ? `${0.3 + i * 0.06}s` : `${(i % PAGE_SIZE) * 0.04}s, 0.3s`,
              }}
            >
              <span className="min-w-0 break-words">{p.name}</span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${badgeClass(p, reply)}`}>
                {p.quantity}
              </span>
            </li>
          ))}
        </ul>
        <Footer total={total} shown={visible.length} onShowMore={onShowMore} />
      </div>
    </div>
  );
}

function Footer({ total, shown, onShowMore }: { total: number; shown: number; onShowMore: () => void }) {
  if (total <= PAGE_SIZE) {
    return <p className="border-t border-slate-100 px-4 py-2.5 text-xs text-slate-500">All {total} shown</p>;
  }
  const done = shown >= total;
  return (
    <div className="border-t border-slate-100 px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500" aria-live="polite">
          {done ? `All ${total} shown` : `Showing ${shown} of ${total}`}
        </span>
        {done ? (
          <span className="anim-pop grid h-6 w-6 place-items-center rounded-full bg-ss-500 text-white" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12l5 5 9-10" />
            </svg>
          </span>
        ) : (
          <button
            type="button"
            onClick={onShowMore}
            className="chip inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-ss-500 to-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-ss-500/30"
          >
            See more
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        )}
      </div>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-ss-500 to-sky-500 transition-all duration-500"
          style={{ width: `${Math.round((shown / total) * 100)}%` }}
        />
      </div>
    </div>
  );
}
