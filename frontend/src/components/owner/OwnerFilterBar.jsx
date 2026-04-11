import { monthNames, yearOptions } from "../../features/owner/constants";

export default function OwnerFilterBar({ month, year, onMonthChange, onYearChange, label = "Filter" }) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-4 rounded-3xl border border-white/10 bg-slate-950/50 p-4 shadow-panel">
      <span className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">{label}</span>
      <select
        value={month}
        onChange={(event) => onMonthChange(Number(event.target.value))}
        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-2.5 text-sm text-white outline-none transition focus:border-amber-400"
      >
        {monthNames.map((monthName, index) => (
          <option key={monthName} value={index + 1}>
            {monthName}
          </option>
        ))}
      </select>
      <select
        value={year}
        onChange={(event) => onYearChange(Number(event.target.value))}
        className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-2.5 text-sm text-white outline-none transition focus:border-amber-400"
      >
        {yearOptions.map((optionYear) => (
          <option key={optionYear} value={optionYear}>
            {optionYear}
          </option>
        ))}
      </select>
    </div>
  );
}
