import { EmptyState, ScrollableSection } from "./OwnerPrimitives";

export function TrainerCard({ trainer, isSelected, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-2xl border p-4 text-sm transition hover:border-amber-400/40 ${
        isSelected ? "border-amber-400/60 bg-amber-500/10" : "border-white/10 bg-white/5"
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold text-white">{trainer.name}</p>
          <p className="text-slate-400">{trainer.phone}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-amber-300">{trainer.total_days}</p>
          <p className="text-xs text-slate-400">days</p>
        </div>
      </div>
      <div className="mt-3 flex gap-4">
        <div className="rounded-xl bg-white/5 px-3 py-1.5">
          <span className="text-xs text-slate-400">Total Hours</span>
          <p className="font-semibold text-white">{trainer.total_hours}h</p>
        </div>
        <div className="rounded-xl bg-white/5 px-3 py-1.5">
          <span className="text-xs text-slate-400">Sessions</span>
          <p className="font-semibold text-white">{trainer.logs.length}</p>
        </div>
      </div>
    </div>
  );
}

export function TrainerDetailView({ trainer }) {
  if (!trainer) {
    return (
      <div className="flex h-full items-center justify-center py-12 text-slate-500">
        <p>Select a trainer to view detailed attendance logs</p>
      </div>
    );
  }

  return (
    <ScrollableSection>
      <div>
        <div className="mb-4 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-lg font-bold text-slate-950">
            {trainer.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">{trainer.name}</h3>
            <p className="text-sm text-slate-400">{trainer.phone}</p>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-500/10 to-transparent p-3 text-center">
            <p className="text-2xl font-bold text-amber-300">{trainer.total_days}</p>
            <p className="text-xs text-slate-400">Days Present</p>
          </div>
          <div className="rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 to-transparent p-3 text-center">
            <p className="text-2xl font-bold text-cyan-300">{trainer.total_hours}h</p>
            <p className="text-xs text-slate-400">Total Hours</p>
          </div>
          <div className="rounded-2xl border border-fuchsia-400/20 bg-gradient-to-br from-fuchsia-500/10 to-transparent p-3 text-center">
            <p className="text-2xl font-bold text-fuchsia-300">
              {trainer.total_days > 0 ? (trainer.total_hours / trainer.total_days).toFixed(1) : 0}h
            </p>
            <p className="text-xs text-slate-400">Avg / Day</p>
          </div>
        </div>

        {trainer.logs.length === 0 ? (
          <EmptyState message="No attendance logs for this period" />
        ) : (
          <div className="max-h-[400px] overflow-y-auto rounded-2xl border border-white/10">
            <table className="w-full text-sm text-slate-300">
              <thead>
                <tr className="sticky top-0 border-b border-white/10 bg-slate-900/95 text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Check-in</th>
                  <th className="px-4 py-3 text-left">Check-out</th>
                  <th className="px-4 py-3 text-right">Duration</th>
                </tr>
              </thead>
              <tbody>
                {trainer.logs.map((log) => (
                  <tr key={log.id} className="border-b border-white/5 transition hover:bg-white/5">
                    <td className="px-4 py-3 font-medium text-white">{log.date}</td>
                    <td className="px-4 py-3">{log.check_in}</td>
                    <td className="px-4 py-3">
                      {log.check_out ? (
                        log.check_out
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
                          Open session
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {log.duration_hours != null ? (
                        <span className="font-medium text-emerald-300">{log.duration_hours}h</span>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ScrollableSection>
  );
}
