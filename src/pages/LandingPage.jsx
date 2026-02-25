import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const features = [
    {
      title: "Anonymous Judging",
      description:
        "Submissions are evaluated without author attribution. The work speaks on its own terms — uninfluenced by reputation or social standing.",
    },
    {
      title: "Ranked Progression",
      description:
        "A persistent ranking system tracks your performance across battles, rewarding consistency and craft over time.",
    },
    {
      title: "Genre-Based Rooms",
      description:
        "Compete within defined literary traditions — sonnets, free verse, haiku, spoken word, and more. Precision matters.",
    },
    {
      title: "Timed Battles",
      description:
        "Constraints sharpen craft. Timed rounds pressure-test your ability to compose with intention under real conditions.",
    },
  ];

  const steps = [
    { num: "01", title: "Choose a Genre", desc: "Select the form that suits your practice." },
    { num: "02", title: "Enter a Timed Battle", desc: "Join an active round within your chosen genre." },
    { num: "03", title: "Submit Your Work", desc: "Compose and submit before the window closes." },
    { num: "04", title: "Community Voting", desc: "Anonymous peer judges evaluate all submissions." },
    { num: "05", title: "Ranking Updates", desc: "Results are tallied and standings are updated." },
  ];

  return (
    <div
      className="min-h-screen text-slate-200 overflow-x-hidden"
      style={{ backgroundColor: "#050814", fontFamily: "'Georgia', 'Times New Roman', serif" }}
    >
      {/* Background glow — hero only */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(124,58,237,0.18) 0%, transparent 70%)",
          zIndex: 0,
        }}
      />

      {/* ───────────── NAV ───────────── */}
      <header
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          backgroundColor: scrolled ? "rgba(5,8,20,0.92)" : "transparent",
          borderBottom: scrolled ? "1px solid rgba(124,58,237,0.15)" : "1px solid transparent",
          backdropFilter: scrolled ? "blur(12px)" : "none",
        }}
      >
        <nav className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <span
            className="text-sm tracking-[0.18em] uppercase"
            style={{ color: "#a78bfa", fontFamily: "'Georgia', serif" }}
          >
            Rhyme &amp; Reason
          </span>

          <div className="hidden md:flex items-center gap-8">
            <a
              href="#features"
              className="text-xs tracking-widest uppercase transition-colors duration-200"
              style={{ color: "#6b7280" }}
              onMouseEnter={(e) => (e.target.style.color = "#a78bfa")}
              onMouseLeave={(e) => (e.target.style.color = "#6b7280")}
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-xs tracking-widest uppercase transition-colors duration-200"
              style={{ color: "#6b7280" }}
              onMouseEnter={(e) => (e.target.style.color = "#a78bfa")}
              onMouseLeave={(e) => (e.target.style.color = "#6b7280")}
            >
              How It Works
            </a>
            <button
              onClick={() => navigate("/login")}
              className="text-xs tracking-widest uppercase px-5 py-2 transition-all duration-200"
              style={{
                border: "1px solid rgba(124,58,237,0.4)",
                color: "#a78bfa",
                background: "transparent",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#7c3aed";
                e.currentTarget.style.background = "rgba(124,58,237,0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(124,58,237,0.4)";
                e.currentTarget.style.background = "transparent";
              }}
            >
              Sign In
            </button>
          </div>

          {/* Mobile sign in */}
          <button
            onClick={() => navigate("/login")}
            className="md:hidden text-xs tracking-widest uppercase px-4 py-2"
            style={{ color: "#a78bfa", border: "1px solid rgba(124,58,237,0.4)" }}
          >
            Sign In
          </button>
        </nav>
      </header>

      {/* ───────────── HERO ───────────── */}
      <section className="relative z-10 min-h-screen flex flex-col justify-center px-6 pt-24 pb-20 max-w-6xl mx-auto">
        <p
          className="text-xs tracking-[0.3em] uppercase mb-8"
          style={{ color: "#6b21a8", fontFamily: "'Georgia', serif" }}
        >
          A Platform for Poets
        </p>

        <h1
          className="font-normal leading-tight mb-10"
          style={{
            fontFamily: "'Georgia', 'Times New Roman', serif",
            letterSpacing: "-0.02em",
            maxWidth: "860px",
            fontSize: "clamp(2.5rem, 7vw, 5rem)",
            color: "#f1f0fe",
          }}
        >
          A Competitive Platform
          <br />
          <span style={{ color: "#a78bfa" }}>for Serious Poetry.</span>
        </h1>

        <p
          className="text-base md:text-lg mb-14"
          style={{
            maxWidth: "540px",
            fontFamily: "'Georgia', serif",
            lineHeight: "1.9",
            color: "#94a3b8",
          }}
        >
          Structured genre-based poetry battles with anonymous judging and ranked
          progression. Built for writers who value craft, competition, and growth.
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => navigate("/login")}
            className="inline-block text-xs tracking-[0.2em] uppercase px-8 py-4 font-medium transition-all duration-200"
            style={{ backgroundColor: "#7c3aed", color: "#fff" }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#6d28d9")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#7c3aed")}
          >
            Enter the Platform
          </button>
          <a
            href="#features"
            className="inline-block text-xs tracking-[0.2em] uppercase px-8 py-4 transition-all duration-200"
            style={{
              border: "1px solid rgba(124,58,237,0.35)",
              color: "#a78bfa",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#7c3aed";
              e.currentTarget.style.background = "rgba(124,58,237,0.08)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(124,58,237,0.35)";
              e.currentTarget.style.background = "transparent";
            }}
          >
            Learn More
          </a>
        </div>

        {/* bottom divider */}
        <div
          className="absolute bottom-0 left-6 right-6 h-px"
          style={{ background: "linear-gradient(to right, rgba(124,58,237,0.4), transparent)" }}
        />
      </section>

      {/* ───────────── FEATURES ───────────── */}
      <section id="features" className="relative z-10 py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-20">
            <p className="text-xs tracking-[0.3em] uppercase mb-5" style={{ color: "#6b21a8" }}>
              The Platform
            </p>
            <h2
              className="font-normal"
              style={{
                fontFamily: "'Georgia', serif",
                letterSpacing: "-0.01em",
                fontSize: "clamp(1.6rem, 3vw, 2.4rem)",
                color: "#f1f0fe",
              }}
            >
              Why Rhyme and Reason
            </h2>
          </div>

          {/* grid with hairline dividers */}
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-px"
            style={{ backgroundColor: "rgba(124,58,237,0.12)" }}
          >
            {features.map((f, i) => (
              <div
                key={i}
                className="p-10 transition-colors duration-200 group"
                style={{ backgroundColor: "#050814" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#0a0d1e")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#050814")}
              >
                <div
                  className="text-xs tracking-[0.25em] uppercase mb-6"
                  style={{ color: "#7c3aed" }}
                >
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3
                  className="text-xl font-normal mb-4"
                  style={{ fontFamily: "'Georgia', serif", color: "#e2e8f0" }}
                >
                  {f.title}
                </h3>
                <p className="text-sm" style={{ color: "#64748b", lineHeight: "1.85" }}>
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── HOW IT WORKS ───────────── */}
      <section
        id="how-it-works"
        className="relative z-10 py-28 px-6"
        style={{ backgroundColor: "#040710" }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="mb-20">
            <p className="text-xs tracking-[0.3em] uppercase mb-5" style={{ color: "#6b21a8" }}>
              Process
            </p>
            <h2
              className="font-normal"
              style={{
                fontFamily: "'Georgia', serif",
                letterSpacing: "-0.01em",
                fontSize: "clamp(1.6rem, 3vw, 2.4rem)",
                color: "#f1f0fe",
              }}
            >
              How It Works
            </h2>
          </div>

          <div>
            {steps.map((step, i) => (
              <div
                key={i}
                className="flex flex-col sm:flex-row sm:items-start gap-6 sm:gap-12 py-8 border-t group"
                style={{ borderColor: "rgba(124,58,237,0.12)" }}
              >
                <span
                  className="text-xs tracking-widest shrink-0 pt-1"
                  style={{ color: "#4c1d95", fontFamily: "monospace", minWidth: "32px" }}
                >
                  {step.num}
                </span>
                <div className="flex flex-col sm:flex-row sm:items-start sm:gap-16 flex-1">
                  <h3
                    className="text-base font-normal mb-2 sm:mb-0 sm:w-48 shrink-0 transition-colors duration-200"
                    style={{ fontFamily: "'Georgia', serif", color: "#cbd5e1" }}
                  >
                    {step.title}
                  </h3>
                  <p className="text-sm" style={{ color: "#475569", lineHeight: "1.85" }}>
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
            <div className="border-t" style={{ borderColor: "rgba(124,58,237,0.12)" }} />
          </div>

          {/* Bottom CTA */}
          <div
            className="mt-20 pt-12 border-t"
            style={{ borderColor: "rgba(124,58,237,0.12)" }}
          >
            <p
              className="text-sm mb-8"
              style={{
                maxWidth: "460px",
                lineHeight: "1.9",
                fontFamily: "'Georgia', serif",
                color: "#64748b",
              }}
            >
              Competitions run continuously across all active genres. Your ranking updates
              after every completed battle.
            </p>
            <button
              onClick={() => navigate("/login")}
              className="inline-block text-xs tracking-[0.2em] uppercase px-8 py-4 transition-all duration-200"
              style={{ backgroundColor: "#7c3aed", color: "#fff" }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#6d28d9")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#7c3aed")}
            >
              Enter the Platform
            </button>
          </div>
        </div>
      </section>

      {/* ───────────── FOOTER ───────────── */}
      <footer
        className="relative z-10 py-12 px-6"
        style={{
          borderTop: "1px solid rgba(124,58,237,0.12)",
          backgroundColor: "#050814",
        }}
      >
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <span
              className="text-sm tracking-[0.18em] uppercase"
              style={{ color: "#a78bfa", fontFamily: "'Georgia', serif" }}
            >
              Rhyme &amp; Reason
            </span>
            <p className="text-xs mt-2 tracking-wide" style={{ color: "#1e1b4b" }}>
              &copy; {new Date().getFullYear()} Rhyme and Reason. All rights reserved.
            </p>
          </div>
          <nav className="flex items-center gap-6">
            {["About", "Contact", "Terms"].map((link) => (
              <a
                key={link}
                href="#"
                className="text-xs tracking-widest uppercase transition-colors duration-200"
                style={{ color: "#334155" }}
                onMouseEnter={(e) => (e.target.style.color = "#a78bfa")}
                onMouseLeave={(e) => (e.target.style.color = "#334155")}
              >
                {link}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
