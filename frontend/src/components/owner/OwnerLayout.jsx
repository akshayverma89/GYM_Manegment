import { LogOut } from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { ownerNavItems } from "../../features/owner/navigation";
import { useAuth } from "../../providers/AuthProvider";

export default function OwnerLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const activeItem = ownerNavItems.find((item) => location.pathname === item.to) ?? ownerNavItems[0];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(249,115,22,0.22),_transparent_32%),linear-gradient(180deg,_#020617_0%,_#0f172a_55%,_#111827_100%)] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-panel backdrop-blur lg:sticky lg:top-6 lg:h-fit">
            <div className="mb-6">
              <p className="text-sm uppercase tracking-[0.35em] text-amber-300/80">Iron Forge Fitness</p>
              <p className="mt-3 text-sm text-slate-400">Owner control center</p>
            </div>

            <nav className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {ownerNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={{ pathname: item.to, search: location.search }}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                        isActive
                          ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25"
                          : "text-slate-300 hover:bg-white/5 hover:text-white"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>

          <div className="min-w-0">
            <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-panel backdrop-blur md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-amber-300/80">{activeItem.label}</p>
                <h1 className="mt-2 text-3xl font-semibold">{activeItem.title}</h1>
                <p className="mt-2 text-sm text-slate-300">{activeItem.subtitle}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{user?.role}</p>
                  <p className="text-sm font-medium text-slate-200">{user?.name}</p>
                </div>
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/10 px-4 py-2 text-sm text-amber-200 transition hover:bg-amber-500/20"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </div>

            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
