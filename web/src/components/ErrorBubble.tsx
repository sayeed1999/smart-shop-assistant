// Failed answer (design/app/10-error.html). Try again resends the same question.
export function ErrorBubble({ disabled, onRetry }: { disabled: boolean; onRetry: () => void }) {
  return (
    <div className="anim-in-l mb-3 flex items-end gap-2" role="alert">
      <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/30">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M12 7v6M12 17h.01" />
        </svg>
      </div>
      <div className="anim-shake max-w-[84%] rounded-2xl rounded-bl-md bg-rose-50 px-4 py-3 ring-1 ring-rose-200">
        <p className="text-[14px] font-semibold text-rose-700">Something went wrong.</p>
        <p className="mt-0.5 text-[13px] text-rose-600">I couldn&apos;t get your answer. Please try again.</p>
        <button
          type="button"
          disabled={disabled}
          onClick={onRetry}
          className="chip mt-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-600 px-4 py-1.5 text-xs font-semibold text-white shadow-md shadow-rose-500/30 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Try again
        </button>
      </div>
    </div>
  );
}
