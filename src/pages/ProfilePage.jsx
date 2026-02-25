import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

const RANK_CONFIG = [
  { label: "Novice",       min: 0,   color: "#6b7280" },
  { label: "Scribe",       min: 50,  color: "#10b981" },
  { label: "Bard",         min: 150, color: "#3b82f6" },
  { label: "Verse Master", min: 300, color: "#a78bfa" },
  { label: "Poet Laureate",min: 600, color: "#fbbf24" },
];

const INTEREST_LABELS = {
  dark:      "Dark Verse",
  love:      "Love & Longing",
  nature:    "Nature",
  haiku:     "Haiku",
  scifi:     "Sci-Fi",
  spoken:    "Spoken Word",
  surreal:   "Surreal",
  political: "Political",
};

function getRank(xp = 0) {
  let rank = RANK_CONFIG[0];
  for (const r of RANK_CONFIG) {
    if (xp >= r.min) rank = r;
  }
  return rank;
}

function getNextRank(xp = 0) {
  for (const r of RANK_CONFIG) {
    if (xp < r.min) return r;
  }
  return null;
}

export default function ProfilePage() {
  const { currentUser, userData, logout } = useAuth();
  const navigate = useNavigate();
  const [connections, setConnections] = useState([]);

  const xp         = userData?.xp         || 0;
  const wins       = userData?.wins        || 0;
  const totalDuels = userData?.totalDuels  || 0;
  const interests  = userData?.interests   || [];
  const rank       = getRank(xp);
  const nextRank   = getNextRank(xp);
  const winRate    = totalDuels > 0 ? Math.round((wins / totalDuels) * 100) : 0;
  const progress   = nextRank
    ? Math.round(((xp - rank.min) / (nextRank.min - rank.min)) * 100)
    : 100;

  const displayName = currentUser?.displayName
    || currentUser?.email?.split("@")[0]
    || "Poet";
  const initials = displayName.slice(0, 2).toUpperCase();

  useEffect(() => {
    if (!userData?.connections?.length) return;
    const load = async () => {
      const snaps = await Promise.all(
        userData.connections.slice(0, 6).map((uid) =>
          getDoc(doc(db, "users", uid))
        )
      );
      setConnections(
        snaps.filter((s) => s.exists()).map((s) => ({ uid: s.id, ...s.data() }))
      );
    };
    load();
  }, [userData]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    // ✅ No min-h-screen — fills AppShell's <main> instead
    <div className="h-full overflow-y-auto bg-[#050814]"
         style={{ scrollbarWidth: "thin", scrollbarColor: "#1e1b4b transparent" }}>

      {/* Banner */}
      <div
        className="relative h-28 w-full shrink-0"
        style={{
          background: "linear-gradient(135deg, #1e1b4b 0%, #4c1d95 50%, #1e1b4b 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg, transparent, transparent 20px,
              rgba(124,58,237,0.15) 20px, rgba(124,58,237,0.15) 21px
            )`,
          }}
        />
        {/* Rank badge */}
        <div
          className="absolute top-3 right-4 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase"
          style={{
            backgroundColor: `${rank.color}22`,
            border: `1px solid ${rank.color}55`,
            color: rank.color,
          }}
        >
          {rank.label}
        </div>
      </div>

      <div className="max-w-lg mx-auto px-5 pb-16">

        {/* Avatar */}
        <div className="relative -mt-10 mb-4">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-xl font-bold text-white border-4 border-[#050814]"
            style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
          >
            {initials}
          </div>
          <div
            className="absolute bottom-1 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-[#050814]"
            style={{ left: "56px" }}
          />
        </div>

        {/* Name */}
        <div className="mb-5">
          <h1
            className="text-xl font-bold text-white"
            style={{ fontFamily: "Georgia, serif" }}
          >
            {displayName}
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            @{displayName.toLowerCase().replace(/\s+/g, "")}
          </p>
          <p className="text-xs text-slate-700 mt-1">
            Member since{" "}
            {userData?.createdAt?.toDate
              ? userData.createdAt.toDate().toLocaleDateString("en-US", {
                  month: "long", year: "numeric",
                })
              : "2026"}
          </p>
        </div>

        {/* XP bar */}
        <div
          className="rounded-xl p-4 mb-2 border"
          style={{
            backgroundColor: "rgba(255,255,255,0.02)",
            borderColor: "rgba(255,255,255,0.06)",
          }}
        >
          <div className="flex justify-between mb-1.5">
            <span className="text-xs font-semibold" style={{ color: rank.color }}>
              {rank.label}
            </span>
            <span className="text-xs text-slate-600">
              {nextRank ? `${xp} / ${nextRank.min} XP` : "Max rank"}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/5">
            <div
              className="h-1.5 rounded-full"
              style={{
                width: `${progress}%`,
                background: `linear-gradient(to right, ${rank.color}88, ${rank.color})`,
              }}
            />
          </div>
          {nextRank && (
            <p className="text-xs text-slate-700 mt-1.5">
              {nextRank.min - xp} XP to {nextRank.label}
            </p>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mb-2">
          {[
            { label: "XP",       value: xp           },
            { label: "Wins",     value: wins          },
            { label: "Win Rate", value: `${winRate}%` },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-xl p-3 text-center border"
              style={{
                backgroundColor: "rgba(255,255,255,0.02)",
                borderColor: "rgba(255,255,255,0.06)",
              }}
            >
              <p className="text-xl font-bold" style={{ color: "#a78bfa" }}>
                {s.value}
              </p>
              <p className="text-xs text-slate-600 uppercase tracking-widest mt-0.5">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        {/* Total duels */}
        <div
          className="rounded-xl px-4 py-3 mb-2 border flex justify-between"
          style={{
            backgroundColor: "rgba(255,255,255,0.02)",
            borderColor: "rgba(255,255,255,0.06)",
          }}
        >
          <span className="text-sm text-slate-500">Total Duels</span>
          <span className="text-sm font-semibold text-white">{totalDuels}</span>
        </div>

        {/* Interests */}
        {interests.length > 0 && (
          <div
            className="rounded-xl p-4 mb-2 border"
            style={{
              backgroundColor: "rgba(255,255,255,0.02)",
              borderColor: "rgba(255,255,255,0.06)",
            }}
          >
            <p className="text-xs text-slate-600 uppercase tracking-widest mb-3">
              Poetry Interests
            </p>
            <div className="flex flex-wrap gap-2">
              {interests.map((id) => (
                <span
                  key={id}
                  className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: "rgba(124,58,237,0.15)",
                    border: "1px solid rgba(124,58,237,0.3)",
                    color: "#c4b5fd",
                  }}
                >
                  {INTEREST_LABELS[id] || id}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Connections */}
        <div
          className="rounded-xl p-4 mb-5 border"
          style={{
            backgroundColor: "rgba(255,255,255,0.02)",
            borderColor: "rgba(255,255,255,0.06)",
          }}
        >
          <div className="flex justify-between mb-3">
            <p className="text-xs text-slate-600 uppercase tracking-widest">
              Connections
            </p>
            <span className="text-xs text-purple-600">
              {userData?.connections?.length || 0}
            </span>
          </div>
          {connections.length === 0 ? (
            <p className="text-xs text-slate-700 text-center py-2">
              No connections yet. Connect with poets in Spaces.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {connections.map((c) => (
                <button
                  key={c.uid}
                  onClick={() => navigate(`/dm/${c.uid}`)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all"
                  style={{
                    backgroundColor: "rgba(255,255,255,0.03)",
                    borderColor: "rgba(255,255,255,0.08)",
                  }}
                >
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: "linear-gradient(135deg,#4c1d95,#1e1b4b)" }}
                  >
                    {(c.displayName || "P").slice(0, 2).toUpperCase()}
                  </div>
                  <span className="text-xs text-slate-400">{c.displayName}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <button
            onClick={() => navigate("/spaces")}
            className="w-full py-3 rounded-xl text-sm font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
          >
            Browse Spaces
          </button>
          <button
            onClick={handleLogout}
            className="w-full py-3 rounded-xl text-sm font-medium border transition-all"
            style={{
              backgroundColor: "transparent",
              borderColor: "rgba(239,68,68,0.25)",
              color: "#ef4444",
            }}
          >
            Sign Out
          </button>
        </div>

      </div>
    </div>
  );
}
