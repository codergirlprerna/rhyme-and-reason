// src/components/Logo.jsx
//
// USAGE:
//   <Logo />              → md size (default)
//   <Logo size="sm" />    → navbar
//   <Logo size="md" />    → default
//   <Logo size="lg" />    → login / landing hero (with tagline)
//   <Logo size="icon" />  → just the caesura mark (dash + dots)

export default function Logo({ size = "md" }) {

  // ── ICON ONLY ──────────────────────────────────────────
  if (size === "icon") {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 20" width="60" height="15">
        <defs>
          <filter id="ic-glow" x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation="2.5" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <linearGradient id="ic-dash" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#ddd6fe" stopOpacity="0"/>
            <stop offset="20%"  stopColor="#c4b5fd"/>
            <stop offset="50%"  stopColor="#e2d9f3"/>
            <stop offset="80%"  stopColor="#c4b5fd"/>
            <stop offset="100%" stopColor="#ddd6fe" stopOpacity="0"/>
          </linearGradient>
          <radialGradient id="ic-dotglow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.8"/>
            <stop offset="100%" stopColor="#4c1d95" stopOpacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="8"  cy="10" r="8"   fill="url(#ic-dotglow)"/>
        <circle cx="72" cy="10" r="8"   fill="url(#ic-dotglow)"/>
        <circle cx="8"  cy="10" r="2.8" fill="#7c3aed" filter="url(#ic-glow)"/>
        <circle cx="72" cy="10" r="2.8" fill="#7c3aed" filter="url(#ic-glow)"/>
        <line x1="16" y1="10" x2="64" y2="10"
              stroke="url(#ic-dash)" strokeWidth="2"
              strokeLinecap="round" filter="url(#ic-glow)"/>
      </svg>
    );
  }

  // ── SIZE CONFIG ─────────────────────────────────────────
  const cfg = {
    sm: {
      w: 220, h: 42,
      rhymeSize: 20, rhymeY: 24, rhymeTrack: 1,
      dashY: 30, dashX1: 95, dashX2: 160,
      dotR: 1.8,
      reasonSize: 12, reasonX: 100, reasonY: 40,
      showRule: false, showTag: false,
    },
    md: {
      w: 380, h: 72,
      rhymeSize: 34, rhymeY: 42, rhymeTrack: 0,
      dashY: 50, dashX1: 155, dashX2: 266,
      dotR: 2.2,
      reasonSize: 20, reasonX: 164, reasonY: 68,
      showRule: false, showTag: false,
    },
    lg: {
      w: 540, h: 158,
      rhymeSize: 58, rhymeY: 78, rhymeTrack: -1,
      dashY: 88, dashX1: 232, dashX2: 326,
      dotR: 2.5,
      reasonSize: 22, reasonX: 240, reasonY: 116,
      showRule: true, ruleY: 126,
      showTag: true, tagY: 143,
    },
  };

  const c = cfg[size] || cfg.md;
  const id = size; // unique id suffix for gradients

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${c.w} ${c.h}`}
      width={c.w}
      height={c.h}
    >
      <defs>
        <filter id={`glow-${id}`} x="-20%" y="-30%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="4" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id={`gsm-${id}`} x="-8%" y="-8%" width="116%" height="116%">
          <feGaussianBlur stdDeviation="1.8" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <linearGradient id={`rhyme-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#f8f7ff"/>
          <stop offset="100%" stopColor="#e2d9f3"/>
        </linearGradient>
        <linearGradient id={`reason-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#c4b5fd"/>
          <stop offset="100%" stopColor="#a78bfa"/>
        </linearGradient>
        <linearGradient id={`dash-${id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor="#f8f7ff" stopOpacity="0"/>
          <stop offset="15%"  stopColor="#ddd6fe"/>
          <stop offset="50%"  stopColor="#c4b5fd"/>
          <stop offset="85%"  stopColor="#ddd6fe"/>
          <stop offset="100%" stopColor="#f8f7ff" stopOpacity="0"/>
        </linearGradient>
        <radialGradient id={`dglow-${id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.5"/>
          <stop offset="100%" stopColor="#4c1d95" stopOpacity="0"/>
        </radialGradient>
      </defs>

      {/* RHYME */}
      <text
        x="28" y={c.rhymeY}
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize={c.rhymeSize}
        fontWeight="700"
        letterSpacing={c.rhymeTrack}
        fill={`url(#rhyme-${id})`}
        filter={`url(#gsm-${id})`}
      >Rhyme</text>

      {/* Caesura glow halo */}
      <ellipse
        cx={(c.dashX1 + c.dashX2) / 2}
        cy={c.dashY}
        rx={(c.dashX2 - c.dashX1) / 2 + 12}
        ry="10"
        fill={`url(#dglow-${id})`}
      />

      {/* The em-dash */}
      <line
        x1={c.dashX1} y1={c.dashY}
        x2={c.dashX2} y2={c.dashY}
        stroke={`url(#dash-${id})`}
        strokeWidth="2.5"
        strokeLinecap="round"
        filter={`url(#glow-${id})`}
      />

      {/* Pause dots */}
      <circle cx={c.dashX1 - 4} cy={c.dashY} r={c.dotR} fill="#7c3aed" opacity="0.6"/>
      <circle cx={c.dashX2 + 4} cy={c.dashY} r={c.dotR} fill="#7c3aed" opacity="0.6"/>

      {/* & Reason — italic, dimmer */}
      <text
        x={c.reasonX}
        y={c.reasonY}
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize={c.reasonSize}
        fontWeight="400"
        fontStyle="italic"
        letterSpacing="1"
        fill={`url(#reason-${id})`}
        opacity="0.85"
      >&amp; Reason</text>

      {/* Rule */}
      {c.showRule && (
        <line
          x1="28" y1={c.ruleY}
          x2={c.w - 24} y2={c.ruleY}
          stroke="#1e1b4b" strokeWidth="0.6"
        />
      )}

      {/* Tagline + stanza lines */}
      {c.showTag && (
        <>
          <text
            x="28" y={c.tagY}
            fontFamily="Georgia, serif"
            fontSize="8" letterSpacing="5"
            fill="#2e1065"
          >where verse meets competition</text>
          <line x1={c.w/2 - 44} y1={c.tagY + 10} x2={c.w/2 + 44} y2={c.tagY + 10}
                stroke="#1e1b4b" strokeWidth="0.8"/>
          <line x1={c.w/2 - 28} y1={c.tagY + 17} x2={c.w/2 + 28} y2={c.tagY + 17}
                stroke="#1e1b4b" strokeWidth="0.6" opacity="0.5"/>
          <line x1={c.w/2 - 14} y1={c.tagY + 22} x2={c.w/2 + 14} y2={c.tagY + 22}
                stroke="#1e1b4b" strokeWidth="0.4" opacity="0.3"/>
        </>
      )}
    </svg>
  );
}
