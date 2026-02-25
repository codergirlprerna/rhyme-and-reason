import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  doc, getDoc, updateDoc, arrayUnion,
  collection, onSnapshot, query, orderBy,
  addDoc, serverTimestamp, setDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

// ── SPACE THEMES ──────────────────────────────────────────────────
const THEMES = {
  dark: {
    name: "Dark Verse",
    desc: "Shadow, grief, the abyss",
    tagline: "ink bleeds where words cannot reach",
    // Midnight — cold silver-blue, moonlit, gothic
    accent:     "#94a3b8",   // cool silver
    accentSoft: "#0f172a",   // midnight navy
    accentGlow: "rgba(148,163,184,0.08)",
    bg:         "#040608",   // near-black with blue undertone
    panel:      "#060a10",
    border:     "rgba(148,163,184,0.08)",
    msgMine:    "linear-gradient(135deg,#0f172a,#1e293b)",
    animation:  "moonFog",
    font:       "Georgia, 'Times New Roman', serif",
  },
  love: {
    name: "Love & Longing",
    desc: "Ache, romance, devotion",
    tagline: "every word written in candlelight",
    // Candlelit — deep burgundy bleeding into warm amber gold
    accent:     "#fb923c",   // warm amber
    accentSoft: "#7c2d12",   // deep burgundy
    accentGlow: "rgba(251,146,60,0.1)",
    bg:         "#09050202", // very deep warm black
    panel:      "#0d0703",
    border:     "rgba(251,146,60,0.1)",
    msgMine:    "linear-gradient(135deg,#7c2d12,#9a3412)",
    animation:  "candle",
    font:       "Georgia, 'Times New Roman', serif",
  },
  nature: {
    name: "Nature",
    desc: "Earth, wind, seasons",
    tagline: "the living world in verse",
    accent:     "#4ade80",
    accentSoft: "#14532d",
    accentGlow: "rgba(74,222,128,0.08)",
    bg:         "#030a05",
    panel:      "#050f07",
    border:     "rgba(74,222,128,0.1)",
    msgMine:    "linear-gradient(135deg,#14532d,#166534)",
    animation:  "float",
    font:       "Georgia, 'Times New Roman', serif",
  },
  haiku: {
    name: "Haiku",
    desc: "Brevity, stillness, Zen",
    tagline: "seventeen syllables of truth",
    accent:     "#d97706",
    accentSoft: "#78350f",
    accentGlow: "rgba(217,119,6,0.08)",
    bg:         "#080600",
    panel:      "#0d0a02",
    border:     "rgba(217,119,6,0.1)",
    msgMine:    "linear-gradient(135deg,#78350f,#92400e)",
    animation:  "ripple",
    font:       "Georgia, 'Times New Roman', serif",
  },
  scifi: {
    name: "Sci-Fi",
    desc: "Cosmos, futures, machines",
    tagline: "verse beyond the stars",
    accent:     "#22d3ee",
    accentSoft: "#0c4a6e",
    accentGlow: "rgba(34,211,238,0.08)",
    bg:         "#00080a",
    panel:      "#000d12",
    border:     "rgba(34,211,238,0.1)",
    msgMine:    "linear-gradient(135deg,#0c4a6e,#075985)",
    animation:  "grid",
    font:       "'Courier New', monospace",
  },
  spoken: {
    name: "Spoken Word",
    desc: "Rhythm, performance, voice",
    tagline: "poetry as sound",
    accent:     "#fbbf24",
    accentSoft: "#92400e",
    accentGlow: "rgba(251,191,36,0.08)",
    bg:         "#080500",
    panel:      "#0d0800",
    border:     "rgba(251,191,36,0.1)",
    msgMine:    "linear-gradient(135deg,#92400e,#b45309)",
    animation:  "spotlight",
    font:       "Georgia, 'Times New Roman', serif",
  },
  surreal: {
    name: "Surreal",
    desc: "Dreams, absurdity, the strange",
    tagline: "logic optional",
    accent:     "#c084fc",
    accentSoft: "#4a044e",
    accentGlow: "rgba(192,132,252,0.1)",
    bg:         "#05000a",
    panel:      "#080010",
    border:     "rgba(192,132,252,0.1)",
    msgMine:    "linear-gradient(135deg,#4a044e,#6b21a8)",
    animation:  "shift",
    font:       "Georgia, 'Times New Roman', serif",
  },
  political: {
    name: "Political",
    desc: "Protest, power, resistance",
    tagline: "words as weapons",
    accent:     "#e5e7eb",
    accentSoft: "#1c1917",
    accentGlow: "rgba(229,231,235,0.04)",
    bg:         "#030303",
    panel:      "#080808",
    border:     "rgba(255,255,255,0.06)",
    msgMine:    "linear-gradient(135deg,#1c1917,#292524)",
    animation:  "none",
    font:       "'Courier New', monospace",
  },
};

