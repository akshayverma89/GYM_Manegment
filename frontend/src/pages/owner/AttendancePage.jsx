import { useEffect, useRef, useState } from "react";
import api from "../../api/client";
import Panel from "../../components/Panel";
import OwnerFilterBar from "../../components/owner/OwnerFilterBar";
import { EmptyState, FeedbackBanner, ScrollableSection } from "../../components/owner/OwnerPrimitives";
import { useOwnerPeriodFilters } from "../../hooks/useOwnerPeriodFilters";

export default function AttendancePage() {
  const { month, year, setMonth, setYear } = useOwnerPeriodFilters();
  const [attendance, setAttendance] = useState([]);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;

    const load = async () => {
      try {
        setError("");
        const response = await api.get("/attendance", { params: { month, year } });

        if (requestId !== requestIdRef.current) {
          return;
        }

        setAttendance(response.data);
      } catch (err) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        setAttendance([]);
        setError(err.response?.data?.detail || "Unable to load attendance");
      }
    };

    load();
  }, [month, year]);

  return (
    <>
      {error ? <div className="mb-4"><FeedbackBanner tone="error">{error}</FeedbackBanner></div> : null}

      <OwnerFilterBar month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />

      <Panel title="Attendance Monitoring">
        <ScrollableSection className="max-h-[720px]">
          {attendance.length === 0 ? (
            <EmptyState message="No attendance logs for this period" />
          ) : (
            <div className="space-y-3">
              {attendance.map((entry) => (
                <div key={entry.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                  <div className="flex items-center justify-between">
                    <p className="text-white">User #{entry.user_id}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        entry.role === "trainer" ? "bg-cyan-500/15 text-cyan-300" : "bg-fuchsia-500/15 text-fuchsia-300"
                      }`}
                    >
                      {entry.role || "member"}
                    </span>
                  </div>
                  <p>Check-in: {new Date(entry.check_in).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p>
                  <p>
                    Check-out:{" "}
                    {entry.check_out
                      ? new Date(entry.check_out).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
                      : "Open session"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </ScrollableSection>
      </Panel>
    </>
  );
}
