import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection, doc, getDocs,
  updateDoc, arrayUnion, arrayRemove, getDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

const SPACES = [
  { id: "dark",      name: "Dark Verse",     desc: "Shadow, grief, the abyss. Poets of the night.",         members: 0, color: "#6d28d9" },
  { id: "love",      name: "Love & Longing", desc: "Ache, romance, devotion. Tender and raw.",               members: 0, color: "#be185d" },
  { id: "nature",    name: "Nature",         desc: "Earth, wind, seasons. Poetry of the living world.",      members: 0, color: "#065f46" },
  { id: "haiku",     name: "Haiku",          desc: "Brevity, stillness, Zen. Seventeen syllables of truth.", members: 0, color: "#92400e" },
  { id: "scifi",     name: "Sci-Fi",         desc: "Cosmos, futures, machines. Verse beyond the stars.",     members: 0, color: "#1e40af" },
  { id: "spoken",    name: "Spoken Word",    desc: "Rhythm, performance, voice. Poetry as sound.",           members: 0, color: "#7c2d12" },
  { id: "surreal",   name: "Surreal",        desc: "Dreams, absurdity, the strange. Logic optional.",        members: 0, color: "#4a044e" },
  { id: "political", name: "Political",      desc: "Protest, power, resistance. Words as weapons.",          members: 0, color: "#1c1917" },
];

export default function SpacesPage() {
  const { currentUser, userData } = useAuth();
  const navigate = useNavigate();
  const [joined, setJoined]   = useState([]);
  const [loading, setLoading] = useState(true);

  // Load which spaces the user has joined
  useEffect(() => {
    if (!currentUser) return;
    const load = async () => {
      const snap = await getDoc(doc(db, "users", currentUser.uid));
      if (snap.exists()) setJoined(snap.data().joinedSpaces || []);
      setLoading(false);
    };
    load();
  }, [currentUser]);

  const isJoined = (id) => joined.includes(id);

  const toggleJoin = async (spaceId) => {
    const userRef = doc(db, "users", currentUser.uid);
    if (isJoined(spaceId)) {
      await updateDoc(userRef, { joinedSpaces: arrayRemove(spaceId) });
      setJoined((prev) => prev.filter((x) => x !== spaceId));
    } else {
      await updateDoc(userRef, { joinedSpaces: arrayUnion(spaceId) });
      setJoined((prev) => [...prev, spaceId]);
    }
  };

  const userInterests = userData?.interests || [];

  // Compatibility = shared interests / total interests
  const compat = (spaceId) => {
    if (!userInterests.length) return 0;
    return userInterests.includes(spaceId) ? 100 : 0;
  };

  if (loading) return (
    <div className="flex items-center justify-center h-full min-h-screen bg-[#050814]">
      <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050814] overflow-y-auto">
      <div className="max-w-5xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="mb-10">
          <p className="text-xs tracking-[0.3em] uppercase text-purple-700 mb-3">
            Poetry Lounges
          </p>
          <h1
            className="text-3xl font-bold text-white mb-2"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Spaces
          </h1>
          <p className="text-slate-500 text-sm">
            Join spaces that match your style. Chat, connect, and battle with
            poets who share your voice.
          </p>
        </div>

        {/* Joined spaces strip */}
        {joined.length > 0 && (
          <div className="mb-8">
            <p className="text-xs text-slate-600 tracking-widest uppercase mb-3">
              Your Spaces
            </p>
            <div className="flex flex-wrap gap-2">
              {joined.map((id) => {
                const sp = SPACES.find((s) => s.id === id);
                if (!sp) return null;
                return (
                  <button
                    key={id}
                    onClick={() => navigate(`/spaces/${id}`)}
                    className="px-4 py-1.5 rounded-full text-xs font-medium border transition-all"
                    style={{
                      borderColor:     "rgba(124,58,237,0.4)",
                      color:           "#a78bfa",
                      backgroundColor: "rgba(124,58,237,0.08)",
                    }}
                  >
                    # {sp.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* All Spaces grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SPACES.map((space) => {
            const active  = isJoined(space.id);
            const matched = userInterests.includes(space.id);

            return (
              <div
                key={space.id}
                className="relative rounded-xl border p-5 flex flex-col gap-4 transition-all duration-200 group"
                style={{
                  backgroundColor: "rgba(255,255,255,0.02)",
                  borderColor:     active
                    ? "rgba(124,58,237,0.4)"
                    : "rgba(255,255,255,0.06)",
                }}
              >
                {/* Match badge */}
                {matched && (
                  <span
                    className="absolute top-3 right-3 text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{
                      backgroundColor: "rgba(124,58,237,0.2)",
                      color:           "#c4b5fd",
                      border:          "1px solid rgba(124,58,237,0.3)",
                    }}
                  >
                    Your style
                  </span>
                )}

                {/* Color bar */}
                <div
                  className="w-8 h-1 rounded-full"
                  style={{ backgroundColor: space.color, opacity: 0.7 }}
                />

                <div>
                  <h3
                    className="text-base font-semibold text-white mb-1"
                    style={{ fontFamily: "Georgia, serif" }}
                  >
                    # {space.name}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {space.desc}
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-auto">
                  {/* Join/Leave */}
                  <button
                    onClick={() => toggleJoin(space.id)}
                    className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-150"
                    style={
                      active
                        ? {
                            backgroundColor: "rgba(124,58,237,0.15)",
                            color:           "#a78bfa",
                            border:          "1px solid rgba(124,58,237,0.3)",
                          }
                        : {
                            backgroundColor: "#7c3aed",
                            color:           "#fff",
                          }
                    }
                  >
                    {active ? "Joined" : "Join"}
                  </button>

                  {/* Open */}
                  {active && (
                    <button
                      onClick={() => navigate(`/spaces/${space.id}`)}
                      className="flex-1 py-2 rounded-lg text-xs font-semibold text-white transition-all"
                      style={{ background: "linear-gradient(135deg,#7c3aed,#4f46e5)" }}
                    >
                      Open
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
