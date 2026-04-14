import { useEffect, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../../api/client";
import Panel from "../../components/Panel";
import StatCard from "../../components/StatCard";
import OwnerFilterBar from "../../components/owner/OwnerFilterBar";
import { ActionButton, FeedbackBanner, Input } from "../../components/owner/OwnerPrimitives";
import { monthNames } from "../../features/owner/constants";
import { getOwnerPhone, saveOwnerPhone } from "../../features/owner/invoiceMessaging";
import { useOwnerPeriodFilters } from "../../hooks/useOwnerPeriodFilters";

const churnColors = ["#f97316", "#334155"];

export default function DashboardPage() {
  const { month, year, setMonth, setYear } = useOwnerPeriodFilters();
  const [dashboard, setDashboard] = useState(null);
  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");
  const [ownerPhone, setOwnerPhone] = useState(() => getOwnerPhone());
  const [settingsStatus, setSettingsStatus] = useState("");
  const [settingsError, setSettingsError] = useState("");
  const [churnMonthFilter, setChurnMonthFilter] = useState("default");
  const [churnYearFilter, setChurnYearFilter] = useState("default");
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;

    const load = async () => {
      try {
        setError("");
        const [dashboardRes, membersRes] = await Promise.all([
          api.get("/dashboard/owner", { params: { month, year } }),
          api.get("/members"),
        ]);

        if (requestId !== requestIdRef.current) {
          return;
        }

        setDashboard(dashboardRes.data);
        setMembers(membersRes.data);
      } catch (err) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        setDashboard(null);
        setMembers([]);
        setError(err.response?.data?.detail || "Unable to load dashboard");
      }
    };

    load();
  }, [month, year]);

  const overview = dashboard?.overview;
  const profitTrend = (dashboard?.charts?.profitTrend ?? []).map((item) => ({
    ...item,
    monthName: monthNames[item.month - 1],
  }));
  const revenueBars = monthNames.map((monthName, index) => {
    const found = (dashboard?.charts?.revenueBars ?? []).find((item) => item.month === index + 1);
    return {
      month: monthName,
      revenue: found ? found.revenue : 0,
    };
  });

  const churnMonthValue = churnMonthFilter === "default" ? String(month) : String(churnMonthFilter);
  const churnYearValue = churnYearFilter === "default" ? String(year) : String(churnYearFilter);
  const effectiveChurnMonth =
    churnMonthFilter === "default" ? month : churnMonthFilter === "all" ? null : Number(churnMonthFilter);
  const effectiveChurnYear = churnYearFilter === "default" ? year : Number(churnYearFilter);
  const churnYearOptions = Array.from(
    new Set([
      year,
      ...members
        .map((member) => Number(String(member.end_date).slice(0, 4)))
        .filter((value) => Number.isFinite(value)),
    ])
  ).sort((left, right) => right - left);
  const churnMembers = members.filter((member) => {
    const endDate = new Date(`${member.end_date}T00:00:00`);
    if (Number.isNaN(endDate.getTime())) {
      return false;
    }
    if (endDate.getFullYear() !== effectiveChurnYear) {
      return false;
    }
    if (effectiveChurnMonth !== null && endDate.getMonth() + 1 !== effectiveChurnMonth) {
      return false;
    }
    return true;
  });
  const churnChartData = [
    {
      name: "Active",
      value: churnMembers.filter((member) => new Date(`${member.end_date}T00:00:00`) >= new Date()).length,
    },
    {
      name: "Expired",
      value: churnMembers.filter((member) => new Date(`${member.end_date}T00:00:00`) < new Date()).length,
    },
  ];

  const handleSaveOwnerPhone = (event) => {
    event.preventDefault();
    setSettingsStatus("");
    setSettingsError("");

    if (!ownerPhone.trim()) {
      setSettingsError("Please enter the owner phone number before saving.");
      return;
    }

    saveOwnerPhone(ownerPhone);
    setSettingsStatus("Owner phone number saved for invoice sharing.");
  };

  return (
    <>
      {error ? <div className="mb-4"><FeedbackBanner tone="error">{error}</FeedbackBanner></div> : null}

      <OwnerFilterBar month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Revenue" value={`Rs. ${overview?.revenue ?? 0}`} />
        <StatCard label="Investment" value={`Rs. ${overview?.investment ?? 0}`} accent="from-sky-500/20 to-slate-700/10" />
        <StatCard label="Profit" value={`Rs. ${overview?.profit ?? 0}`} accent="from-emerald-500/20 to-slate-700/10" />
        <StatCard label="Active Members" value={overview?.active_members ?? 0} accent="from-fuchsia-500/20 to-slate-700/10" />
        <StatCard label="Attendance" value={overview?.attendance_count ?? 0} accent="from-cyan-500/20 to-slate-700/10" />
      </div>

      <div className="mt-6 grid gap-6">
        <Panel title="Profit Trend">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={profitTrend}>
                <XAxis dataKey="monthName" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Line type="monotone" dataKey="profit" stroke="#f97316" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_1fr]">
          <Panel title="Revenue Bars">
            <div className="flex min-h-[340px] items-center">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={revenueBars} barCategoryGap="28%" barGap={6}>
                  <XAxis dataKey="month" stroke="#94a3b8" interval={0} angle={-30} textAnchor="end" height={60} />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#fb923c" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel
            title="Member Churn"
            action={
              <div className="flex items-center gap-2">
                <select
                  value={churnMonthValue}
                  onChange={(event) => setChurnMonthFilter(event.target.value === "all" ? "all" : Number(event.target.value))}
                  className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs text-white outline-none transition focus:border-amber-400"
                >
                  <option value="all">All</option>
                  {monthNames.map((monthName, index) => (
                    <option key={monthName} value={index + 1}>
                      {monthName}
                    </option>
                  ))}
                </select>
                <select
                  value={churnYearValue}
                  onChange={(event) => setChurnYearFilter(Number(event.target.value))}
                  className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-xs text-white outline-none transition focus:border-amber-400"
                >
                  {churnYearOptions.map((optionYear) => (
                    <option key={optionYear} value={optionYear}>
                      {optionYear}
                    </option>
                  ))}
                </select>
              </div>
            }
          >
            <div className="flex h-[320px] w-full flex-col items-center justify-between">
              {churnChartData.every((item) => item.value === 0) ? (
                <div className="flex w-full flex-1 items-center justify-center text-center text-sm text-gray-400">
                  No churn data for this period
                </div>
              ) : (
                <div className="flex w-full flex-1 items-center justify-center">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={churnChartData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={82}>
                        {churnChartData.map((item, index) => (
                          <Cell key={item.name} fill={churnColors[index % churnColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend
                        verticalAlign="bottom"
                        align="center"
                        iconType="circle"
                        wrapperStyle={{ paddingTop: 8, fontSize: "12px" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </Panel>
        </div>

        <Panel title="Invoice Messaging Settings">
          <div className="space-y-4">
            <p className="text-sm text-slate-400">
              Save the owner phone number here so invoice messages can open in WhatsApp or SMS after member creation and renewal.
            </p>
            {settingsStatus ? <FeedbackBanner>{settingsStatus}</FeedbackBanner> : null}
            {settingsError ? <FeedbackBanner tone="error">{settingsError}</FeedbackBanner> : null}
            <form className="grid gap-4 md:grid-cols-[1fr_auto]" onSubmit={handleSaveOwnerPhone}>
              <Input
                label="Owner Phone Number"
                value={ownerPhone}
                onChange={(event) => setOwnerPhone(event.target.value)}
                placeholder="Enter owner phone number"
                required
              />
              <div className="md:self-end">
                <ActionButton type="submit">Save Number</ActionButton>
              </div>
            </form>
          </div>
        </Panel>
      </div>
    </>
  );
}
