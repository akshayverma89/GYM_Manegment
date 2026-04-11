import { useEffect, useRef, useState } from "react";
import api from "../../api/client";
import Panel from "../../components/Panel";
import OwnerFilterBar from "../../components/owner/OwnerFilterBar";
import { FeedbackBanner } from "../../components/owner/OwnerPrimitives";
import { useOwnerPeriodFilters } from "../../hooks/useOwnerPeriodFilters";

export default function ReportsPage() {
  const { month, year, setMonth, setYear } = useOwnerPeriodFilters();
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;

    const load = async () => {
      try {
        setError("");
        const response = await api.get("/dashboard/reports", { params: { month, year } });

        if (requestId !== requestIdRef.current) {
          return;
        }

        setReport(response.data);
      } catch (err) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        setReport(null);
        setError(err.response?.data?.detail || "Unable to load reports");
      }
    };

    load();
  }, [month, year]);

  return (
    <>
      {error ? <div className="mb-4"><FeedbackBanner tone="error">{error}</FeedbackBanner></div> : null}

      <OwnerFilterBar month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />

      <Panel title="Monthly Report">
        <div className="space-y-4 text-sm text-slate-300">
          <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
            <span>Active members</span>
            <strong className="text-white">{report?.active_members ?? 0}</strong>
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
            <span>Attendance</span>
            <strong className="text-white">{report?.attendance ?? 0}</strong>
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
            <span>Revenue</span>
            <strong className="text-white">Rs. {report?.revenue ?? 0}</strong>
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
            <span>Investment</span>
            <strong className="text-white">Rs. {report?.investment ?? 0}</strong>
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
            <span>Profit</span>
            <strong className="text-white">Rs. {report?.profit ?? 0}</strong>
          </div>
        </div>
      </Panel>
    </>
  );
}
