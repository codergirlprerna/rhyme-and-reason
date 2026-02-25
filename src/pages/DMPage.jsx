import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import ChatBox from "../components/ChatBox";

export default function DMPage() {
  const { userId }      = useParams();
  const { currentUser } = useAuth();
  const navigate        = useNavigate();
  const [otherUser, setOtherUser] = useState(null);
  const [loading, setLoading]     = useState(true);

  // DM path is deterministic — sort UIDs so both users hit same collection
  const dmId = [currentUser?.uid, userId].sort().join("_");
  const path = `dms/${dmId}/messages`;

  useEffect(() => {
    if (!userId) return;
    const load = async () => {
      const snap = await getDoc(doc(db, "users", userId));
      if (snap.exists()) setOtherUser(snap.data());
      setLoading(false);
    };
    load();
  }, [userId]);

  // No userId = DM inbox (list of conversations)
  if (!userId) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-screen bg-[#050814] gap-4">
        <svg width="40" height="40" fill="none" viewBox="0 0 24 24"
             stroke="#3730a3" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"/>
        </svg>
        <p className="text-slate-600 text-sm text-center leading-relaxed">
          Your messages will appear here.<br/>
          Connect with poets in a Space to start a conversation.
        </p>
        <button
          onClick={() => navigate("/spaces")}
          className="text-xs text-purple-400 border border-purple-800 px-4 py-2 rounded-lg hover:bg-purple-900/20 transition"
        >
          Browse Spaces
        </button>
      </div>
    );
  }

  if (loading) return (
    <div className="flex items-center justify-center h-full min-h-screen bg-[#050814]">
      <div className="w-5 h-5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  const displayName = otherUser?.displayName
    || otherUser?.name
    || "Poet";

  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="flex flex-col h-screen bg-[#050814]">

      {/* Top bar */}
      <div
        className="flex items-center gap-3 px-5 py-3.5 border-b shrink-0"
        style={{ borderColor: "rgba(124,58,237,0.1)", backgroundColor: "#07091a" }}
      >
        <button
          onClick={() => navigate(-1)}
          className="text-slate-600 hover:text-slate-300 transition mr-1"
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24"
               stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5"/>
          </svg>
        </button>

        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
          style={{ background: "linear-gradient(135deg,#4c1d95,#1e1b4b)" }}
        >
          {initials}
        </div>

        <div>
          <p className="text-sm font-semibold text-white">{displayName}</p>
          <p className="text-xs text-slate-600">
            {otherUser?.rank || "Poet"}
          </p>
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 min-h-0">
        <ChatBox
          path={path}
          placeholder={`Message ${displayName}...`}
        />
      </div>
    </div>
  );
}
