"use client";

import { useEffect, useState } from "react";
import { Logo } from "./icons";

const SHOW_MS = 3000;
const FADE_MS = 500;

type Phase = "show" | "leaving" | "gone";

// Full-screen launch overlay (design/app/01-launch.html). Shown once per page load;
// the chat is rendered underneath so it is usable the moment the overlay goes.
export function LaunchScreen() {
  const [phase, setPhase] = useState<Phase>("show");

  useEffect(() => {
    if (phase === "show") {
      const t = setTimeout(() => setPhase("leaving"), SHOW_MS);
      return () => clearTimeout(t);
    }
    if (phase === "leaving") {
      const t = setTimeout(() => setPhase("gone"), FADE_MS);
      return () => clearTimeout(t);
    }
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <button
      type="button"
      onClick={() => setPhase("gone")}
      aria-label="Smart Shop is starting. Tap to open the chat"
      className={`fixed inset-0 z-50 flex w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-ss-500 via-teal-600 to-[#0B2E4A] text-white transition-opacity duration-500 ${
        phase === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <span className="anim-drift pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-emerald-300/30 blur-3xl" />
      <span
        className="anim-drift pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-sky-400/30 blur-3xl"
        style={{ animationDelay: "-3s" }}
      />
      <span className="anim-orbit-slow pointer-events-none absolute left-1/2 top-1/2 -ml-[180px] -mt-[180px] h-[360px] w-[360px] rounded-full bg-[conic-gradient(from_0deg,rgba(255,255,255,.18),transparent,rgba(255,255,255,.12),transparent)]" />
      <span className="anim-twinkle absolute left-16 top-40 h-2 w-2 rounded-full bg-white/80" style={{ animationDelay: "0.3s" }} />
      <span className="anim-twinkle absolute right-20 top-56 h-1.5 w-1.5 rounded-full bg-emerald-200" style={{ animationDelay: "1.1s" }} />
      <span className="anim-twinkle absolute bottom-48 left-24 h-1.5 w-1.5 rounded-full bg-sky-200" style={{ animationDelay: "1.7s" }} />

      <span className="relative grid h-28 w-28 place-items-center">
        <span className="anim-halo absolute inset-0 rounded-[34px] bg-white/30" />
        <Logo animated className="anim-logo-in relative h-24 w-24 drop-shadow-2xl" />
      </span>

      <span className="anim-tag-in relative mt-7 text-4xl font-extrabold tracking-tight" style={{ animationDelay: "0.9s" }}>
        Smart Shop
      </span>
      <span
        className="anim-tag-in relative mt-2 text-sm font-medium uppercase tracking-[.25em] text-white/80"
        style={{ animationDelay: "1.15s" }}
      >
        Your inventory assistant
      </span>
      <span
        className="anim-tag-in relative mt-4 max-w-[260px] text-center text-sm leading-relaxed text-white/75"
        style={{ animationDelay: "1.4s" }}
      >
        Ask about your stock in plain words.
      </span>

      <span className="absolute bottom-24 left-1/2 h-1 w-32 -translate-x-1/2 overflow-hidden rounded-full bg-white/20">
        <span className="anim-fill block h-full w-full rounded-full bg-white" />
      </span>
      <span className="anim-fade-in absolute bottom-14 text-xs font-medium text-white/70">Tap to start</span>
    </button>
  );
}
