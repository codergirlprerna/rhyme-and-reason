import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/home", label: "Battle" },
  { to: "/spaces", label: "Spaces" },
  { to: "/dm", label: "Messages" },
];

export default function AppShell() {
  const { currentUser, userData } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const displayName = currentUser?.displayName || currentUser?.email?.split("@")[0] || "Poet";
  const initials = displayName.slice(0, 2).toUpperCase();
  const rank = userData?.rank || "Novice";

  return (
    <div className="flex min-h-screen bg-[#050814]">
      <aside
        className="flex flex-col shrink-0 border-r transition-all duration-300 z-40"
        style={{
          width: collapsed ? "64px" : "220px",
          backgroundColor: "#07091a",
          borderColor: "rgba(124,58,237,0.12)",
        }}
      >
        <div className="flex items-center justify-between px-4 py-5 border-b" style={{ borderColor: "rgba(124,58,237,0.1)" }}>
          {!collapsed && (
            <button
              type="button"
              onClick={() => navigate("/home")}
              className="text-sm font-bold tracking-wide"
              style={{
                fontFamily: "Georgia, serif",
                background: "linear-gradient(to right, #f1f0fe, #a78bfa)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              R&amp;R
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="text-slate-600 hover:text-purple-400 transition-colors ml-auto"
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              {collapsed ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              )}
            </svg>
          </button>
        </div>

        <nav className="flex flex-col gap-1 px-2 pt-4 flex-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
                  isActive ? "bg-purple-600/20 text-purple-300" : "text-slate-500 hover:text-slate-200 hover:bg-white/5"
                }`
              }
            >
              {!collapsed && <span className="font-medium tracking-wide">{item.label}</span>}
              {collapsed && <span className="font-medium">{item.label.charAt(0)}</span>}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="border-t w-full text-left transition-all duration-150"
          style={{ borderColor: "rgba(124,58,237,0.1)" }}
        >
          <div className="flex items-center gap-3 px-3 py-4">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}>
              {initials}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-200 truncate leading-tight">{displayName}</p>
                <p className="text-xs text-slate-600 truncate leading-tight">{rank}</p>
              </div>
            )}
          </div>
        </button>
      </aside>

      <main className="flex-1 min-h-screen overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
