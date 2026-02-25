import React, { useEffect, useState, useRef } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { db } from "../firebase";
import {
  doc,
  onSnapshot,
  updateDoc,
  arrayUnion,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import winner1 from "../assets/sounds/winner1.mp3";
import beepSound from "../assets/sounds/beepSound.mp3";
import { generatePoetry } from "../utils/Generator";
import { getRandomWord } from "../utils/wordPools";
import { motion } from "framer-motion";

export default function GamePage() {
  const { roomId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const query = new URLSearchParams(location.search);
  const playerName = query.get("player");
  const normalizedPlayerName = (playerName || "").trim().toLowerCase();

  const [poemLines, setPoemLines] = useState([]);
  const [inputLine, setInputLine] = useState("");
  const [players, setPlayers] = useState([]);
  const [currentTurn, setCurrentTurn] = useState("");
  const [currentWord, setCurrentWord] = useState("");
  const [roundStartedAt, setRoundStartedAt] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [theme, setTheme] = useState("dark");
  const [poetryTheme, setPoetryTheme] = useState("Nature");
  const [difficulty, setDifficulty] = useState("easy");
  const [aiLoading, setAiLoading] = useState(false);

  const themeStyles = {
    dark: {
      mesh: "bg-[linear-gradient(115deg,#0b1020,#1e1b4b,#4c1d95,#1e1b4b,#0b1020)]",
      glow: "bg-purple-700",
      cardBorder: "border-white/10",
      cardBg: "bg-[#0f172a]/85",
      wordCard: "bg-gradient-to-r from-purple-700/15 via-fuchsia-600/15 to-indigo-700/15 border-purple-500/20 shadow-[0_0_40px_rgba(147,51,234,0.15)]",
      timer: "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500",
      chipActive: "bg-gradient-to-r from-purple-700 to-indigo-700 text-white border-purple-500/40 shadow-[0_10px_24px_rgba(109,40,217,0.35)]",
    },
    sad: {
      mesh: "bg-[linear-gradient(115deg,#0b1020,#172554,#1d4ed8,#172554,#0b1020)]",
      glow: "bg-blue-700",
      cardBorder: "border-blue-400/20",
      cardBg: "bg-[#0d1a34]/85",
      wordCard: "bg-gradient-to-r from-blue-700/20 via-indigo-600/15 to-sky-700/20 border-blue-400/25 shadow-[0_0_40px_rgba(59,130,246,0.18)]",
      timer: "bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500",
      chipActive: "bg-gradient-to-r from-blue-700 to-indigo-700 text-white border-blue-400/40 shadow-[0_10px_24px_rgba(37,99,235,0.35)]",
    },
    funny: {
      mesh: "bg-[linear-gradient(115deg,#0b1020,#3b0764,#be185d,#3b0764,#0b1020)]",
      glow: "bg-pink-700",
      cardBorder: "border-pink-400/20",
      cardBg: "bg-[#1a0f2a]/85",
      wordCard: "bg-gradient-to-r from-fuchsia-700/20 via-pink-600/20 to-purple-700/20 border-pink-400/25 shadow-[0_0_40px_rgba(236,72,153,0.2)]",
      timer: "bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500",
      chipActive: "bg-gradient-to-r from-pink-700 to-purple-700 text-white border-pink-400/40 shadow-[0_10px_24px_rgba(190,24,93,0.35)]",
    },
  };

  const activeTheme = themeStyles[theme] || themeStyles.dark;

  const timerRef = useRef(null);
  const winnerAudio = useRef(new Audio(winner1));
  const beepAudio = useRef(new Audio(beepSound));
  const roomRef = doc(db, "rooms", roomId);

  /* ── REALTIME SYNC ──────────────────────────────────────────────────────── */

  useEffect(() => {
    const unsubscribe = onSnapshot(roomRef, (docSnap) => {
      if (!docSnap.exists()) return;
      const data = docSnap.data();

      setPoemLines(data.poemLines || []);
      setCurrentTurn(data.currentTurn);
      setPlayers(data.players || []);
      setCurrentWord(data.currentWord);
      setPoetryTheme(data.theme || "Nature");

      // Server timestamp for synced timer
      if (data.roundStartedAt) {
        setRoundStartedAt(data.roundStartedAt.toMillis?.() ?? null);
      }

      if (data.gameStatus === "voting") {
        navigate(`/voting/${roomId}?player=${encodeURIComponent(playerName || "")}`);
      }
    });
    return () => unsubscribe();
  }, [roomId, navigate, playerName]);

  /* ── TIMER (server-synced) ──────────────────────────────────────────────── */

  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const isMyTurn = (currentTurn || "").trim().toLowerCase() === normalizedPlayerName;
    if (!isMyTurn || !roundStartedAt) return;

    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - roundStartedAt) / 1000);
      const remaining = Math.max(0, 30 - elapsed);

      if (remaining <= 5 && remaining > 0) {
        beepAudio.current.currentTime = 0;
        beepAudio.current.play().catch(() => {});
      }

      setTimeLeft(remaining);

      if (remaining <= 0) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        handleSkipTurn();
      }
    }, 500); // tick every 500ms for accuracy

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [currentTurn, normalizedPlayerName, roundStartedAt]);

  /* ── AI SUGGESTION (only on new word, doesn't overwrite user input) ─────── */

  useEffect(() => {
    if (!currentWord) return;
    setInputLine(generatePoetry(currentWord, difficulty, poetryTheme));
  }, [currentWord]); // only fires when word changes, not on every render

  /* ── GAME LOGIC ─────────────────────────────────────────────────────────── */

  const handleSubmit = async () => {
    if (playerName !== currentTurn || !inputLine.trim()) return;

    winnerAudio.current.currentTime = 0;
    winnerAudio.current.play().catch(() => {});

    await updateDoc(roomRef, {
      poemLines: arrayUnion({ player: playerName, line: inputLine.trim() }),
    });

    await rotateTurn(true);
    setInputLine("");
  };

  const handleSkipTurn = async () => {
    if (playerName === currentTurn) await rotateTurn(false);
  };

  const rotateTurn = async (isSubmitted) => {
    const roomSnap = await getDoc(roomRef);
    if (!roomSnap.exists()) return;

    const data = roomSnap.data();
    const currentLength = data.poemLines?.length || 0;
    const newLength = isSubmitted ? currentLength + 1 : currentLength;

    if (newLength >= 10) {
      await updateDoc(roomRef, { gameStatus: "voting" });
      return;
    }

    const idx = data.players.indexOf(data.currentTurn);
    const nextIdx = (idx + 1) % data.players.length;
    const nextPlayer = data.players[nextIdx];
    const theme = data.theme || "Nature";

    await updateDoc(roomRef, {
      currentTurn: nextPlayer,
      currentWord: getRandomWord(theme),
      roundStartedAt: serverTimestamp(), // ← synced timer reset
    });
  };

  /* ── RENDER ─────────────────────────────────────────────────────────────── */

  const isMyTurn = playerName === currentTurn;

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden px-6 bg-[#050814]">
      <div className={`absolute inset-0 ${activeTheme.mesh} bg-400% animate-gradient-x opacity-30`} />
      <div className={`absolute w-[900px] h-[900px] ${activeTheme.glow} opacity-20 blur-[240px] rounded-full`} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`relative w-full max-w-5xl ${activeTheme.cardBg} backdrop-blur-2xl border ${activeTheme.cardBorder} text-gray-100 rounded-2xl p-10 md:p-12 space-y-8 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_20px_60px_rgba(0,0,0,0.6)]`}
      >
        {/* THEME + AI TONE */}
        <div className="flex flex-col md:flex-row md:justify-between gap-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-white/55 mb-3">Theme</p>
            <div className="flex gap-3 flex-wrap">
              {["dark", "sad", "funny"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`px-4 py-2 text-sm rounded-xl border transition-all duration-200 active:scale-[0.98] ${
                    theme === t
                      ? activeTheme.chipActive
                      : "bg-white/5 border-white/10 text-white/80 hover:bg-white/10"
                  }`}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-white/55 mb-3">AI Tone</p>
            <div className="flex gap-3 flex-wrap">
              {["easy", "romantic", "dramatic"].map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`px-4 py-2 rounded-xl border transition-all duration-200 active:scale-[0.98] ${
                    difficulty === d
                      ? activeTheme.chipActive
                      : "bg-white/5 border-white/10 text-white/80 hover:bg-white/10"
                  }`}
                >
                  {d.charAt(0).toUpperCase() + d.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* WORD CARD */}
        <div className={`text-center space-y-3 py-4 rounded-2xl border ${activeTheme.wordCard}`}>
          <p className="text-xs uppercase tracking-widest text-white/55">Word Card</p>
          <motion.h1
            key={currentWord}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="text-7xl font-extrabold bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(168,85,247,0.35)]"
          >
            {currentWord}
          </motion.h1>
        </div>

        {/* TIMER */}
        <div className="space-y-2">
          <div className={`flex justify-between text-xs ${timeLeft <= 10 ? "text-pink-300" : "text-white/55"}`}>
            <span>Time Remaining</span>
            <span className={timeLeft <= 10 ? "font-semibold" : ""}>{timeLeft}s</span>
          </div>
          <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden border border-white/10">
            <div
              className={`h-full ${activeTheme.timer} transition-all duration-500 ease-linear ${
                timeLeft <= 10 ? "shadow-[0_0_18px_rgba(236,72,153,0.7)] animate-pulse" : ""
              }`}
              style={{ width: `${(timeLeft / 30) * 100}%` }}
            />
          </div>
        </div>

        {/* PLAYERS */}
        <div className="flex justify-center gap-3 flex-wrap">
          {players.map((p) => (
            <motion.div
              key={p}
              animate={p === currentTurn ? { scale: [1, 1.04, 1] } : { scale: 1 }}
              transition={{ duration: 1.2, repeat: p === currentTurn ? Infinity : 0 }}
              className={`px-3 py-1.5 text-sm rounded-full border transition-all duration-200 ${
                p === currentTurn
                  ? `${activeTheme.chipActive} border`
                  : "bg-purple-500/12 text-purple-300 border-purple-500/20"
              }`}
            >
              {p}
            </motion.div>
          ))}
        </div>

        {/* POEM BOX */}
        <div className="min-h-[14rem] bg-[#111827]/60 rounded-2xl p-6 border border-white/10 space-y-3 overflow-y-auto">
          {poemLines.length === 0 ? (
            <p className="text-white/20 text-sm text-center pt-8">The poem begins with the first line...</p>
          ) : (
            poemLines.map((line, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="leading-relaxed"
              >
                <span className="font-semibold text-purple-400">{line.player}</span>{" "}
                <span className="text-white/80 italic">— {line.line}</span>
              </motion.p>
            ))
          )}
        </div>

        {/* INPUT */}
        {isMyTurn ? (
          <div className="flex gap-3">
            <input
              type="text"
              value={inputLine}
              onChange={(e) => setInputLine(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleSubmit(); }}
              placeholder="Write your poetic line..."
              className="flex-1 rounded-xl px-4 py-3 text-sm bg-white/5 border border-white/10 text-white/90 placeholder-gray-500 hover:border-white/20 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all duration-200"
            />

            <button
              onClick={() => {
                setAiLoading(true);
                setTimeout(() => {
                  setInputLine(generatePoetry(currentWord, difficulty, poetryTheme));
                  setAiLoading(false);
                }, 600);
              }}
              className={`px-4 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-700 to-indigo-700 shadow-[0_8px_24px_rgba(109,40,217,0.35)] hover:shadow-[0_12px_30px_rgba(109,40,217,0.5)] active:scale-[0.98] transition-all duration-200 ${aiLoading ? "opacity-70" : ""}`}
            >
              {aiLoading ? "..." : "Inspire"}
            </button>

            <motion.button
              onClick={handleSubmit}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-3 text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-purple-700 to-indigo-700 shadow-[0_8px_24px_rgba(109,40,217,0.35)] hover:shadow-[0_12px_30px_rgba(109,40,217,0.5)] transition-all duration-200"
            >
              Submit
            </motion.button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 py-4">
            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: "300ms" }} />
            <span className="text-white/50 text-sm ml-2">
              Waiting for <span className="text-purple-300 font-medium">{currentTurn}</span>
            </span>
          </div>
        )}
      </motion.div>
    </div>
  );
}
