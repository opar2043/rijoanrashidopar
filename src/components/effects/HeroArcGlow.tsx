/**
 * design.md §6.1: a large elliptical lime dome behind the hero headline,
 * with a crisp lime rim and a slow "breathing" scale.
 */
export default function HeroArcGlow() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Soft radial dome */}
      <div
        className="absolute left-1/2 top-[-38%] h-[760px] w-[1100px] max-w-[180vw] rounded-[50%] animate-arc-breathe"
        style={{ background: "var(--glow)" }}
      />
      {/* Arc rim: a thin lime edge on the dome's lower curve */}
      <div
        className="absolute left-1/2 top-[-30%] h-[680px] w-[980px] max-w-[170vw] rounded-[50%] animate-arc-breathe"
        style={{
          borderBottom: "1px solid rgba(198, 244, 50, 0.35)",
          boxShadow: "0 40px 120px -40px rgba(198, 244, 50, 0.25)",
          maskImage: "linear-gradient(90deg, transparent 8%, #000 35%, #000 65%, transparent 92%)",
          WebkitMaskImage: "linear-gradient(90deg, transparent 8%, #000 35%, #000 65%, transparent 92%)",
        }}
      />
      {/* Fade the bottom into the page */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background" />
    </div>
  );
}
