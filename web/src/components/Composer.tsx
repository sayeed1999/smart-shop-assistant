"use client";

import { useState } from "react";

// Question box (design/app/02-welcome.html). Font size stays 16px so phones do not zoom.
export function Composer({
  disabled,
  onSend,
}: {
  disabled: boolean;
  onSend: (q: string) => void;
}) {
  const [value, setValue] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (!q || disabled) return;
    setValue("");
    onSend(q);
  }

  return (
    <footer className="shrink-0 border-t border-black/5 bg-white/80 px-3 pb-5 pt-2 backdrop-blur">
      <form onSubmit={submit}>
        <label htmlFor="q" className="block px-3 pb-1 text-[11px] font-medium text-slate-500">
          Your question
        </label>
        <div
          className={`flex items-center gap-2 rounded-full bg-slate-100 py-1.5 pl-4 pr-1.5 ring-1 ring-slate-200 transition focus-within:ring-2 focus-within:ring-ss-500 ${
            disabled ? "opacity-60" : ""
          }`}
        >
          <input
            id="q"
            type="text"
            value={value}
            disabled={disabled}
            maxLength={500}
            onChange={(e) => setValue(e.target.value)}
            placeholder={disabled ? "Please wait for the answer" : "Ask about your stock"}
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={disabled}
            aria-label="Send"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-ss-500 to-sky-600 text-white shadow-md shadow-ss-500/30 transition active:scale-90 disabled:bg-none disabled:bg-slate-300 disabled:shadow-none"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </div>
      </form>
      {!disabled && <p className="px-3 pt-1 text-[11px] text-slate-400">An empty question is not sent.</p>}
    </footer>
  );
}
