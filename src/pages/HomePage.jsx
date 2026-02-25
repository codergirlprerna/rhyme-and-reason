import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const [roomId, setRoomId] = useState("");
  const navigate = useNavigate();

  const handleJoin = () => {
    if (roomId) navigate(`/lobby/${roomId}`);
  };

  const handleCreate = () => {
    const newRoom = Math.random().toString(36).substring(2, 8);
    navigate(`/lobby/${newRoom}`);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden px-6 bg-[#050814]">
      <div className="absolute inset-0 bg-[linear-gradient(115deg,#0b1020,#1e1b4b,#4c1d95,#1e1b4b,#0b1020)] bg-400% animate-gradient-x opacity-30"></div>

      <div className="absolute w-[800px] h-[800px] bg-purple-700 opacity-20 blur-[220px] rounded-full"></div>

      <div className="relative w-full max-w-md bg-[#0f172a]/85 backdrop-blur-2xl border border-white/10 rounded-2xl pt-10 px-10 pb-12 space-y-6 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_20px_60px_rgba(0,0,0,0.6)] animate-[fadeIn_0.8s_ease-out]">
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-extrabold tracking-[-0.02em] leading-[1.05] bg-gradient-to-r from-gray-200 via-purple-300 to-indigo-400 bg-clip-text text-transparent">
            Rhyme &amp; Reason
          </h1>
          <p className="text-white/65 text-sm">Where words become meaning and rhythm.</p>
        </div>

        {/* Room Input */}
        <input
          type="text"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleJoin(); }}
          placeholder="Enter Room ID"
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/90 placeholder-gray-500 hover:border-white/20 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:shadow-[0_0_0_3px_rgba(147,51,234,0.18)] outline-none transition-all duration-200"
        />

        {/* Join Button */}
        <button
          onClick={handleJoin}
          className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-700 to-indigo-700 shadow-[0_8px_24px_rgba(109,40,217,0.35)] hover:shadow-[0_12px_30px_rgba(109,40,217,0.5)] active:scale-[0.98] transition-all duration-200"
        >
          Join Room
        </button>

        {/* Create Button */}
        <button
          onClick={handleCreate}
          className="w-full py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-700 to-indigo-700 shadow-[0_8px_24px_rgba(109,40,217,0.35)] hover:shadow-[0_12px_30px_rgba(109,40,217,0.5)] active:scale-[0.98] transition-all duration-200"
        >
          Create Room
        </button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-xs text-white/30 uppercase tracking-widest">or</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Profile Button */}
        <button
          onClick={() => navigate("/profile")}
          className="w-full py-3 rounded-xl font-semibold text-white/70 bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 hover:text-white active:scale-[0.98] transition-all duration-200"
        >
          View My Profile
        </button>
      </div>
    </div>
  );
}
