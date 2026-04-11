import { useEffect, useRef, useState } from "react";
import api from "../../api/client";
import Panel from "../../components/Panel";
import OwnerFilterBar from "../../components/owner/OwnerFilterBar";
import {
  ActionButton,
  EmptyState,
  FeedbackBanner,
  Input,
  ScrollableSection,
} from "../../components/owner/OwnerPrimitives";
import { useOwnerPeriodFilters } from "../../hooks/useOwnerPeriodFilters";

const initialInvestmentForm = {
  amount: "",
  description: "",
  date: "",
};

export default function FinancePage() {
  const { month, year, setMonth, setYear } = useOwnerPeriodFilters();
  const [investments, setInvestments] = useState([]);
  const [revenue, setRevenue] = useState([]);
  const [investmentForm, setInvestmentForm] = useState(initialInvestmentForm);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const requestIdRef = useRef(0);

  const loadData = async () => {
    const requestId = ++requestIdRef.current;
    const [investmentsRes, revenueRes] = await Promise.all([
      api.get("/finance/investments", { params: { month, year } }),
      api.get("/finance/revenue", { params: { month, year } }),
    ]);

    if (requestId !== requestIdRef.current) {
      return;
    }

    setInvestments(investmentsRes.data);
    setRevenue(revenueRes.data);
  };

  useEffect(() => {
    const load = async () => {
      try {
        setError("");
        await loadData();
      } catch (err) {
        setInvestments([]);
        setRevenue([]);
        setError(err.response?.data?.detail || "Unable to load finance data");
      }
    };

    load();
  }, [month, year]);

  const handleAddInvestment = async (event) => {
    event.preventDefault();
    setBusy("investment");
    setError("");
    setStatus("");

    try {
      await api.post("/finance/investments", {
        ...investmentForm,
        amount: Number(investmentForm.amount),
      });
      await loadData();
      setInvestmentForm(initialInvestmentForm);
      setStatus("Investment logged successfully.");
    } catch (err) {
      setError(err.response?.data?.detail || "Request failed");
    } finally {
      setBusy("");
    }
  };

  return (
    <>
      <div className="mb-4 space-y-4">
        {status ? <FeedbackBanner>{status}</FeedbackBanner> : null}
        {error ? <FeedbackBanner tone="error">{error}</FeedbackBanner> : null}
      </div>

      <OwnerFilterBar month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Panel title="Add Investment">
          <form className="grid gap-4" onSubmit={handleAddInvestment}>
            <Input label="Investment Amount" type="number" min="1" value={investmentForm.amount} onChange={(event) => setInvestmentForm({ ...investmentForm, amount: event.target.value })} required />
            <Input label="Description" value={investmentForm.description} onChange={(event) => setInvestmentForm({ ...investmentForm, description: event.target.value })} required />
            <Input label="Investment Date" type="date" value={investmentForm.date} onChange={(event) => setInvestmentForm({ ...investmentForm, date: event.target.value })} required />
            <ActionButton type="submit" disabled={busy === "investment"}>
              {busy === "investment" ? "Saving..." : "Add Investment"}
            </ActionButton>
          </form>
        </Panel>

        <Panel title="Finance Entries">
          <ScrollableSection className="max-h-[700px]">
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
  );
}
