import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dumbbell } from "lucide-react";
import { useAuth } from "../providers/AuthProvider";

const roleConfig = {
  owner: { label: "Owner", placeholder: "Owner unique ID" },
  trainer: { label: "Trainer", placeholder: "Phone number" },
  member: { label: "Member", placeholder: "Phone number" }
};

export default function LoginPage() {
  const [role, setRole] = useState("owner");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const user = await login({ role, identifier, password });
      navigate(user.role === "owner" ? "/dashboard" : user.role === "trainer" ? "/trainer" : "/member");
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(249,115,22,0.25),_transparent_30%),linear-gradient(135deg,_#020617_0%,_#111827_50%,_#1e293b_100%)] px-4 py-8 text-slate-100">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-white/10 bg-black/25 shadow-panel lg:grid-cols-[1.2fr_0.8fr]">
        <div className="hidden bg-[linear-gradient(180deg,_rgba(249,115,22,0.22),_transparent),linear-gradient(135deg,_#111827,_#0f172a)] p-10 lg:block">
          <div className="inline-flex items-center gap-3 rounded-full border border-amber-400/30 bg-white/5 px-4 py-2 text-sm text-amber-200">
            <Dumbbell className="h-4 w-4" />
            Gym Control Center
          </div>
          <h1 className="mt-8 max-w-md text-5xl font-semibold leading-tight">
            Strong operations for a stronger gym floor.
          </h1>
          <p className="mt-6 max-w-lg text-base text-slate-300">
            Manage members, attendance, finances, invoices, and trainer workflows from a single dark-themed control room.
          </p>
        </div>
        <div className="p-6 sm:p-10">
          <h2 className="text-3xl font-semibold">Sign in</h2>
          <p className="mt-2 text-sm text-slate-400">Use the same entry point for owner, trainer, and member access.</p>

          <div className="mt-8 grid grid-cols-3 gap-2 rounded-2xl bg-slate-900/70 p-2">
            {Object.entries(roleConfig).map(([key, value]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRole(key)}
                className={`rounded-xl px-4 py-3 text-sm transition ${
                  role === key ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:bg-white/5"
                }`}
              >
                {value.label}
              </button>
            ))}
          </div>

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">{role === "owner" ? "Owner ID" : "Phone"}</span>
              <input
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder={roleConfig[role].placeholder}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none transition focus:border-amber-400"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 outline-none transition focus:border-amber-400"
              />
            </label>
            {error ? <p className="text-sm text-rose-300">{error}</p> : null}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-amber-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
