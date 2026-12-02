"use client";

import { useState } from "react";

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
    <footer className="border-t bg-white p-3">
      <form onSubmit={submit} className="flex gap-2">
        <div className="min-w-0 flex-1">
          <label className="block text-xs text-gray-500" htmlFor="q">
            Your question
          </label>
          <input
            id="q"
            value={value}
            disabled={disabled}
            maxLength={500}
            onChange={(e) => setValue(e.target.value)}
            placeholder={disabled ? "Please wait" : "Type a question"}
            className="w-full rounded border px-3 py-2 text-base disabled:bg-gray-100"
          />
        </div>
        <button
          type="submit"
          disabled={disabled}
          className="self-end rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>
      {!disabled && (
        <p className="mt-1 text-xs text-gray-400">An empty question is not sent.</p>
      )}
    </footer>
  );
}
