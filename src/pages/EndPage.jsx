import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { db, auth } from "../firebase";
import {
  doc,
  getDoc,
  updateDoc,
  addDoc,
  collection,
  setDoc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import Confetti from "react-confetti";
import winnerSound from "../assets/sounds/winnerSound.mp3";
import { getRankFromXP } from "../utils/rankUtils";
import { getRandomWord } from "../utils/wordPools";

export default function EndPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const playerName = new URLSearchParams(location.search).get("player") || "";

  const [poemLines, setPoemLines] = useState([]);
  const [winnerLine, setWinnerLine] = useState(null);
  const [scores, setScores] = useState({});
  const [celebrate, setCelebrate] = useState(false);
  const [aiComment, setAiComment] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // ── Real AI verdict via Anthropic API ─────────────────────────────────────
  const getAiVerdict = async (line, word) => {
    setAiLoading(true);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 100,
          messages: [{
            role: "user",
            content: `You are a sharp, warm poetry critic. In exactly 2 sentences, critique this winning poem line written for the word "${word}": "${line}". Be specific about the imagery or emotion it uses. Be encouraging but precise.`,
          }],
        }),
      });
      const data = await response.json();
      return data.content?.[0]?.text || "A striking line that earned its victory.";
    } catch {
      return "A striking line that earned its victory.";
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    const fetchPoem = async () => {
      try {
        const ref = doc(db, "rooms", roomId);
        const snap = await getDoc(ref);
        if (!snap.exists()) return;

        const data = snap.data();
        const lines = data.poemLines || [];
        const word  = data.currentWord || "";

        setPoemLines(lines);
        setScores(data.scores || {});

        if (lines.length === 0) return;

        // ── Tally votes from votesBy map ──────────────────────────────────
        // Supports both old (votes array) and new (votesBy map) format
        let winningLine = null;

        const votesByMap = data.votesBy || {};
        const hasNewVotes = Object.keys(votesByMap).length > 0;

        if (hasNewVotes) {
          const count = {};
          Object.values(votesByMap).forEach(({ lineId }) => {
            if (lineId !== null && lineId !== undefined) {
              count[lineId] = (count[lineId] || 0) + 1;
            }
          });
          if (Object.keys(count).length > 0) {
            const winningId = Object.keys(count).reduce((a, b) =>
              count[a] > count[b] ? a : b
            );
            winningLine = lines[winningId] || null;
          }
        } else {
          // Fallback to old votes array format
          const votes = data.votes || [];
          if (votes.length > 0) {
            const count = {};
            votes.forEach((i) => { count[i] = (count[i] || 0) + 1; });
            const winningIndex = Object.keys(count).reduce((a, b) =>
              count[a] > count[b] ? a : b
            );
            winningLine = lines[winningIndex] || null;
          }
        }

        // If no votes at all, pick the most contributed player
        if (!winningLine && lines.length > 0) {
          winningLine = lines[0];
        }

        setWinnerLine(winningLine);

        const audio = new Audio(winnerSound);
        audio.play().catch(() => {});
        setTimeout(() => setCelebrate(true), 500);

        // ── Get real AI verdict ───────────────────────────────────────────
        if (winningLine) {
          const verdict = await getAiVerdict(winningLine.line, word);
          setAiComment(verdict);
        }

        // ── Update scores with transaction (prevents race condition) ──────
        await runTransaction(db, async (transaction) => {
          const freshSnap = await transaction.get(ref);
          if (!freshSnap.exists() || freshSnap.data().scoreLocked) return;

          const freshData   = freshSnap.data();
          const currentScores = freshData.scores || {};
          const players     = freshData.players || [];

          // Everyone gets +2 participation XP, winner gets +10
          const updatedScores = { ...currentScores };
          players.forEach((p) => {
            updatedScores[p] = (updatedScores[p] || 0) + 2;
          });
          if (winningLine?.player) {
            updatedScores[winningLine.player] = (updatedScores[winningLine.player] || 0) + 8; // +8 on top of +2 = +10 total
          }

          transaction.update(ref, { scores: updatedScores, scoreLocked: true });
          setScores(updatedScores);
        });

        // ── Update winner's Firestore user profile ────────────────────────
        const currentUser = auth.currentUser;
        if (currentUser && winningLine?.player === currentUser.displayName) {
          const userRef  = doc(db, "users", currentUser.uid);
          const userSnap = await getDoc(userRef);

          if (userSnap.exists()) {
            const ud = userSnap.data();
            const newXP = (ud.xp || 0) + 10;
            await updateDoc(userRef, {
              xp:         newXP,
              totalDuels: (ud.totalDuels || 0) + 1,
              wins:       (ud.wins || 0) + 1,
              rank:       getRankFromXP(newXP).title,
            });
          } else {
            await setDoc(userRef, {
              name:        currentUser.displayName,
              xp:          10,
              totalDuels:  1,
              wins:        1,
              rank:        getRankFromXP(10).title,
              createdAt:   serverTimestamp(),
            });
          }
        } else if (currentUser) {
          // Non-winner still gets participation XP recorded
          const userRef  = doc(db, "users", currentUser.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const ud = userSnap.data();
            await updateDoc(userRef, {
              xp:         (ud.xp || 0) + 2,
              totalDuels: (ud.totalDuels || 0) + 1,
            });
          }
        }

        // ── Save game to archive ──────────────────────────────────────────
        const freshSnap2 = await getDoc(ref);
        if (!freshSnap2.data()?.gameSaved) {
          await addDoc(collection(db, "games"), {
            roomId,
            word,
            poemLines:  lines,
            winner:     winningLine?.player || "",
            scores:     scores,
            createdAt:  serverTimestamp(),
          });
          await updateDoc(ref, { gameSaved: true });
        }

      } catch (error) {
        console.error("Error in EndPage:", error);
      }
    };

    fetchPoem();
  }, [roomId]);

  const nextRound = async () => {
    const roomSnap = await getDoc(doc(db, "rooms", roomId));
    if (!roomSnap.exists()) return;

    const data        = roomSnap.data();
    const firstPlayer = data.players?.[0] || "";
    const theme       = data.theme || "Nature";

    await updateDoc(doc(db, "rooms", roomId), {
      poemLines:    [],
      votes:        [],
      votesBy:      {},
      currentTurn:  firstPlayer,
      currentWord:  getRandomWord(theme),
      gameStatus:   "playing",
      scoreLocked:  false,
      gameSaved:    false,
      roundStartedAt: serverTimestamp(),
    });

    navigate(`/game/${roomId}?player=${encodeURIComponent(playerName)}`);
  };

  const sharePoem = async () => {
    const text = poemLines.map((l) => `${l.player}: ${l.line}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      alert("Poem copied to clipboard.");
    } catch {
      alert("Could not copy poem.");
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#050814] text-white overflow-hidden px-4">
      {/* Background */}
      <div className="absolute inset-0 bg-[linear-gradient(115deg,#0b1020,#1e1b4b,#4c1d95,#1e1b4b,#0b1020)] opacity-20 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-purple-700 opacity-20 blur-[120px] rounded-full pointer-events-none" />

      {celebrate && <Confetti recycle={false} numberOfPieces={300} />}

      <div className="relative w-full max-w-xl mx-auto bg-[#0f172a]/85 backdrop-blur-2xl border border-white/10 rounded-2xl p-8 space-y-6 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_20px_60px_rgba(0,0,0,0.6)]">

        {/* Title */}
        <div className="text-center space-y-1">
          <p className="text-xs uppercase tracking-widest text-white/40">Battle Complete</p>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-200 via-purple-300 to-indigo-400 bg-clip-text text-transparent">
            Arena Results
          </h2>
        </div>

        {/* Full poem */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3 max-h-56 overflow-y-auto">
          {poemLines.map((line, i) => (
            <div key={i}>
              <p className="text-base italic leading-snug text-white/85">{line.line}</p>
              <p className="text-xs text-purple-400 mt-0.5">— {line.player}</p>
            </div>
          ))}
        </div>

        {/* Winner card */}
        {winnerLine && (
          <div className="text-center bg-gradient-to-r from-yellow-500/20 via-orange-500/15 to-yellow-500/20 border border-yellow-500/30 p-6 rounded-2xl shadow-[0_0_30px_rgba(234,179,8,0.15)] space-y-2">
            <p className="text-xs uppercase tracking-widest text-yellow-400/70">Arena Champion</p>
            <p className="text-xl italic text-white/90">"{winnerLine.line}"</p>
            <p className="text-sm font-semibold text-yellow-400">— {winnerLine.player}</p>
          </div>
        )}

        {/* AI Verdict */}
        <div className="bg-white/5 border border-purple-500/20 rounded-2xl p-5 space-y-2">
          <p className="text-xs uppercase tracking-widest text-purple-400">AI Verdict</p>
          {aiLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-white/40 text-sm">Analysing the winning line...</span>
            </div>
          ) : (
            <p className="text-white/70 italic text-sm leading-relaxed">{aiComment}</p>
          )}
        </div>

        {/* Scores */}
        {Object.keys(scores).length > 0 && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3">
            <p className="text-xs uppercase tracking-widest text-white/40">Rankings</p>
            {Object.entries(scores)
              .sort((a, b) => b[1] - a[1])
              .map(([player, score], i) => (
                <div key={player} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-white/30 w-4">{i + 1}</span>
                    <span className={player === winnerLine?.player ? "text-yellow-400 font-semibold" : "text-white/70"}>
                      {player}
                    </span>
                  </div>
                  <span className="text-purple-400 font-medium">{score} XP</span>
                </div>
              ))}
          </div>
        )}

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={nextRound}
            className="py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-700 to-indigo-700 shadow-[0_8px_24px_rgba(109,40,217,0.35)] hover:shadow-[0_12px_30px_rgba(109,40,217,0.5)] active:scale-[0.98] transition-all duration-200"
          >
            Next Duel
          </button>

          <button
            onClick={() => navigate("/profile")}
            className="py-3 rounded-xl font-semibold text-white bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 active:scale-[0.98] transition-all duration-200"
          >
            My Profile
          </button>

          <button
            onClick={sharePoem}
            className="py-3 rounded-xl font-semibold text-white/70 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 active:scale-[0.98] transition-all duration-200"
          >
            Share Poem
          </button>

          <button
            onClick={() => navigate("/home")}
            className="py-3 rounded-xl font-semibold text-white/70 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 active:scale-[0.98] transition-all duration-200"
          >
            Home
          </button>
        </div>

      </div>
    </div>
  );
}
