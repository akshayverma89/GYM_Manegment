import { useEffect, useState } from "react";
import AppShell from "../components/AppShell";
import Panel from "../components/Panel";
import StatCard from "../components/StatCard";
import api from "../api/client";
import { useAuth } from "../providers/AuthProvider";
import { getMembershipPlanLabel } from "../features/owner/membershipPlans";

export default function TrainerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const dashboard = await api.get("/dashboard/trainer");
        setData(dashboard.data);
      } catch (err) {
        setError(err.response?.data?.detail || "Unable to load trainer dashboard");
      }
    };
    load();
  }, []);

  return (
    <AppShell title="Trainer Dashboard" subtitle="Track assigned members, attendance flow, and workout engagement.">
      {error ? <p className="mb-4 text-sm text-rose-300">{error}</p> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <StatCard label="Assigned Members" value={data?.assignedMembers?.length ?? 0} />
        <StatCard label="Attendance Records" value={data?.attendanceCount ?? 0} accent="from-sky-500/20 to-slate-700/10" />
      </div>
      <div className="mt-6 grid gap-6">
        <Panel title={`Members assigned to ${user?.name ?? "trainer"}`}>
          <div className="space-y-3">
            {(data?.assignedMembers ?? []).map((member) => (
              <div key={member.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-medium text-white">{member.name}</h3>
                    <p className="text-sm text-slate-400">{member.phone}</p>
                  </div>
                  <div className="text-right text-sm text-slate-300">
                    <p>{getMembershipPlanLabel(member.plan)}</p>
                    <p>Ends {member.end_date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
