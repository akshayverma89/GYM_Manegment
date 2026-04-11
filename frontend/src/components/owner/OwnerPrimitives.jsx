export function Input({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium uppercase tracking-[0.2em] text-slate-400">{label}</span>
      <input
        {...props}
        className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-amber-400"
      />
    </label>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium uppercase tracking-[0.2em] text-slate-400">{label}</span>
      <select
        {...props}
        className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition focus:border-amber-400"
      >
        {children}
      </select>
    </label>
  );
}

export function ActionButton({ children, className = "", ...props }) {
  return (
    <button
      {...props}
      className={`rounded-2xl bg-amber-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60 ${className}`.trim()}
    >
      {children}
    </button>
  );
}

export function EmptyState({ message }) {
  return <p className="py-8 text-center text-sm text-slate-500">{message}</p>;
}

export function ScrollableSection({ children, className = "" }) {
  return <div className={`max-h-[400px] overflow-y-auto pr-2 ${className}`.trim()}>{children}</div>;
}

export function FeedbackBanner({ tone = "success", children }) {
  const toneClasses =
    tone === "error"
      ? "border-rose-400/20 bg-rose-500/10 text-rose-300"
      : "border-emerald-400/20 bg-emerald-500/10 text-emerald-300";

  return <p className={`rounded-2xl border px-4 py-3 text-sm ${toneClasses}`}>{children}</p>;
}
