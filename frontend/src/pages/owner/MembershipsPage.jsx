import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../api/client";
import Panel from "../../components/Panel";
import InvoiceShareActions from "../../components/owner/InvoiceShareActions";
import {
  ActionButton,
  FeedbackBanner,
  Input,
  ScrollableSection,
  Select,
} from "../../components/owner/OwnerPrimitives";
import { calculateMembershipEndDate, membershipPlanOptions } from "../../features/owner/membershipPlans";

const initialRenewForm = {
  phone: "",
  plan: "monthly",
  plan_price: "",
  start_date: "",
  end_date: "",
  trainer_id: "",
};

export default function MembershipsPage() {
  const [trainers, setTrainers] = useState([]);
  const [expiring, setExpiring] = useState([]);
  const [renewForm, setRenewForm] = useState(initialRenewForm);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [latestInvoiceMember, setLatestInvoiceMember] = useState(null);
  const requestIdRef = useRef(0);

  const loadData = async () => {
    const requestId = ++requestIdRef.current;
    const [trainersRes, expiringRes] = await Promise.all([
      api.get("/trainers"),
      api.get("/members/meta/expiring?days=7"),
    ]);

    if (requestId !== requestIdRef.current) {
      return;
    }

    setTrainers(trainersRes.data);
    setExpiring(expiringRes.data.items);
  };

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        await loadData();
      } catch (err) {
        setTrainers([]);
        setExpiring([]);
        setError(err.response?.data?.detail || "Unable to load memberships");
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
    setLatestInvoiceMember(null);

    try {
      const response = await request();
      await loadData();
      if (onSuccess) {
        onSuccess(response?.data);
      }
      return response;
    } catch (err) {
      setError(err.response?.data?.detail || "Request failed");
    } finally {
      setBusy("");
    }
  };

  const handleRenewMember = async (event) => {
    event.preventDefault();

    await submitWithRefresh(
      "renew",
      () =>
        api.post("/members/renew", {
          ...renewForm,
          plan_price: Number(renewForm.plan_price),
          trainer_id: renewForm.trainer_id ? Number(renewForm.trainer_id) : null,
        }),
      (member) => {
        setRenewForm(initialRenewForm);
        setLatestInvoiceMember(member);
        setStatus("Membership renewed and invoice triggered.");
      }
    );
  };

  const updatePlan = (plan) => {
    const nextEndDate = calculateMembershipEndDate(plan, renewForm.start_date);
    setRenewForm({
      ...renewForm,
      plan,
      end_date: nextEndDate || renewForm.end_date,
    });
  };

  const updateStartDate = (startDate) => {
    setRenewForm({
      ...renewForm,
      start_date: startDate,
      end_date: calculateMembershipEndDate(renewForm.plan, startDate),
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <div className="space-y-4">
        {status ? <FeedbackBanner>{status}</FeedbackBanner> : null}
        {status && latestInvoiceMember ? <InvoiceShareActions member={latestInvoiceMember} /> : null}
        {error ? <FeedbackBanner tone="error">{error}</FeedbackBanner> : null}

        <Panel title="Renew Membership">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleRenewMember}>
            <Input label="Member Phone" value={renewForm.phone} onChange={(event) => setRenewForm({ ...renewForm, phone: event.target.value })} required />
            <Select label="Plan" value={renewForm.plan} onChange={(event) => updatePlan(event.target.value)}>
              {membershipPlanOptions.map((plan) => (
                <option key={plan.value} value={plan.value}>
                  {plan.label}
                </option>
              ))}
            </Select>
            <Input
              label="Amount (₹)"
              type="number"
              min="1"
              step="0.01"
              value={renewForm.plan_price}
              onChange={(event) => setRenewForm({ ...renewForm, plan_price: event.target.value })}
              required
            />
            <Input label="Start Date" type="date" value={renewForm.start_date} onChange={(event) => updateStartDate(event.target.value)} required />
            <Input label="End Date (Auto / Editable)" type="date" value={renewForm.end_date} onChange={(event) => setRenewForm({ ...renewForm, end_date: event.target.value })} required />
            <Select label="Assign Trainer" value={renewForm.trainer_id} onChange={(event) => setRenewForm({ ...renewForm, trainer_id: event.target.value })}>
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

      <Panel title="Expiring Memberships">
        <ScrollableSection className="max-h-[700px]">
          <div className="space-y-3">
            {expiring.map((item) => (
              <div key={`${item.phone}-${item.end_date}`} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                <p className="font-semibold text-white">{item.name}</p>
                <p>{item.phone}</p>
                <p>{item.email}</p>
                <p>Ends {item.end_date}</p>
                <p className={item.status === "expired" ? "text-rose-300" : "text-amber-300"}>{item.status}</p>
              </div>
            ))}
            {expiring.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">No memberships expiring soon</p> : null}
          </div>
        </ScrollableSection>
      </Panel>
    </div>
  );
}
