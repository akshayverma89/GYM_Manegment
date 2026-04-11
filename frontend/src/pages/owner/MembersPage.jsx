import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../api/client";
import Panel from "../../components/Panel";
import {
  ActionButton,
  EmptyState,
  FeedbackBanner,
  Input,
  ScrollableSection,
  Select,
} from "../../components/owner/OwnerPrimitives";

const initialMemberForm = {
  name: "",
  phone: "",
  email: "",
  password: "",
  plan: "monthly",
  start_date: "",
  end_date: "",
  trainer_id: "",
};

export default function MembersPage() {
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [memberForm, setMemberForm] = useState(initialMemberForm);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const requestIdRef = useRef(0);

  const loadData = async () => {
    const requestId = ++requestIdRef.current;
    const [membersRes, trainersRes] = await Promise.all([api.get("/members"), api.get("/trainers")]);

    if (requestId !== requestIdRef.current) {
      return;
    }

    setMembers(membersRes.data);
    setTrainers(trainersRes.data);
  };

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        await loadData();
      } catch (err) {
        setMembers([]);
        setTrainers([]);
        setError(err.response?.data?.detail || "Unable to load members");
      }
    };

    load();
  }, []);

  const trainerOptions = useMemo(
    () =>
      trainers.map((trainer) => ({
        value: String(trainer.user.id),
        label: `${trainer.user.name} (${trainer.user.phone})`,
      })),
    [trainers]
  );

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

  const handleAddMember = async (event) => {
    event.preventDefault();

    await submitWithRefresh(
      "member",
      () =>
        api.post("/members", {
          ...memberForm,
          trainer_id: memberForm.trainer_id ? Number(memberForm.trainer_id) : null,
        }),
      () => {
        setMemberForm(initialMemberForm);
        setStatus("Member created and invoice triggered.");
      }
    );
  };

  const handleDeleteMember = async (memberId) => {
    if (!window.confirm("Are you sure you want to delete this member?")) {
      return;
    }

    await submitWithRefresh("deleteMember", () => api.delete(`/members/${memberId}`), () => {
      setStatus("Member deleted successfully.");
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <div className="space-y-4">
        {status ? <FeedbackBanner>{status}</FeedbackBanner> : null}
        {error ? <FeedbackBanner tone="error">{error}</FeedbackBanner> : null}

        <Panel title="Add Member">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleAddMember}>
            <Input label="Name" value={memberForm.name} onChange={(event) => setMemberForm({ ...memberForm, name: event.target.value })} required />
            <Input label="Phone" value={memberForm.phone} onChange={(event) => setMemberForm({ ...memberForm, phone: event.target.value })} required />
            <Input label="Email" type="email" value={memberForm.email} onChange={(event) => setMemberForm({ ...memberForm, email: event.target.value })} required />
            <Input label="Password" type="password" value={memberForm.password} onChange={(event) => setMemberForm({ ...memberForm, password: event.target.value })} required />
            <Select label="Plan" value={memberForm.plan} onChange={(event) => setMemberForm({ ...memberForm, plan: event.target.value })}>
              <option value="monthly">Monthly (Rs. 500)</option>
              <option value="annual">Annual (Rs. 5500)</option>
            </Select>
            <Select label="Assign Trainer" value={memberForm.trainer_id} onChange={(event) => setMemberForm({ ...memberForm, trainer_id: event.target.value })}>
              <option value="">No trainer</option>
              {trainerOptions.map((trainer) => (
                <option key={trainer.value} value={trainer.value}>
                  {trainer.label}
                </option>
              ))}
            </Select>
            <Input label="Start Date" type="date" value={memberForm.start_date} onChange={(event) => setMemberForm({ ...memberForm, start_date: event.target.value })} required />
            <Input label="End Date" type="date" value={memberForm.end_date} onChange={(event) => setMemberForm({ ...memberForm, end_date: event.target.value })} required />
            <div className="md:col-span-2">
              <ActionButton type="submit" disabled={busy === "member"}>
                {busy === "member" ? "Adding member..." : "Create Member"}
              </ActionButton>
            </div>
          </form>
        </Panel>
      </div>

      <Panel title="Members">
        <ScrollableSection className="max-h-[700px]">
          {members.length === 0 ? (
            <EmptyState message="No members found" />
          ) : (
            <div className="space-y-3">
              {members.map((member) => (
                <div key={member.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{member.user.name}</p>
                      <p>
                        {member.user.phone} | {member.user.email}
                      </p>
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
    </div>
  );
}
