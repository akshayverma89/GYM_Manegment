export default function Panel({ title, children, action }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-slate-950/50 p-5 shadow-panel">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
