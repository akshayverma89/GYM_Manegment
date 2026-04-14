import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../api/client";
import Panel from "../../components/Panel";
import OwnerFilterBar from "../../components/owner/OwnerFilterBar";
import { EmptyState, FeedbackBanner, ScrollableSection } from "../../components/owner/OwnerPrimitives";
import { useOwnerPeriodFilters } from "../../hooks/useOwnerPeriodFilters";

function formatAttendanceTime(value) {
  if (!value) {
    return "Open session";
  }

  return new Date(value).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
}

function formatAttendanceDuration(checkIn, checkOut) {
  if (!checkIn || !checkOut) {
    return "In progress";
  }

  const durationMs = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  if (Number.isNaN(durationMs) || durationMs <= 0) {
    return "N/A";
  }

  const totalMinutes = Math.floor(durationMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}m`;
  }

  if (minutes === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${minutes}m`;
}

function AttendanceCard({ entry }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold text-white">{entry.displayName}</p>
          <p className="text-slate-400">{entry.displayPhone}</p>
        </div>
        <span
          className={`w-fit rounded-full px-2 py-0.5 text-xs font-medium ${
            entry.role === "trainer" ? "bg-cyan-500/15 text-cyan-300" : "bg-fuchsia-500/15 text-fuchsia-300"
          }`}
        >
          {entry.role || "member"}
        </span>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl bg-slate-950/50 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Check-in</p>
          <p className="mt-1 text-white">{formatAttendanceTime(entry.check_in)}</p>
        </div>
        <div className="rounded-2xl bg-slate-950/50 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Check-out</p>
          <p className="mt-1 text-white">{formatAttendanceTime(entry.check_out)}</p>
        </div>
        <div className="rounded-2xl bg-slate-950/50 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Duration</p>
          <p className="mt-1 text-white">{formatAttendanceDuration(entry.check_in, entry.check_out)}</p>
        </div>
        <div className="rounded-2xl bg-slate-950/50 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Workout</p>
          <p className="mt-1 text-white">{entry.workout_log?.trim() ? entry.workout_log : "Not provided"}</p>
        </div>
      </div>
    </div>
  );
}

function AttendanceSection({ title, items, emptyMessage }) {
  return (
    <Panel title={`${title} (${items.length})`}>
      <ScrollableSection className="max-h-[620px]">
        {items.length === 0 ? (
          <EmptyState message={emptyMessage} />
        ) : (
          <div className="space-y-3">
            {items.map((entry) => (
              <AttendanceCard key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </ScrollableSection>
    </Panel>
  );
}

export default function AttendancePage() {
  const { month, year, setMonth, setYear } = useOwnerPeriodFilters();
  const [attendance, setAttendance] = useState([]);
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;

    const load = async () => {
      try {
        setError("");
        const [attendanceResult, membersResult, trainersResult] = await Promise.allSettled([
          api.get("/attendance", { params: { month, year } }),
          api.get("/members"),
          api.get("/trainers"),
        ]);

        if (requestId !== requestIdRef.current) {
          return;
        }

        if (attendanceResult.status === "rejected") {
          throw attendanceResult.reason;
        }

        setAttendance(attendanceResult.value.data);
        setMembers(membersResult.status === "fulfilled" ? membersResult.value.data : []);
        setTrainers(trainersResult.status === "fulfilled" ? trainersResult.value.data : []);
      } catch (err) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        setAttendance([]);
        setMembers([]);
        setTrainers([]);
        setError(err.response?.data?.detail || "Unable to load attendance");
      }
    };

    load();
  }, [month, year]);

  const userDirectory = useMemo(() => {
    const directory = new Map();

    members.forEach((member) => {
      directory.set(member.user.id, {
        name: member.user.name,
        phone: member.user.phone,
      });
    });

    trainers.forEach((trainer) => {
      directory.set(trainer.user.id, {
        name: trainer.user.name,
        phone: trainer.user.phone,
      });
    });

    return directory;
  }, [members, trainers]);

  const enrichedAttendance = useMemo(
    () =>
      attendance.map((entry) => {
        const user = userDirectory.get(entry.user_id);

        return {
          ...entry,
          displayName: user?.name || `User #${entry.user_id}`,
          displayPhone: user?.phone || "Phone not available",
        };
      }),
    [attendance, userDirectory]
  );

  const memberAttendance = enrichedAttendance.filter((entry) => entry.role !== "trainer");
  const trainerAttendance = enrichedAttendance.filter((entry) => entry.role === "trainer");

  return (
    <>
      {error ? <div className="mb-4"><FeedbackBanner tone="error">{error}</FeedbackBanner></div> : null}

      <OwnerFilterBar month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />

      <div className="mb-6 flex gap-2 rounded-2xl border border-white/10 bg-slate-900/50 p-2">
        {[
          { key: "all", label: "All" },
          { key: "members", label: "Members" },
          { key: "trainers", label: "Trainers" },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setActiveFilter(item.key)}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition ${
              activeFilter === item.key
                ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {(activeFilter === "all" || activeFilter === "members") && (
          <AttendanceSection
            title="Member Attendance"
            items={memberAttendance}
            emptyMessage="No member attendance logs for this period"
          />
        )}

        {(activeFilter === "all" || activeFilter === "trainers") && (
          <AttendanceSection
            title="Trainer Attendance"
            items={trainerAttendance}
            emptyMessage="No trainer attendance logs for this period"
          />
        )}
      </div>
    </>
  );
}
