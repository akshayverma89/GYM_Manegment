export default function StatCard({ label, value, accent = "from-amber-500/30 to-orange-600/10" }) {
  return (
    <div className={`rounded-3xl border border-white/10 bg-gradient-to-br ${accent} p-5 shadow-panel`}>
      <p className="text-sm uppercase tracking-[0.25em] text-slate-300">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}
