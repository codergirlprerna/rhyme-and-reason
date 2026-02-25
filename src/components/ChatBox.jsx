import { useState, useEffect, useRef } from "react";
import {
  collection, addDoc, onSnapshot,
  orderBy, query, serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

export default function ChatBox({ path, placeholder = "Write something..." }) {
  const [messages, setMessages] = useState([]);
  const [text, setText]         = useState("");
  const { currentUser }         = useAuth();
  const bottomRef               = useRef(null);

  // Real-time listener
  useEffect(() => {
    if (!path) return;
    const q = query(collection(db, path), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [path]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setText("");
    try {
      await addDoc(collection(db, path), {
        text:        trimmed,
        uid:         currentUser.uid,
        displayName: currentUser.displayName || currentUser.email?.split("@")[0] || "Poet",
        createdAt:   serverTimestamp(),
      });
    } catch (e) {
      console.error("Send failed:", e);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const isMine = (msg) => msg.uid === currentUser?.uid;

  const formatTime = (ts) => {
    if (!ts) return "";
    const d = ts.toDate?.() || new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex flex-col h-full">

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
           style={{ scrollbarWidth: "thin", scrollbarColor: "#1e1b4b transparent" }}>

        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 opacity-40">
            <svg width="32" height="32" fill="none" viewBox="0 0 24 24"
                 stroke="#7c3aed" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"/>
            </svg>
            <p className="text-xs text-slate-600 tracking-wide">
              No messages yet. Start the conversation.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col gap-0.5 ${isMine(msg) ? "items-end" : "items-start"}`}
          >
            {/* Sender name */}
            {!isMine(msg) && (
              <span className="text-xs text-purple-400 px-1 font-medium">
                {msg.displayName}
              </span>
            )}

            {/* Bubble */}
            <div
              className="max-w-xs lg:max-w-md px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed"
              style={
                isMine(msg)
                  ? {
                      background:   "linear-gradient(135deg, #7c3aed, #4f46e5)",
                      color:        "#fff",
                      borderRadius: "18px 18px 4px 18px",
                    }
                  : {
                      backgroundColor: "rgba(255,255,255,0.05)",
                      border:          "1px solid rgba(255,255,255,0.07)",
                      color:           "#e2e8f0",
                      borderRadius:    "18px 18px 18px 4px",
                    }
              }
            >
              {msg.text}
            </div>

            {/* Time */}
            <span className="text-xs text-slate-700 px-1">
              {formatTime(msg.createdAt)}
            </span>
          </div>
        ))}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div
        className="px-4 py-3 border-t flex items-center gap-3"
        style={{ borderColor: "rgba(124,58,237,0.1)", backgroundColor: "#07091a" }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKey}
          placeholder={placeholder}
          className="flex-1 bg-white/5 border border-white/8 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-600 outline-none focus:border-purple-600/50 focus:ring-1 focus:ring-purple-600/20 transition-all"
        />
        <button
          onClick={send}
          disabled={!text.trim()}
          className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-150 disabled:opacity-30"
          style={{ background: "linear-gradient(135deg, #7c3aed, #4f46e5)" }}
        >
          <svg width="15" height="15" fill="none" viewBox="0 0 24 24"
               stroke="white" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"/>
          </svg>
        </button>
      </div>

    </div>
  );
}
