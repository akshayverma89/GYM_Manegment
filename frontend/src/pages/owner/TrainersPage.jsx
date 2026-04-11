import { useEffect, useRef, useState } from "react";
import api from "../../api/client";
import Panel from "../../components/Panel";
import {
  ActionButton,
  EmptyState,
  FeedbackBanner,
  Input,
  ScrollableSection,
} from "../../components/owner/OwnerPrimitives";

const initialTrainerForm = {
  name: "",
  phone: "",
  email: "",
  password: "",
};

export default function TrainersPage() {
  const [trainers, setTrainers] = useState([]);
  const [trainerForm, setTrainerForm] = useState(initialTrainerForm);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const requestIdRef = useRef(0);

  const loadData = async () => {
    const requestId = ++requestIdRef.current;
    const trainersRes = await api.get("/trainers");

    if (requestId !== requestIdRef.current) {
      return;
    }

    setTrainers(trainersRes.data);
  };

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        await loadData();
      } catch (err) {
        setTrainers([]);
        setError(err.response?.data?.detail || "Unable to load trainers");
      }
    };

    load();
  }, []);

  const submitWithRefresh = async (key, request, onSuccess) => {
    setBusy(key);
    setError("");
    setStatus("");

    try {
      await request();
      await loadData();
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Request failed");
    } finally {
      setBusy("");
    }
  };

  const handleAddTrainer = async (event) => {
    event.preventDefault();

    await submitWithRefresh("trainer", () => api.post("/trainers", trainerForm), () => {
      setTrainerForm(initialTrainerForm);
      setStatus("Trainer added successfully.");
    });
  };

  const handleDeleteTrainer = async (trainerId) => {
    if (!window.confirm("Are you sure you want to delete this trainer?")) {
      return;
    }

    await submitWithRefresh("deleteTrainer", () => api.delete(`/trainers/${trainerId}`), () => {
      setStatus("Trainer deleted successfully.");
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <div className="space-y-4">
        {status ? <FeedbackBanner>{status}</FeedbackBanner> : null}
        {error ? <FeedbackBanner tone="error">{error}</FeedbackBanner> : null}

        <Panel title="Add Trainer">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleAddTrainer}>
            <Input label="Name" value={trainerForm.name} onChange={(event) => setTrainerForm({ ...trainerForm, name: event.target.value })} required />
            <Input label="Phone" value={trainerForm.phone} onChange={(event) => setTrainerForm({ ...trainerForm, phone: event.target.value })} required />
            <Input label="Email" type="email" value={trainerForm.email} onChange={(event) => setTrainerForm({ ...trainerForm, email: event.target.value })} required />
            <Input label="Password" type="password" value={trainerForm.password} onChange={(event) => setTrainerForm({ ...trainerForm, password: event.target.value })} required />
            <div className="md:col-span-2">
              <ActionButton type="submit" disabled={busy === "trainer"}>
                {busy === "trainer" ? "Adding trainer..." : "Create Trainer"}
              </ActionButton>
            </div>
          </form>
        </Panel>
      </div>

      <Panel title="Trainers">
        <ScrollableSection className="max-h-[700px]">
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
  );
}
