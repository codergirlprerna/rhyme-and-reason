import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

const INTERESTS = [
  { id: "dark",       label: "Dark Verse",      desc: "Shadow, grief, the abyss"       },
  { id: "love",       label: "Love & Longing",   desc: "Ache, romance, devotion"        },
  { id: "nature",     label: "Nature",           desc: "Earth, seasons, the wild"       },
  { id: "haiku",      label: "Haiku",            desc: "Stillness, brevity, Zen"        },
  { id: "scifi",      label: "Sci-Fi",           desc: "Cosmos, futures, machines"      },
  { id: "spoken",     label: "Spoken Word",      desc: "Rhythm, performance, voice"     },
  { id: "surreal",    label: "Surreal",          desc: "Dreams, absurdity, the strange" },
  { id: "political",  label: "Political",        desc: "Protest, power, resistance"     },
];

export default function OnboardingPage() {
  const [selected, setSelected] = useState([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const { currentUser }         = useAuth();
  const navigate                = useNavigate();

  const toggle = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleContinue = async () => {
    if (selected.length < 2) {
      setError("Pick at least 2 interests to continue.");
      return;
    }
    setLoading(true);
    try {
      await updateDoc(doc(db, "users", currentUser.uid), {
        interests:    selected,
        onboarded:    true,
      });
      navigate("/home");
    } catch (e) {
      console.error(e);
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden px-6 bg-[#050814]">
      {/* Background */}
      <div className="absolute inset-0 bg-[linear-gradient(115deg,#0b1020,#1e1b4b,#4c1d95,#1e1b4b,#0b1020)] bg-400% animate-gradient-x opacity-30" />
      <div className="absolute w-[700px] h-[700px] bg-purple-700 opacity-15 blur-[200px] rounded-full" />

      <div className="relative w-full max-w-2xl z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.3em] uppercase text-purple-600 mb-4">
            Welcome to Rhyme &amp; Reason
          </p>
          <h1
            className="text-4xl font-bold text-white mb-3"
            style={{ fontFamily: "Georgia, serif" }}
          >
            What kind of poet are you?
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Pick at least 2 interests. We'll match you with compatible poets
            and place you in the right spaces.
          </p>
        </div>

        {/* Interest Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {INTERESTS.map((item) => {
            const active = selected.includes(item.id);
            return (
              <button
                key={item.id}
                onClick={() => toggle(item.id)}
                className="relative p-4 rounded-xl border text-left transition-all duration-200"
                style={{
                  backgroundColor: active ? "rgba(124,58,237,0.2)" : "rgba(255,255,255,0.03)",
                  borderColor:     active ? "#7c3aed"               : "rgba(255,255,255,0.08)",
                  boxShadow:       active ? "0 0 20px rgba(124,58,237,0.25)" : "none",
                }}
              >
                {/* Check mark */}
                {active && (
                  <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-purple-600 flex items-center justify-center">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <path d="M1 4l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                )}
                <p
                  className="text-sm font-semibold mb-1"
                  style={{ color: active ? "#c4b5fd" : "#e2e8f0" }}
                >
                  {item.label}
                </p>
                <p className="text-xs" style={{ color: "#475569" }}>
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Count */}
        <p className="text-center text-xs text-slate-600 mb-6">
          {selected.length} selected
          {selected.length < 2 ? " — pick at least 2" : " — good to go"}
        </p>

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-4 text-center">
            {error}
          </div>
        )}

        {/* CTA */}
        <button
          onClick={handleContinue}
          disabled={loading || selected.length < 2}
          className="w-full py-4 rounded-xl font-semibold text-white transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: "linear-gradient(to right, #7c3aed, #4f46e5)",
            boxShadow:  selected.length >= 2 ? "0 8px 30px rgba(124,58,237,0.4)" : "none",
          }}
        >
          {loading ? "Saving..." : "Enter the Arena"}
        </button>
      </div>
    </div>
  );
}
