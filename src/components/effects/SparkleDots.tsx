/**
 * design.md §6.2: tiny lime diamonds scattered over the canvas, twinkling
 * out of phase. Positions are fixed (not random) so server and client markup match.
 */
const DOTS = [
  { x: 6, y: 18, s: 6, d: 0 },
  { x: 14, y: 62, s: 4, d: 1.1 },
  { x: 22, y: 34, s: 3, d: 2.2 },
  { x: 31, y: 80, s: 5, d: 0.6 },
  { x: 41, y: 12, s: 3, d: 1.7 },
  { x: 48, y: 52, s: 4, d: 2.8 },
  { x: 57, y: 26, s: 6, d: 0.3 },
  { x: 64, y: 72, s: 3, d: 1.4 },
  { x: 72, y: 40, s: 5, d: 2.5 },
  { x: 79, y: 14, s: 4, d: 0.9 },
  { x: 86, y: 58, s: 3, d: 2 },
  { x: 93, y: 30, s: 6, d: 1.2 },
  { x: 97, y: 84, s: 4, d: 0.4 },
  { x: 3, y: 90, s: 3, d: 2.6 },
];

export default function SparkleDots({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 -z-10 ${className}`}>
      {DOTS.map((dot, i) => (
        <span
          key={i}
          className="absolute block rotate-45 bg-accent-soft animate-twinkle"
          style={{
            left: `${dot.x}%`,
            top: `${dot.y}%`,
            width: dot.s,
            height: dot.s,
            animationDelay: `${dot.d}s`,
            boxShadow: "0 0 8px rgba(228, 255, 154, 0.6)",
          }}
        />
      ))}
    </div>
  );
}
