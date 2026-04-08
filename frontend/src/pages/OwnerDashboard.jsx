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
  YAxis
} from "recharts";
import AppShell from "../components/AppShell";
import Panel from "../components/Panel";
import StatCard from "../components/StatCard";
import api from "../api/client";

const churnColors = ["#f97316", "#334155"];

const initialMemberForm = {
  name: "",
  phone: "",
  email: "",
  password: "",
  plan: "monthly",
  start_date: "",
  end_date: "",
  trainer_id: ""
};

const initialRenewForm = {
  phone: "",
  plan: "monthly",
  start_date: "",
  end_date: "",
  trainer_id: ""
};

const initialTrainerForm = {
  name: "",
  phone: "",
  email: "",
  password: ""
};

const initialInvestmentForm = {
  amount: "",
  description: "",
  date: ""
};

function Input({ label, ...props }) {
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

function Select({ label, children, ...props }) {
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

function ActionButton({ children, ...props }) {
  return (
    <button
      {...props}
      className="rounded-2xl bg-amber-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  );
}

function EmptyState({ message }) {
  return <p className="py-8 text-center text-sm text-slate-500">{message}</p>;
}

function ScrollableSection({ children, className = "" }) {
  return <div className={`max-h-[400px] overflow-y-auto pr-2 ${className}`.trim()}>{children}</div>;
}

/* ─── Trainer Analytics Sub-Components ─── */

function TrainerCard({ trainer, isSelected, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-2xl border p-4 text-sm transition hover:border-amber-400/40 ${
        isSelected
          ? "border-amber-400/60 bg-amber-500/10"
          : "border-white/10 bg-white/5"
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

function TrainerDetailView({ trainer }) {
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
        <div className="rounded-2xl bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-400/20 p-3 text-center">
          <p className="text-2xl font-bold text-amber-300">{trainer.total_days}</p>
          <p className="text-xs text-slate-400">Days Present</p>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-cyan-500/10 to-transparent border border-cyan-400/20 p-3 text-center">
          <p className="text-2xl font-bold text-cyan-300">{trainer.total_hours}h</p>
          <p className="text-xs text-slate-400">Total Hours</p>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-fuchsia-500/10 to-transparent border border-fuchsia-400/20 p-3 text-center">
          <p className="text-2xl font-bold text-fuchsia-300">
            {trainer.total_days > 0 ? (trainer.total_hours / trainer.total_days).toFixed(1) : 0}h
          </p>
          <p className="text-xs text-slate-400">Avg / Day</p>
        </div>
      </div>

      {trainer.logs.length === 0 ? (
        <p className="py-4 text-center text-sm text-slate-500">No attendance logs for this period</p>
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
                      <span className="text-slate-500">—</span>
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

/* ─── Main Dashboard ─── */

export default function OwnerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [qr, setQr] = useState(null);
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [revenue, setRevenue] = useState([]);
  const [expiring, setExpiring] = useState([]);
  const [memberForm, setMemberForm] = useState(initialMemberForm);
  const [renewForm, setRenewForm] = useState(initialRenewForm);
  const [trainerForm, setTrainerForm] = useState(initialTrainerForm);
  const [investmentForm, setInvestmentForm] = useState(initialInvestmentForm);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [churnMonthFilter, setChurnMonthFilter] = useState("default");
  const [churnYearFilter, setChurnYearFilter] = useState("default");

  // Trainer Analytics state
  const [activeTab, setActiveTab] = useState("members"); // "members" | "trainers"
  const [trainerAttendance, setTrainerAttendance] = useState([]);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [loadingTrainerAtt, setLoadingTrainerAtt] = useState(false);
  const dashboardRequestId = useRef(0);
  const trainerAttendanceRequestId = useRef(0);

  const clearFilteredState = () => {
    setDashboard(null);
    setAttendance([]);
    setInvestments([]);
    setRevenue([]);
  };

  const loadDashboardData = async () => {
    const requestId = ++dashboardRequestId.current;
    clearFilteredState();
    const params = { month, year };
    const [
      dashboardRes,
      qrRes,
      membersRes,
      trainersRes,
      attendanceRes,
      investmentsRes,
      revenueRes,
      expiringRes
    ] = await Promise.all([
      api.get("/dashboard/owner", { params }),
      api.get("/qr/common"),
      api.get("/members"),
      api.get("/trainers"),
      api.get("/attendance", { params }),
      api.get("/finance/investments", { params }),
      api.get("/finance/revenue", { params }),
      api.get("/members/meta/expiring?days=7")
    ]);

    if (requestId !== dashboardRequestId.current) {
      return;
    }

    setDashboard(dashboardRes.data);
    setQr(qrRes.data);
    setMembers(membersRes.data);
    setTrainers(trainersRes.data);
    setAttendance(attendanceRes.data);
    setInvestments(investmentsRes.data);
    setRevenue(revenueRes.data);
    setExpiring(expiringRes.data.items);
  };

  const loadTrainerAttendance = async () => {
    const requestId = ++trainerAttendanceRequestId.current;
    setLoadingTrainerAtt(true);
    setTrainerAttendance([]);
    setSelectedTrainer(null);
    try {
      const res = await api.get("/trainers/attendance", { params: { month, year } });
      if (requestId !== trainerAttendanceRequestId.current) {
        return;
      }
      setTrainerAttendance(res.data);
    } catch {
      setTrainerAttendance([]);
    } finally {
      setLoadingTrainerAtt(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        await loadDashboardData();
      } catch (err) {
        clearFilteredState();
        setError(err.response?.data?.detail || "Unable to load dashboard");
      }
    };
    load();
  }, [month, year]);

  // Load trainer attendance when tab switches or month/year changes
  useEffect(() => {
    if (activeTab === "trainers") {
      loadTrainerAttendance();
    }
  }, [activeTab, month, year]);

  const trainerOptions = trainers.map((trainer) => ({
    value: String(trainer.user.id),
    label: `${trainer.user.name} (${trainer.user.phone})`
  }));

  const submitWithRefresh = async (key, request, onSuccess) => {
    setBusy(key);
    setError("");
    setStatus("");
    try {
      await request();
      await loadDashboardData();
      if (activeTab === "trainers") await loadTrainerAttendance();
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.detail || "Request failed");
    } finally {
      setBusy("");
    }
  };

  const handleAddMember = async (event) => {
    event.preventDefault();
    await submitWithRefresh(
      "member",
      () =>
        api.post("/members", {
          ...memberForm,
          trainer_id: memberForm.trainer_id ? Number(memberForm.trainer_id) : null
        }),
      () => {
        setMemberForm(initialMemberForm);
        setStatus("Member created and invoice triggered.");
      }
    );
  };

  const handleRenewMember = async (event) => {
    event.preventDefault();
    await submitWithRefresh(
      "renew",
      () =>
        api.post("/members/renew", {
          ...renewForm,
          trainer_id: renewForm.trainer_id ? Number(renewForm.trainer_id) : null
        }),
      () => {
        setRenewForm(initialRenewForm);
        setStatus("Membership renewed and invoice triggered.");
      }
    );
  };

  const handleAddTrainer = async (event) => {
    event.preventDefault();
    await submitWithRefresh("trainer", () => api.post("/trainers", trainerForm), () => {
      setTrainerForm(initialTrainerForm);
      setStatus("Trainer added successfully.");
    });
  };

  const handleAddInvestment = async (event) => {
    event.preventDefault();
    await submitWithRefresh(
      "investment",
      () => api.post("/finance/investments", { ...investmentForm, amount: Number(investmentForm.amount) }),
      () => {
        setInvestmentForm(initialInvestmentForm);
        setStatus("Investment logged successfully.");
      }
    );
  };

  const handleDeleteMember = async (memberId) => {
    if (!window.confirm("Are you sure you want to delete this member?")) return;
    await submitWithRefresh("deleteMember", () => api.delete(`/members/${memberId}`), () => {
      setStatus("Member deleted successfully.");
    });
  };

  const handleDeleteTrainer = async (trainerId) => {
    if (!window.confirm("Are you sure you want to delete this trainer?")) return;
    await submitWithRefresh("deleteTrainer", () => api.delete(`/trainers/${trainerId}`), () => {
      setStatus("Trainer deleted successfully.");
    });
  };

  const overview = dashboard?.overview;
  const report = dashboard?.report;

  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const revenueChartMonths = [
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec"
  ];
  const churnMonthValue = churnMonthFilter === "default" ? String(month) : churnMonthFilter;
  const churnYearValue = churnYearFilter === "default" ? String(year) : String(churnYearFilter);
  const effectiveChurnMonth = churnMonthFilter === "default"
    ? month
    : churnMonthFilter === "all"
      ? null
      : Number(churnMonthFilter);
  const effectiveChurnYear =
    churnYearFilter === "default" ? year : Number(churnYearFilter);
  const churnYearOptions = Array.from(
    new Set([
      year,
      ...members
        .map((member) => Number(String(member.end_date).slice(0, 4)))
        .filter((value) => Number.isFinite(value))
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
      value: churnMembers.filter((member) => new Date(`${member.end_date}T00:00:00`) >= new Date()).length
    },
    {
      name: "Expired",
      value: churnMembers.filter((member) => new Date(`${member.end_date}T00:00:00`) < new Date()).length
    }
  ];
  const profitTrend = (dashboard?.charts?.profitTrend ?? []).map(item => ({
    ...item,
    monthName: monthNames[item.month - 1]
  }));
  const revenueBars = revenueChartMonths.map((monthName, index) => {
    const found = (dashboard?.charts?.revenueBars ?? []).find((item) => item.month === index + 1);
    return {
      month: monthName,
      revenue: found ? found.revenue : 0
    };
  });

  return (
    <AppShell title="Owner Dashboard" subtitle="Run memberships, staff, attendance, finance, and renewal alerts from one place.">
      {status ? <p className="mb-4 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{status}</p> : null}
      {error ? <p className="mb-4 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p> : null}

      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-3xl border border-white/10 bg-slate-950/50 p-4 shadow-panel">
        <span className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">Filter</span>
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-2.5 text-sm text-white outline-none transition focus:border-amber-400"
        >
          {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m, i) => (
            <option key={i + 1} value={i + 1}>{m}</option>
          ))}
        </select>
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-2.5 text-sm text-white outline-none transition focus:border-amber-400"
        >
          {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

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

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_1fr_1fr]">
          <div className="col-span-1">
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
          </div>

          <div className="col-span-1 flex items-center justify-center">
            <Panel
              title="Member Churn"
              action={
                <div className="flex items-center gap-2">
                  <select
                    value={churnMonthValue}
                    onChange={(e) => setChurnMonthFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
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
                    onChange={(e) => setChurnYearFilter(Number(e.target.value))}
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
                  <>
                    <div className="flex w-full flex-1 items-center justify-center">
                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie data={churnChartData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={82}>
                            {churnChartData.map((_, index) => (
                              <Cell key={index} fill={churnColors[index % churnColors.length]} />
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
                  </>
                )}
              </div>
            </Panel>
          </div>

          <div className="col-span-1 flex items-center justify-center">
            <Panel title="Common Check-In QR">
              <div className="flex h-[320px] w-full flex-col items-center justify-between">
                <div className="flex w-full flex-1 items-center justify-center">
                  {qr?.image_base64 ? (
                    <img
                      src={qr.image_base64}
                      alt="Gym QR"
                      className="mx-auto h-[200px] w-[200px] object-contain rounded-2xl bg-white p-4"
                    />
                  ) : (
                    <div className="text-center text-sm text-slate-500">QR unavailable</div>
                  )}
                </div>
                <p className="mt-2 max-w-[220px] break-words text-center text-sm text-slate-400 opacity-70">
                  {qr?.url}
                </p>
              </div>
            </Panel>
          </div>
        </div>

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
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Add Member">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleAddMember}>
            <Input label="Name" value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} required />
            <Input label="Phone" value={memberForm.phone} onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })} required />
            <Input label="Email" type="email" value={memberForm.email} onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} required />
            <Input label="Password" type="password" value={memberForm.password} onChange={(e) => setMemberForm({ ...memberForm, password: e.target.value })} required />
            <Select label="Plan" value={memberForm.plan} onChange={(e) => setMemberForm({ ...memberForm, plan: e.target.value })}>
              <option value="monthly">Monthly (Rs. 500)</option>
              <option value="annual">Annual (Rs. 5500)</option>
            </Select>
            <Select label="Assign Trainer" value={memberForm.trainer_id} onChange={(e) => setMemberForm({ ...memberForm, trainer_id: e.target.value })}>
              <option value="">No trainer</option>
              {trainerOptions.map((trainer) => (
                <option key={trainer.value} value={trainer.value}>
                  {trainer.label}
                </option>
              ))}
            </Select>
            <Input label="Start Date" type="date" value={memberForm.start_date} onChange={(e) => setMemberForm({ ...memberForm, start_date: e.target.value })} required />
            <Input label="End Date" type="date" value={memberForm.end_date} onChange={(e) => setMemberForm({ ...memberForm, end_date: e.target.value })} required />
            <div className="md:col-span-2">
              <ActionButton type="submit" disabled={busy === "member"}>
                {busy === "member" ? "Adding member..." : "Create Member"}
              </ActionButton>
            </div>
          </form>
        </Panel>

        <Panel title="Renew Membership">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleRenewMember}>
            <Input label="Member Phone" value={renewForm.phone} onChange={(e) => setRenewForm({ ...renewForm, phone: e.target.value })} required />
            <Select label="Plan" value={renewForm.plan} onChange={(e) => setRenewForm({ ...renewForm, plan: e.target.value })}>
              <option value="monthly">Monthly (Rs. 500)</option>
              <option value="annual">Annual (Rs. 5500)</option>
            </Select>
            <Input label="Start Date" type="date" value={renewForm.start_date} onChange={(e) => setRenewForm({ ...renewForm, start_date: e.target.value })} required />
            <Input label="End Date" type="date" value={renewForm.end_date} onChange={(e) => setRenewForm({ ...renewForm, end_date: e.target.value })} required />
            <Select label="Assign Trainer" value={renewForm.trainer_id} onChange={(e) => setRenewForm({ ...renewForm, trainer_id: e.target.value })}>
              <option value="">Keep current trainer</option>
              {trainerOptions.map((trainer) => (
                <option key={trainer.value} value={trainer.value}>
                  {trainer.label}
                </option>
              ))}
            </Select>
            <div className="md:col-span-2">
              <ActionButton type="submit" disabled={busy === "renew"}>
                {busy === "renew" ? "Renewing..." : "Renew Membership"}
              </ActionButton>
            </div>
          </form>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Add Trainer">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleAddTrainer}>
            <Input label="Name" value={trainerForm.name} onChange={(e) => setTrainerForm({ ...trainerForm, name: e.target.value })} required />
            <Input label="Phone" value={trainerForm.phone} onChange={(e) => setTrainerForm({ ...trainerForm, phone: e.target.value })} required />
            <Input label="Email" type="email" value={trainerForm.email} onChange={(e) => setTrainerForm({ ...trainerForm, email: e.target.value })} required />
            <Input label="Password" type="password" value={trainerForm.password} onChange={(e) => setTrainerForm({ ...trainerForm, password: e.target.value })} required />
            <div className="md:col-span-2">
              <ActionButton type="submit" disabled={busy === "trainer"}>
                {busy === "trainer" ? "Adding trainer..." : "Create Trainer"}
              </ActionButton>
            </div>
          </form>
        </Panel>

        <Panel title="Finance">
          <form className="grid gap-4" onSubmit={handleAddInvestment}>
            <Input label="Investment Amount" type="number" min="1" value={investmentForm.amount} onChange={(e) => setInvestmentForm({ ...investmentForm, amount: e.target.value })} required />
            <Input label="Description" value={investmentForm.description} onChange={(e) => setInvestmentForm({ ...investmentForm, description: e.target.value })} required />
            <Input label="Investment Date" type="date" value={investmentForm.date} onChange={(e) => setInvestmentForm({ ...investmentForm, date: e.target.value })} required />
            <ActionButton type="submit" disabled={busy === "investment"}>
              {busy === "investment" ? "Saving..." : "Add Investment"}
            </ActionButton>
          </form>
        </Panel>
      </div>

      {/* ─── Tab Switcher: Members | Trainers ─── */}
      <div className="mt-6 mb-4 flex gap-2 rounded-2xl bg-slate-900/50 p-2 border border-white/10">
        <button
          type="button"
          onClick={() => setActiveTab("members")}
          className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition ${
            activeTab === "members"
              ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25"
              : "text-slate-400 hover:text-white hover:bg-white/5"
          }`}
        >
          👥 Members
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("trainers")}
          className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition ${
            activeTab === "trainers"
              ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25"
              : "text-slate-400 hover:text-white hover:bg-white/5"
          }`}
        >
          🏋️ Trainer Analytics
        </button>
      </div>

      {activeTab === "members" ? (
        <>
          <div className="grid gap-6 xl:grid-cols-2">
            <Panel title="Members">
              <ScrollableSection>
                {members.length === 0 ? (
                  <EmptyState message="No members found" />
                ) : (
                  <div className="space-y-3">
                    {members.map((member) => (
                      <div key={member.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-white">{member.user.name}</p>
                            <p>{member.user.phone} | {member.user.email}</p>
                            <p className="mt-1 capitalize">Plan: {member.plan}</p>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <p>Ends {member.end_date}</p>
                            <p className="text-amber-300">Rs. {member.plan_price}</p>
                            <button
                              onClick={() => handleDeleteMember(member.id)}
                              className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollableSection>
            </Panel>

            <Panel title="Trainers">
              <ScrollableSection>
                {trainers.length === 0 ? (
                  <EmptyState message="No trainers found" />
                ) : (
                  <div className="space-y-3">
                    {trainers.map((trainer) => (
                      <div key={trainer.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-white">{trainer.user.name}</p>
                            <p>{trainer.user.phone}</p>
                            <p>{trainer.user.email}</p>
                          </div>
                          <button
                            onClick={() => handleDeleteTrainer(trainer.id)}
                            className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollableSection>
            </Panel>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            <Panel title="Attendance Monitoring">
              <ScrollableSection>
                {attendance.length === 0 ? (
                  <EmptyState message="No attendance logs for this period" />
                ) : (
                  <div className="space-y-3">
                    {attendance.map((entry) => (
                      <div key={entry.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                        <div className="flex items-center justify-between">
                          <p className="text-white">User #{entry.user_id}</p>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            entry.role === "trainer"
                              ? "bg-cyan-500/15 text-cyan-300"
                              : "bg-fuchsia-500/15 text-fuchsia-300"
                          }`}>
                            {entry.role || "member"}
                          </span>
                        </div>
                        <p>Check-in: {new Date(entry.check_in).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p>
                        <p>Check-out: {entry.check_out ? new Date(entry.check_out).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "Open session"}</p>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollableSection>
            </Panel>

            <Panel title="Expiring Memberships">
              <div className="space-y-3">
                {expiring.map((item) => (
                  <div key={`${item.phone}-${item.end_date}`} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                    <p className="font-semibold text-white">{item.name}</p>
                    <p>{item.phone}</p>
                    <p>Ends {item.end_date}</p>
                    <p className={item.status === "expired" ? "text-rose-300" : "text-amber-300"}>{item.status}</p>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Latest Finance Entries">
              <ScrollableSection>
                <div className="space-y-4 text-sm text-slate-300">
                  <div>
                    <p className="mb-2 font-semibold text-white">Revenue</p>
                    <div className="space-y-2">
                      {revenue.length === 0 ? (
                        <EmptyState message="No revenue entries for this period" />
                      ) : (
                        revenue.map((item) => (
                          <div key={`revenue-${item.id}`} className="rounded-2xl bg-white/5 px-4 py-3">
                            <p>Rs. {item.amount}</p>
                            <p className="text-slate-400">{item.date}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 font-semibold text-white">Investments</p>
                    <div className="space-y-2">
                      {investments.length === 0 ? (
                        <EmptyState message="No investment entries for this period" />
                      ) : (
                        investments.map((item) => (
                          <div key={`investment-${item.id}`} className="rounded-2xl bg-white/5 px-4 py-3">
                            <p>Rs. {item.amount}</p>
                            <p>{item.description}</p>
                            <p className="text-slate-400">{item.date}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </ScrollableSection>
            </Panel>
          </div>
        </>
      ) : (
        /* ─── Trainer Analytics Tab ─── */
        <div className="grid gap-6 xl:grid-cols-[0.4fr_0.6fr]">
          <Panel title="Trainer List">
            {loadingTrainerAtt ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
              </div>
            ) : trainerAttendance.length === 0 ? (
              <EmptyState message="No trainers found" />
            ) : (
              <ScrollableSection>
                <div className="space-y-3">
                  {trainerAttendance.map((t) => (
                    <TrainerCard
                      key={t.trainer_id}
                      trainer={t}
                      isSelected={selectedTrainer?.trainer_id === t.trainer_id}
                      onClick={() => setSelectedTrainer(t)}
                    />
                  ))}
                </div>
              </ScrollableSection>
            )}
          </Panel>

          <Panel title={selectedTrainer ? `${selectedTrainer.name} — Attendance` : "Trainer Attendance Details"}>
            <TrainerDetailView trainer={selectedTrainer} />
          </Panel>
        </div>
      )}
    </AppShell>
  );
}
