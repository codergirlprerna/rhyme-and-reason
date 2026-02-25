import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase";
import {
  doc,
  setDoc,
  onSnapshot,
  updateDoc,
  arrayUnion,
  getDoc,
} from "firebase/firestore";

export default function LobbyPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const [players, setPlayers] = useState([]);
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("Nature");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Copy room code
  const copyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Failed to copy room code.");
    }
  };

  // Real-time players
  useEffect(() => {
    const roomRef = doc(db, "rooms", roomId);
    const unsubscribe = onSnapshot(roomRef, (docSnap) => {
      if (docSnap.exists()) {
        setPlayers(docSnap.data().players || []);
      }
    });
    return () => unsubscribe();
  }, [roomId]);

  // Enter room
  const handleEnter = async () => {
    setError("");
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Please enter your name.");
      return;
    }

    if (players.includes(trimmedName)) {
      navigate(`/game/${roomId}?player=${encodeURIComponent(trimmedName)}`);
      return;
    }

    const roomRef = doc(db, "rooms", roomId);
    const roomSnap = await getDoc(roomRef);

    if (!roomSnap.exists()) {
      await setDoc(roomRef, {
        players: [trimmedName],
        host: trimmedName,
        poemLines: [],
        currentTurn: trimmedName,
        theme,
        currentWord: "butterfly",
      });
    } else {
      await updateDoc(roomRef, {
        players: arrayUnion(trimmedName),
      });
    }

    navigate(`/game/${roomId}?player=${encodeURIComponent(trimmedName)}`);
  };

  // Floating particles (stable)
  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map(() => ({
      top: Math.random() * 100,
      left: Math.random() * 100,
      size: Math.random() * 3 + 2,
      duration: 8 + Math.random() * 6,
      delay: Math.random() * 5,
      opacity: Math.random() * 0.4 + 0.1,
    }));
  }, []);

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden px-6 bg-[#050814]">
      {/* Animated Mesh Background */}
      <div className="absolute inset-0 bg-[linear-gradient(115deg,#0b1020,#1e1b4b,#4c1d95,#1e1b4b,#0b1020)] bg-400% animate-gradient-x opacity-30"></div>

      {/* Glow */}
      <div className="absolute w-[800px] h-[800px] bg-purple-700 opacity-20 blur-[220px] rounded-full"></div>

      {/* Floating Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((p, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white animate-float"
            style={{
              top: `${p.top}%`,
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              opacity: p.opacity,
            }}
          />
        ))}
      </div>

      {/* Lobby Card */}
      <div className="relative w-full max-w-lg bg-[#0f172a]/85 backdrop-blur-2xl
border border-white/10
rounded-2xl
pt-12 px-12 pb-14
space-y-6
shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_20px_60px_rgba(0,0,0,0.6)]
animate-[fadeIn_0.8s_ease-out] ">
        {/* Title */}
        <div className="text-center space-y-2">
          <h1 className="text-[36px] font-[650] tracking-[-0.02em] leading-[1.1] bg-gradient-to-r from-gray-200 via-purple-300 to-indigo-400 bg-clip-text text-transparent">
            Lobby Arena
          </h1>
          <p className="text-[14px] text-white/65">Prepare for poetic battle</p>
        </div>

        {/* Room Code */}
        <div className="text-center space-y-2">
          <h2 className="text-[12px] uppercase tracking-[0.08em] text-white/55">
            Room Code
          </h2>
          <div className="relative">
            <div className="text-[20px] font-mono font-semibold tracking-widest text-purple-300 bg-purple-900/25 border border-purple-500/15 py-3 rounded-xl">
              {roomId}
            </div>
            <button
              onClick={copyRoomCode}
              className="absolute right-3 top-3 text-xs text-purple-300 hover:text-purple-200 transition"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-2 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Name */}
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/90 placeholder-gray-500 hover:border-white/20
focus:border-purple-500
focus:ring-2 focus:ring-purple-500/20
focus:shadow-[0_0_0_3px_rgba(147,51,234,0.18)]
focus:scale-[1.01]
transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] outline-none transition"
          />

          {/* Theme Select */}
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/90 focus:border-purple-500 focus:ring-2 focus:ring-purple-600/20 focus:shadow-[0_0_0_3px_rgba(147,51,234,0.18)] outline-none transition"
          >
            <option style={{ backgroundColor: "#0f172a", color: "#ffffff" }} value="Nature">Nature</option>
            <option style={{ backgroundColor: "#0f172a", color: "#ffffff" }} value="Love">Love</option>
            <option style={{ backgroundColor: "#0f172a", color: "#ffffff" }} value="Quirky">Quirky</option>
            <option style={{ backgroundColor: "#0f172a", color: "#ffffff" }} value="Sci-Fi">Sci-Fi</option>
          </select>

          {/* Enter Button */}
          <button
            onClick={handleEnter}
            className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-700 to-indigo-700 shadow-[0_8px_24px_rgba(109,40,217,0.35)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_12px_30px_rgba(109,40,217,0.5)]
active:scale-[0.98]
transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)]"
          >
            Enter Room
          </button>
        </div>

        {/* Players */}
        <div className="space-y-2">
          <h3 className="text-[14px] font-semibold text-white/65 tracking-wide">
            Players ({players.length})
          </h3>

          <div className="bg-[#111827]/60 border border-white/8 rounded-xl p-4 space-y-2 max-h-40 overflow-y-auto">
            {players.length === 0 ? (
              <p className="text-gray-500 text-sm text-center">
                No players yet. Share the room code to invite friends.
              </p>
            ) : (
              players.map((p, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center bg-white/5 border border-white/5 hover:bg-white/10 transition-all duration-200 px-3 py-2 rounded-xl"
                >
                  <span className="text-gray-200">{p}</span>
                  {p === players[0] && (
                    <span className="text-xs bg-purple-500/12 text-purple-300 border border-purple-500/20 px-2 py-1 rounded-full">
                      Host
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