// ── PARSE HEX TO RGB ─────────────────────────────────────────────
function hex2rgb(hex) {
  const clean = hex.replace("#","").slice(0,6);
  return {
    r: parseInt(clean.slice(0,2),16)||0,
    g: parseInt(clean.slice(2,4),16)||0,
    b: parseInt(clean.slice(4,6),16)||0,
  };
}

// ── AMBIENT CANVAS ────────────────────────────────────────────────
function AmbientCanvas({ type, accent, bg }) {
  const canvasRef = useRef(null);
  const frameRef  = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || type === "none") return;

    const ctx = canvas.getContext("2d");
    let W = canvas.width  = canvas.offsetWidth  || 800;
    let H = canvas.height = canvas.offsetHeight || 600;
    let t = 0;
    let running = true;

    const onResize = () => {
      W = canvas.width  = canvas.offsetWidth  || 800;
      H = canvas.height = canvas.offsetHeight || 600;
    };
    window.addEventListener("resize", onResize);

    const { r, g, b } = hex2rgb(accent);

    // ── MOON FOG (Dark Verse) — cold silver wisps ─────
    const moonFog = () => {
      // Moon glow at top-right corner
      const moon = { x: W * 0.82, y: H * 0.12 };
      // Fog wisps drifting slowly across
      const wisps = Array.from({ length: 6 }, (_, i) => ({
        x:  Math.random() * W,
        y:  H * 0.3 + Math.random() * H * 0.5,
        w:  120 + Math.random() * 200,
        h:  30  + Math.random() * 50,
        vx: 0.15 + Math.random() * 0.2,
        o:  0.06 + Math.random() * 0.08,
        phase: Math.random() * Math.PI * 2,
      }));

      const draw = () => {
        ctx.clearRect(0, 0, W, H);

        // Moon glow
        const moonGrd = ctx.createRadialGradient(moon.x, moon.y, 0, moon.x, moon.y, 160);
        moonGrd.addColorStop(0,   "rgba(200,220,255,0.06)");
        moonGrd.addColorStop(0.4, "rgba(148,163,184,0.04)");
        moonGrd.addColorStop(1,   "rgba(148,163,184,0)");
        ctx.fillStyle = moonGrd;
        ctx.fillRect(0, 0, W, H);

        // Fog wisps
        t += 0.003;
        wisps.forEach(wsp => {
          wsp.x += wsp.vx;
          if (wsp.x > W + wsp.w) wsp.x = -wsp.w;

          const wobble = Math.sin(t + wsp.phase) * 8;
          const grd = ctx.createRadialGradient(
            wsp.x, wsp.y + wobble, 0,
            wsp.x, wsp.y + wobble, wsp.w
          );
          grd.addColorStop(0,   `rgba(180,200,230,${wsp.o})`);
          grd.addColorStop(0.5, `rgba(148,163,184,${wsp.o * 0.4})`);
          grd.addColorStop(1,   `rgba(148,163,184,0)`);
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.ellipse(wsp.x, wsp.y + wobble, wsp.w, wsp.h, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      };
      return draw;
    };

    // ── CANDLE (Love & Longing) — warm amber flicker ──
    const candle = () => {
      let flickerPhase = 0;
      // Warm glow emanating from bottom center, like a candle on a table
      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        t += 0.02;
        flickerPhase += 0.05 + Math.random() * 0.03;

        // Candle flicker — subtle random variance
        const flicker   = 0.85 + Math.sin(flickerPhase * 3.7) * 0.08 + Math.random() * 0.07;
        const warmth    = 0.85 + Math.sin(flickerPhase * 2.1) * 0.1;

        // Main warm pool from bottom
        const grd = ctx.createRadialGradient(W/2, H * 1.1, 0, W/2, H * 0.6, H * 0.9);
        grd.addColorStop(0,   `rgba(251,146,60,${0.12 * flicker})`);   // warm amber core
        grd.addColorStop(0.3, `rgba(220,80,40,${0.07 * warmth})`);     // deeper orange
        grd.addColorStop(0.6, `rgba(124,45,18,${0.04})`);              // burgundy fade
        grd.addColorStop(1,   `rgba(124,45,18,0)`);
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);

        // Secondary smaller glow at center — like candlelight catching faces
        const grd2 = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, W * 0.3);
        grd2.addColorStop(0, `rgba(251,191,36,${0.04 * flicker})`);
        grd2.addColorStop(1, `rgba(251,191,36,0)`);
        ctx.fillStyle = grd2;
        ctx.fillRect(0, 0, W, H);
      };
      return draw;
    };

    // ── FLOAT (Nature) — firefly particles ────────────
    const float = () => {
      const pts = Array.from({ length: 35 }, () => ({
        x:     Math.random() * W,
        y:     H + Math.random() * H,
        size:  1 + Math.random() * 2.5,
        speed: 0.3 + Math.random() * 0.6,
        o:     0.15 + Math.random() * 0.35,
        drift: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
      }));
      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        t += 0.01;
        pts.forEach(p => {
          p.y -= p.speed;
          p.x += p.drift + Math.sin(t + p.phase) * 0.3;
          if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
          const pulse = 0.6 + 0.4 * Math.sin(t * 2 + p.phase);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r},${g},${b},${p.o * pulse})`;
          ctx.fill();
          // soft glow around each particle
          const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
          grd.addColorStop(0, `rgba(${r},${g},${b},${p.o * 0.3 * pulse})`);
          grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2);
          ctx.fill();
        });
      };
      return draw;
    };

    // ── RIPPLE (Haiku) — still water rings ────────────
    const ripple = () => {
      const rings = [];
      let nextAt  = 0;
      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        t++;
        if (t > nextAt) {
          rings.push({ x: W/2, y: H/2, r: 0, max: Math.min(W, H) * 0.42 });
          nextAt = t + 150;
        }
        rings.forEach(rg => { rg.r += 0.7; });
        for (let i = rings.length - 1; i >= 0; i--) {
          const rg      = rings[i];
          const progress = rg.r / rg.max;
          const alpha    = (1 - progress) * 0.18;
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
          ctx.lineWidth   = 1.5;
          ctx.stroke();
          if (rg.r >= rg.max) rings.splice(i, 1);
        }
      };
      return draw;
    };

    // ── GRID (Sci-Fi) — scanning grid ─────────────────
    const grid = () => {
      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        t += 0.006;
        // Grid lines
        ctx.strokeStyle = `rgba(${r},${g},${b},0.07)`;
        ctx.lineWidth   = 0.5;
        for (let x = 0; x < W; x += 44) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
        for (let y = 0; y < H; y += 44) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
        // Scan line
        const sy  = ((t * 70) % (H + 40)) - 20;
        const sg  = ctx.createLinearGradient(0, sy - 30, 0, sy + 30);
        sg.addColorStop(0,   `rgba(${r},${g},${b},0)`);
        sg.addColorStop(0.5, `rgba(${r},${g},${b},0.12)`);
        sg.addColorStop(1,   `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = sg;
        ctx.fillRect(0, sy - 30, W, 60);
        // Corner glow
        const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.5);
        cg.addColorStop(0, `rgba(${r},${g},${b},0.04)`);
        cg.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, W, H);
      };
      return draw;
    };

    // ── SPOTLIGHT (Spoken Word) — stage light ─────────
    const spotlight = () => {
      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        t += 0.005;
        const cx  = W / 2 + Math.sin(t) * W * 0.18;
        const grd = ctx.createRadialGradient(cx, -50, 0, cx, H * 0.4, H);
        grd.addColorStop(0,   `rgba(${r},${g},${b},0.1)`);
        grd.addColorStop(0.35,`rgba(${r},${g},${b},0.05)`);
        grd.addColorStop(1,   `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);
      };
      return draw;
    };

    // ── SHIFT (Surreal) — dreamlike color drift ────────
    const shift = () => {
      const points = [[0.25,0.3],[0.75,0.55],[0.5,0.75],[0.2,0.65],[0.8,0.25]];
      const draw = () => {
        ctx.clearRect(0, 0, W, H);
        t += 0.004;
        points.forEach(([px, py], i) => {
          const x   = W * px + Math.sin(t + i * 1.3) * W * 0.18;
          const y   = H * py + Math.cos(t * 0.8 + i) * H * 0.15;
          const grd = ctx.createRadialGradient(x, y, 0, x, y, W * 0.32);
          grd.addColorStop(0, `rgba(${r},${g},${b},0.08)`);
          grd.addColorStop(1, `rgba(${r},${g},${b},0)`);
          ctx.fillStyle = grd;
          ctx.fillRect(0, 0, W, H);
        });
      };
      return draw;
    };

    const drawFns = { moonFog, candle, float, ripple, grid, spotlight, shift };
    const getDraw = drawFns[type];
    if (!getDraw) return;

    const drawFn = getDraw();
    const loop   = () => {
      if (!running) return;
      drawFn();
      frameRef.current = requestAnimationFrame(loop);
    };
    loop();

    return () => {
      running = false;
      window.removeEventListener("resize", onResize);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [type, accent]);

  if (type === "none") return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}

// ── CHAT ──────────────────────────────────────────────────────────
function Chat({ path, placeholder, theme }) {
  const [messages, setMessages] = useState([]);
  const [text, setText]         = useState("");
  const { currentUser }         = useAuth();
  const bottomRef               = useRef(null);

  useEffect(() => {
    if (!path) return;
    const q = query(collection(db, path), orderBy("createdAt", "asc"));
    return onSnapshot(q, snap =>
      setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
  }, [path]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setText("");
    await addDoc(collection(db, path), {
      text:        trimmed,
      uid:         currentUser.uid,
      displayName: currentUser.displayName || currentUser.email?.split("@")[0] || "Poet",
      createdAt:   serverTimestamp(),
    });
  };

  const isMine  = msg => msg.uid === currentUser?.uid;
  const fmtTime = ts  => ts
    ? (ts.toDate?.() ?? new Date(ts)).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" })
    : "";

  return (
    <div className="flex flex-col h-full" style={{ position:"relative", zIndex:1 }}>

      {/* Messages area */}
      <div
        className="flex-1 overflow-y-auto px-5 py-5 space-y-4"
        style={{ scrollbarWidth:"thin", scrollbarColor:`${theme.accentSoft} transparent` }}
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-4" style={{ opacity:.35 }}>
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{ border:`1px solid ${theme.accent}40`, color:theme.accent }}
            >
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"/>
              </svg>
            </div>
            <div className="text-center">
              <p className="text-sm mb-1 italic" style={{ color:theme.accent, fontFamily:theme.font }}>
                {theme.tagline}
              </p>
              <p className="text-xs" style={{ color:"rgba(255,255,255,0.2)" }}>
                Be the first to speak.
              </p>
            </div>
          </div>
        )}

        {messages.map((msg, i) => {
          const mine = isMine(msg);
          return (
            <div
              key={msg.id}
              className="flex flex-col gap-1"
              style={{
                alignItems:       mine ? "flex-end" : "flex-start",
                animation:        "fadeUp .3s ease both",
                animationDelay:   `${Math.min(i * 0.03, 0.5)}s`,
              }}
            >
              {!mine && (
                <span className="text-xs px-1 font-semibold"
                      style={{ color:theme.accent, fontFamily:theme.font }}>
                  {msg.displayName}
                </span>
              )}
              <div
                className="max-w-xs lg:max-w-md px-4 py-2.5 text-sm leading-relaxed"
                style={{
                  background:   mine ? theme.msgMine : "rgba(255,255,255,0.04)",
                  border:       mine ? "none"        : `1px solid ${theme.border}`,
                  borderRadius: mine ? "18px 18px 4px 18px" : "4px 18px 18px 18px",
                  color:        "#f1f0fe",
                  fontFamily:   theme.font,
                  boxShadow:    mine ? `0 4px 24px ${theme.accentGlow}` : "none",
                }}
              >
                {msg.text}
              </div>
              <span className="text-xs px-1" style={{ color:"rgba(255,255,255,0.15)" }}>
                {fmtTime(msg.createdAt)}
              </span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div
        className="px-4 py-3 flex items-center gap-3 border-t"
        style={{
          borderColor:     theme.border,
          backgroundColor: `${theme.panel}f0`,
          backdropFilter:  "blur(16px)",
        }}
      >
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }}}
          placeholder={placeholder}
          className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none transition-all duration-200"
          style={{
            backgroundColor: "rgba(255,255,255,0.04)",
            border:          `1px solid ${theme.border}`,
            color:           "#f1f0fe",
            fontFamily:      theme.font,
          }}
          onFocus={e => e.target.style.borderColor = theme.accent + "80"}
          onBlur={e  => e.target.style.borderColor = theme.border}
        />
        <button
          onClick={send}
          disabled={!text.trim()}
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-25 transition-all"
          style={{ background:`linear-gradient(135deg,${theme.accent},${theme.accentSoft})` }}
        >
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

// ── MAIN PAGE ─────────────────────────────────────────────────────
export default function SpaceRoomPage() {
  const { spaceId }               = useParams();
  const { currentUser, userData } = useAuth();
  const navigate                  = useNavigate();
  const theme                     = THEMES[spaceId] || THEMES.dark;

  const [members,     setMembers]     = useState([]);
  const [requests,    setRequests]    = useState([]);
  const [connections, setConnections] = useState([]);
  const [tab,         setTab]         = useState("chat");
  const [entered,     setEntered]     = useState(false);

  // Fade in on space change
  useEffect(() => {
    setEntered(false);
    const id = setTimeout(() => setEntered(true), 60);
    return () => clearTimeout(id);
  }, [spaceId]);

  // Live members
  useEffect(() => {
    return onSnapshot(
      collection(db, "spaces", spaceId, "members"),
      snap => setMembers(snap.docs.map(d => ({ uid: d.id, ...d.data() })))
    );
  }, [spaceId]);

  // Register self as member
  useEffect(() => {
    if (!currentUser) return;
    setDoc(doc(db, "spaces", spaceId, "members", currentUser.uid), {
      uid:         currentUser.uid,
      displayName: currentUser.displayName || currentUser.email?.split("@")[0] || "Poet",
      interests:   userData?.interests || [],
    }, { merge: true });
  }, [currentUser, spaceId, userData]);

  // Load connections + sent requests
  useEffect(() => {
    if (!currentUser) return;
    getDoc(doc(db, "users", currentUser.uid)).then(s => {
      if (s.exists()) {
        setConnections(s.data().connections  || []);
        setRequests(s.data().sentRequests    || []);
      }
    });
  }, [currentUser]);

  const compat = (mi = []) => {
    const my = userData?.interests || [];
    if (!my.length || !mi.length) return 0;
    const shared = my.filter(i => mi.includes(i));
    return Math.round(shared.length / new Set([...my, ...mi]).size * 100);
  };

  const sendRequest = async uid => {
    await addDoc(collection(db, "users", uid, "requests"), {
      from:      currentUser.uid,
      fromName:  currentUser.displayName || currentUser.email?.split("@")[0],
      createdAt: serverTimestamp(),
      status:    "pending",
    });
    await updateDoc(doc(db, "users", currentUser.uid), { sentRequests: arrayUnion(uid) });
    setRequests(prev => [...prev, uid]);
  };

  const isSelf      = uid => uid === currentUser?.uid;
  const isConnected = uid => connections.includes(uid);
  const isRequested = uid => requests.includes(uid);
  const others      = members.filter(m => !isSelf(m.uid));

  return (
    <>
      <style>{`
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(10px); }
          to   { opacity:1; transform:translateY(0);    }
        }
      `}</style>

      <div
        className="flex h-screen overflow-hidden"
        style={{
          backgroundColor: theme.bg,
          opacity:         entered ? 1 : 0,
          transition:      "opacity .45s ease, background-color .5s ease",
        }}
      >

        {/* ── LEFT: Space switcher ─────────────────────── */}
        <div
          className="hidden md:flex flex-col w-48 shrink-0 border-r overflow-y-auto py-4 px-2"
          style={{ backgroundColor: theme.panel, borderColor: theme.border }}
        >
          <p className="text-xs uppercase tracking-widest px-2 mb-3"
             style={{ color:"rgba(255,255,255,0.18)" }}>
            Spaces
          </p>
          {Object.entries(THEMES).map(([id, th]) => {
            const active = id === spaceId;
            return (
              <button
                key={id}
                onClick={() => navigate(`/spaces/${id}`)}
                className="flex items-center gap-2 px-2 py-2 rounded-lg text-left transition-all text-xs mb-0.5"
                style={{
                  backgroundColor: active ? th.accentGlow : "transparent",
                  color:           active ? th.accent     : "rgba(255,255,255,0.22)",
                  borderLeft:      active ? `2px solid ${th.accent}` : "2px solid transparent",
                }}
              >
                <span style={{ fontSize:"10px", color: active ? th.accent : "rgba(255,255,255,0.2)" }}>#</span>
                {th.name}
              </button>
            );
          })}
        </div>

        {/* ── CENTER: Chat with ambient bg ─────────────── */}
        <div className="flex-1 flex flex-col relative overflow-hidden">
          <AmbientCanvas type={theme.animation} accent={theme.accent} bg={theme.bg} />

          {/* Top bar */}
          <div
            className="flex items-center justify-between px-5 py-4 border-b shrink-0"
            style={{
              borderColor:     theme.border,
              backgroundColor: `${theme.panel}dd`,
              backdropFilter:  "blur(14px)",
              position:        "relative",
              zIndex:          10,
            }}
          >
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold" style={{ color: theme.accent }}>#</span>
              <div>
                <h2 className="text-sm font-semibold text-white" style={{ fontFamily: theme.font }}>
                  {theme.name}
                </h2>
                <p className="text-xs italic" style={{ color: theme.accent, opacity: .65 }}>
                  {theme.tagline}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full animate-pulse"
                     style={{ backgroundColor: theme.accent }} />
                <span className="text-xs" style={{ color:"rgba(255,255,255,0.28)" }}>
                  {members.length} poet{members.length !== 1 ? "s" : ""}
                </span>
              </div>
              <button
                className="md:hidden text-xs px-3 py-1 rounded-lg border"
                style={{ borderColor: theme.border, color: theme.accent }}
                onClick={() => setTab(tab === "chat" ? "members" : "chat")}
              >
                {tab === "chat" ? "Members" : "Chat"}
              </button>
            </div>
          </div>

          <div className={`flex-1 min-h-0 relative ${tab === "members" ? "hidden md:flex" : "flex"} flex-col`}>
            <Chat
              path={`spaces/${spaceId}/messages`}
              placeholder={`Message #${theme.name}...`}
              theme={theme}
            />
          </div>
        </div>

        {/* ── RIGHT: Members ───────────────────────────── */}
        <div
          className={`w-60 shrink-0 border-l flex-col overflow-hidden ${tab === "members" ? "flex" : "hidden md:flex"}`}
          style={{ backgroundColor: theme.panel, borderColor: theme.border }}
        >
          <div className="px-4 py-4 border-b" style={{ borderColor: theme.border }}>
            <p className="text-xs uppercase tracking-widest"
               style={{ color:"rgba(255,255,255,0.22)" }}>
              Members — {members.length}
            </p>
          </div>

          <div
            className="flex-1 overflow-y-auto px-3 py-3 space-y-2"
            style={{ scrollbarWidth:"thin", scrollbarColor:`${theme.accentSoft} transparent` }}
          >
            {/* Self */}
            <div
              className="flex items-center gap-2.5 px-2 py-2 rounded-lg"
              style={{ backgroundColor: theme.accentGlow }}
            >
              <div className="relative shrink-0">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ background:`linear-gradient(135deg,${theme.accent},${theme.accentSoft})` }}
                >
                  {(currentUser?.displayName || "P").slice(0,2).toUpperCase()}
                </div>
                <div className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-green-500 border border-black" />
              </div>
              <div>
                <p className="text-xs font-semibold truncate" style={{ color: theme.accent }}>
                  {currentUser?.displayName || currentUser?.email?.split("@")[0]}
                </p>
                <p className="text-xs" style={{ color:"rgba(255,255,255,0.2)" }}>you</p>
              </div>
            </div>

            {/* Other members */}
            {others.map(member => {
              const score     = compat(member.interests);
              const connected = isConnected(member.uid);
              const requested = isRequested(member.uid);
              return (
                <div
                  key={member.uid}
                  className="flex flex-col gap-2 px-2 py-2.5 rounded-lg border transition-all"
                  style={{ backgroundColor:"rgba(255,255,255,0.02)", borderColor:theme.border }}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{ background:`linear-gradient(135deg,${theme.accentSoft},rgba(0,0,0,.6))` }}
                    >
                      {(member.displayName || "P").slice(0,2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-white truncate">{member.displayName}</p>
                      {score > 0 && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <div className="flex-1 h-0.5 rounded-full bg-white/5">
                            <div
                              className="h-0.5 rounded-full transition-all duration-1000"
                              style={{
                                width:      `${score}%`,
                                background: `linear-gradient(to right,${theme.accentSoft},${theme.accent})`,
                              }}
                            />
                          </div>
                          <span style={{ color:theme.accent, fontSize:"9px" }}>{score}%</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => navigate(`/dm/${member.uid}`)}
                      className="flex-1 py-1 rounded-lg text-xs font-medium transition-all"
                      style={{
                        backgroundColor: "rgba(255,255,255,0.04)",
                        border:          `1px solid ${theme.border}`,
                        color:           "rgba(255,255,255,0.35)",
                      }}
                    >
                      DM
                    </button>
                    {!connected && !requested && (
                      <button
                        onClick={() => sendRequest(member.uid)}
                        className="flex-1 py-1 rounded-lg text-xs font-medium text-white transition-all"
                        style={{ background:`linear-gradient(135deg,${theme.accent},${theme.accentSoft})` }}
                      >
                        Connect
                      </button>
                    )}
                    {requested && (
                      <span className="flex-1 py-1 rounded-lg text-xs text-center"
                            style={{ color:"rgba(255,255,255,0.2)", backgroundColor:"rgba(255,255,255,0.02)" }}>
                        Sent
                      </span>
                    )}
                    {connected && (
                      <span className="flex-1 py-1 rounded-lg text-xs text-center"
                            style={{ color:theme.accent, backgroundColor:theme.accentGlow }}>
                        Connected
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {others.length === 0 && (
              <p className="text-xs text-center pt-10 leading-relaxed"
                 style={{ color:"rgba(255,255,255,0.14)", fontFamily:theme.font }}>
                No other poets here yet.<br/>
                <span style={{ color:theme.accent }}>Be the first.</span>
              </p>
            )}
          </div>
        </div>

      </div>
    </>
  );
}
