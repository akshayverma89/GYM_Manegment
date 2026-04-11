import { useEffect, useRef, useState } from "react";
import api from "../../api/client";
import Panel from "../../components/Panel";
import OwnerFilterBar from "../../components/owner/OwnerFilterBar";
import { FeedbackBanner } from "../../components/owner/OwnerPrimitives";
import { TrainerCard, TrainerDetailView } from "../../components/owner/TrainerAnalyticsPanel";
import { useOwnerPeriodFilters } from "../../hooks/useOwnerPeriodFilters";

export default function TrainerAnalyticsPage() {
  const { month, year, setMonth, setYear } = useOwnerPeriodFilters();
  const [trainerAttendance, setTrainerAttendance] = useState([]);
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;

    const load = async () => {
      setLoading(true);
      setSelectedTrainer(null);

      try {
        setError("");
        const response = await api.get("/trainers/attendance", { params: { month, year } });

        if (requestId !== requestIdRef.current) {
          return;
        }

        setTrainerAttendance(response.data);
      } catch (err) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        setTrainerAttendance([]);
        setError(err.response?.data?.detail || "Unable to load trainer analytics");
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    };

    load();
  }, [month, year]);

  return (
    <>
      {error ? <div className="mb-4"><FeedbackBanner tone="error">{error}</FeedbackBanner></div> : null}

      <OwnerFilterBar month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />

      <div className="grid gap-6 xl:grid-cols-[0.4fr_0.6fr]">
        <Panel title="Trainer List">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
            </div>
          ) : trainerAttendance.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">No trainers found</div>
          ) : (
            <div className="max-h-[650px] overflow-y-auto pr-2">
              <div className="space-y-3">
                {trainerAttendance.map((trainer) => (
                  <TrainerCard
                    key={trainer.trainer_id}
                    trainer={trainer}
                    isSelected={selectedTrainer?.trainer_id === trainer.trainer_id}
                    onClick={() => setSelectedTrainer(trainer)}
                  />
                ))}
              </div>
            </div>
          )}
        </Panel>

        <Panel title={selectedTrainer ? `${selectedTrainer.name} - Attendance` : "Trainer Attendance Details"}>
          <TrainerDetailView trainer={selectedTrainer} />
        </Panel>
      </div>
    </>
  );
}
