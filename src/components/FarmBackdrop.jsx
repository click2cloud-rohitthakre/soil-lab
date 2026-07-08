"use client";

// Self-contained illustration of a MATURE sugarcane field used as a hero
// background. Each clump has a segmented cane topped with long arching leaves.
// A dark overlay is layered on top (in the page) so white text stays readable.

function Cane({ x, baseY, h, s, cane, leaf, op = 1 }) {
  const topY = baseY - h;
  const lw = 2.4 * s;
  const L = (dx1, dy1, dx2, dy2) => `M${x} ${topY} Q ${x + dx1 * s} ${topY + dy1 * s} ${x + dx2 * s} ${topY + dy2 * s}`;
  const nodes = [0.28, 0.5, 0.72, 0.9];
  return (
    <g opacity={op}>
      {/* cane */}
      <line x1={x} y1={baseY} x2={x} y2={topY} stroke={cane} strokeWidth={lw} strokeLinecap="round" />
      {/* segment nodes */}
      {nodes.map((f, i) => (
        <line key={i} x1={x - lw * 0.6} y1={baseY - h * f} x2={x + lw * 0.6} y2={baseY - h * f} stroke="#2c5220" strokeWidth={s * 0.9} strokeLinecap="round" />
      ))}
      {/* arching leaf crown */}
      <path d={L(-16, -8, -34, 2)} stroke={leaf} strokeWidth={1.7 * s} fill="none" strokeLinecap="round" />
      <path d={L(-11, -20, -22, -30)} stroke={leaf} strokeWidth={1.7 * s} fill="none" strokeLinecap="round" />
      <path d={L(-3, -26, 0, -40)} stroke={leaf} strokeWidth={1.7 * s} fill="none" strokeLinecap="round" />
      <path d={L(11, -20, 22, -30)} stroke={leaf} strokeWidth={1.7 * s} fill="none" strokeLinecap="round" />
      <path d={L(16, -8, 34, 2)} stroke={leaf} strokeWidth={1.7 * s} fill="none" strokeLinecap="round" />
    </g>
  );
}

export default function FarmBackdrop({ className = "" }) {
  const rows = [
    { y: 168, count: 13, h: 46, s: 0.7, cane: "#7cb45f", leaf: "#8cc46a", op: 0.7 },
    { y: 196, count: 12, h: 66, s: 0.95, cane: "#6aa64c", leaf: "#79b357", op: 0.85 },
    { y: 232, count: 11, h: 92, s: 1.25, cane: "#5c9a40", leaf: "#6aa848", op: 1 },
    { y: 285, count: 9, h: 128, s: 1.7, cane: "#4d8834", leaf: "#5c9a3f", op: 1 },
  ];

  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id="fbSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cdeaf6" />
          <stop offset="55%" stopColor="#dff1e2" />
          <stop offset="100%" stopColor="#cfe6b8" />
        </linearGradient>
        <linearGradient id="fbGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7aa653" />
          <stop offset="100%" stopColor="#3f5f2c" />
        </linearGradient>
      </defs>

      {/* Sky + sun */}
      <rect width="400" height="300" fill="url(#fbSky)" />
      <circle cx="335" cy="52" r="32" fill="#f8e6a6" opacity="0.85" />
      <circle cx="335" cy="52" r="20" fill="#f6d977" opacity="0.9" />

      {/* Distant hills */}
      <path d="M0 140 Q 100 108 210 134 T 400 128 V190 H0 Z" fill="#a9d18a" opacity="0.8" />
      {/* Ground */}
      <rect x="0" y="160" width="400" height="140" fill="url(#fbGround)" />

      {/* Sugarcane clumps, back rows first */}
      {rows.map((r, ri) => {
        const gap = 400 / r.count;
        return Array.from({ length: r.count + 1 }).map((_, i) => {
          const x = i * gap + (ri % 2 ? gap / 2 : 0) - 10;
          const jitter = ((i * 37) % 11) - 5; // deterministic slight height variation
          return (
            <Cane
              key={`${ri}-${i}`}
              x={x}
              baseY={r.y}
              h={r.h + jitter}
              s={r.s}
              cane={r.cane}
              leaf={r.leaf}
              op={r.op}
            />
          );
        });
      })}
    </svg>
  );
}
