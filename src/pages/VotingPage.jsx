import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { db } from "../firebase";
import {
  doc, getDoc, updateDoc, onSnapshot, serverTimestamp
} from "firebase/firestore";

export default function VotingPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const playerName = new URLSearchParams(location.search).get("player") || "";

  const [lines, setLines] = useState([]);       // shuffled, no player names
  const [selected, setSelected] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const [loading, setLoading] = useState(true);

  // Fetch + shuffle lines once
  useEffect(() => {
    const fetchRoom = async () => {
      const snap = await getDoc(doc(db, "rooms", roomId));
      if (snap.exists()) {
        const shuffled = [...(snap.data().poemLines || [])]
          .map((l, i) => ({ ...l, id: i }))   // stable id
          .sort(() => Math.random() - 0.5);    // anonymize order
        setLines(shuffled);
      }
      setLoading(false);
    };
    fetchRoom();
  }, [roomId]);

  // Listen for gameStatus → redirect everyone together
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "rooms", roomId), (snap) => {
      if (snap.exists() && snap.data().gameStatus === "ended") {
        navigate(`/end/${roomId}?player=${encodeURIComponent(playerName)}`);
      }
    });
    return () => unsub();
  }, [roomId, navigate, playerName]);

  // Client-side countdown (just for UX pressure, not authoritative)
  useEffect(() => {
    if (hasVoted) return;
    if (timeLeft <= 0) {
      handleVote(true); // auto-submit on timeout
      return;
    }
    const t = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, hasVoted]);

  const handleVote = async (isTimeout = false) => {
    if (hasVoted) return;
    setHasVoted(true);

    try {
      const voteData = {
        voter: playerName,
        lineId: isTimeout ? null : selected,
        timestamp: serverTimestamp(),
      };

      await updateDoc(doc(db, "rooms", roomId), {
        [`votesBy.${playerName}`]: voteData,
      });

      // Check if all players have voted → end the game
      const snap = await getDoc(doc(db, "rooms", roomId));
      const data = snap.data();
      const totalPlayers = data.players?.length || 0;
      const totalVotes = Object.keys(data.votesBy || {}).length;

      if (totalVotes >= totalPlayers) {
        await updateDoc(doc(db, "rooms", roomId), {
          gameStatus: "ended"
        });
        // onSnapshot above will redirect everyone
      }
    } catch (err) {
      console.error("Vote error:", err);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#050814] flex items-center justify-center">
      <p className="text-white/60">Loading...</p>
    </div>
  );

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#050814] px-6">
      <div className="absolute w-[800px] h-[800px] bg-purple-700 opacity-20 blur-[240px] rounded-full" />

      <div className="relative w-full max-w-2xl bg-[#0f172a]/85 backdrop-blur-2xl border border-white/10 rounded-2xl p-10 space-y-8 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">

        {/* Header */}
        <div className="text-center space-y-2">
          <p className="text-xs uppercase tracking-widest text-white/50">Final Round</p>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-200 via-purple-300 to-indigo-400 bg-clip-text text-transparent">
            Vote for the Best Line
          </h2>
          <p className="text-white/50 text-sm">Lines are shown anonymously. Vote on craft, not author.</p>
        </div>

        {/* Timer */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-white/50">
            <span>Time to vote</span>
            <span className={timeLeft <= 5 ? "text-pink-400 font-semibold" : ""}>{timeLeft}s</span>
          </div>
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-1000 ease-linear"
              style={{ width: `${(timeLeft / 20) * 100}%` }}
            />
          </div>
        </div>

        {/* Lines — no player names shown */}
        <div className="space-y-3">
          {lines.map((line, i) => (
            <div
              key={line.id}
              onClick={() => !hasVoted && setSelected(line.id)}
              className={`cursor-pointer rounded-xl px-5 py-4 border transition-all duration-200 ${
                selected === line.id
                  ? "bg-purple-700/25 border-purple-500/60 shadow-[0_0_20px_rgba(147,51,234,0.2)]"
                  : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
              } ${hasVoted ? "pointer-events-none opacity-60" : ""}`}
            >
              <span className="text-white/40 text-xs mr-3">
                {String.fromCharCode(65 + i)}.
              </span>
              <span className="text-white/85 italic">"{line.line}"</span>
            </div>
          ))}
        </div>

        {/* Submit */}
        {!hasVoted ? (
          <button
            onClick={() => handleVote(false)}
            disabled={selected === null}
            className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-700 to-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_8px_24px_rgba(109,40,217,0.35)] hover:shadow-[0_12px_30px_rgba(109,40,217,0.5)] active:scale-[0.98] transition-all duration-200"
          >
            Submit Vote
          </button>
        ) : (
          <p className="text-center text-white/50 text-sm">
            Vote submitted. Waiting for others...
          </p>
        )}
      </div>
    </div>
  );
}