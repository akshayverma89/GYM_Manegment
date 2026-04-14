import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import Panel from "../components/Panel";
import StatCard from "../components/StatCard";
import api from "../api/client";
import { getMembershipPlanLabel } from "../features/owner/membershipPlans";

export default function MemberDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const dashboard = await api.get("/dashboard/member");
        setData(dashboard.data);
      } catch (err) {
        setError(err.response?.data?.detail || "Unable to load member dashboard");
      }
    };
    load();
  }, []);

  return (
    <AppShell title="Member Dashboard" subtitle="View your membership timeline, attendance history, and workout logs.">
      {error ? <p className="mb-4 text-sm text-rose-300">{error}</p> : null}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Plan" value={data?.membership?.plan ? getMembershipPlanLabel(data.membership.plan) : "-"} />
        <StatCard label="Expiry Date" value={data?.membership?.end_date ?? "-"} accent="from-fuchsia-500/20 to-slate-700/10" />
        <StatCard label="Visits" value={data?.attendanceHistory?.length ?? 0} accent="from-sky-500/20 to-slate-700/10" />
      </div>
      <div className="mt-6">
        <Panel title="Attendance History">
          <div className="space-y-3">
            {(data?.attendanceHistory ?? []).map((entry) => (
              <div key={entry.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-medium text-white">Check-in: {entry.check_in}</p>
                    <p className="text-sm text-slate-400">Check-out: {entry.check_out || "Still active"}</p>
                  </div>
                  <p className="max-w-xl text-sm text-slate-300">{entry.workout_log || "Workout log added at check-out."}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
