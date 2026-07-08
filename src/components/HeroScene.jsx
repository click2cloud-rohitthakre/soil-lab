"use client";

// Small leafy vegetable-crop bush, reused to build the farm-field background.
const Bush = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx="0" cy="3" rx="15" ry="7" fill="#2f7d40" />
    <ellipse cx="-6" cy="-2" rx="8" ry="7" fill="#3d9a50" />
    <ellipse cx="6" cy="-2" rx="8" ry="7" fill="#4faf60" />
    <ellipse cx="0" cy="-6" rx="8" ry="7" fill="#5cbf6d" />
  </g>
);

// Stylized illustration of the AgriPilot.ai soil-testing analyzer, modeled on the
// real product (white 3D body, blue + orange accents, tilted soil-profile screen,
// side probes, sample vials) set in a vegetable farm field.
// Self-contained SVG — always renders offline and scales crisply.
export default function HeroScene({ className = "" }) {
  const farRow = [20, 80, 140, 200, 260, 320, 380, 440, 500];
  const midRow = [0, 65, 130, 195, 260, 325, 390, 455, 520];

  return (
    <svg
      viewBox="0 0 520 400"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label="AgriPilot.ai AI-based soil testing machine in a vegetable field"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cfeaf9" />
          <stop offset="100%" stopColor="#eaf6ee" />
        </linearGradient>
        <linearGradient id="field" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a9d88f" />
          <stop offset="100%" stopColor="#7cba5f" />
        </linearGradient>
        <linearGradient id="front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#eaeef2" />
        </linearGradient>
        <linearGradient id="top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f1f4f7" />
        </linearGradient>
        <linearGradient id="side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c9d1da" />
          <stop offset="100%" stopColor="#dde3ea" />
        </linearGradient>
        <linearGradient id="blueAcc" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3f7de0" />
          <stop offset="100%" stopColor="#1e4fa3" />
        </linearGradient>
        <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0d1f4d" />
          <stop offset="100%" stopColor="#173a86" />
        </linearGradient>
        <linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e0559b" />
          <stop offset="25%" stopColor="#f7941d" />
          <stop offset="50%" stopColor="#f4c430" />
          <stop offset="75%" stopColor="#3fae4f" />
          <stop offset="100%" stopColor="#3f7de0" />
        </linearGradient>
      </defs>

      {/* ===== Vegetable farm background ===== */}
      <rect width="520" height="400" fill="url(#sky)" />
      <circle cx="452" cy="58" r="34" fill="#fbe7a6" opacity="0.85" />
      {/* distant tree line */}
      <path d="M0 196 Q 120 150 260 186 T 520 176 V240 H0 Z" fill="#8fc98f" opacity="0.7" />
      {/* field */}
      <rect x="0" y="200" width="520" height="200" fill="url(#field)" />
      {/* plowed furrow rows in perspective */}
      {[60, 150, 260, 370, 460].map((x, i) => (
        <path key={i} d={`M${x} 400 Q ${260} 300 260 205`} stroke="#5f8f45" strokeWidth="2" fill="none" opacity="0.35" />
      ))}
      {/* rows of vegetable crops (behind the machine) */}
      {farRow.map((x, i) => (
        <Bush key={`f${i}`} x={x} y={204} s={0.5} o={0.75} />
      ))}
      {midRow.map((x, i) => (
        <Bush key={`m${i}`} x={x} y={230} s={0.72} o={0.9} />
      ))}

      {/* soft ground shadow under the machine */}
      <ellipse cx="285" cy="352" rx="150" ry="14" fill="#3a6b2a" opacity="0.18" />

      {/* ===== Analyzer machine ===== */}
      {/* Left side face (shaded) */}
      <polygon points="210,170 155,138 155,313 210,345" fill="url(#side)" stroke="#b9c2cd" strokeWidth="1" />
      {/* Top face */}
      <polygon points="155,138 355,138 410,170 210,170" fill="url(#top)" stroke="#d3dae2" strokeWidth="1" />
      {/* Front face */}
      <polygon points="210,170 410,170 410,345 210,345" fill="url(#front)" stroke="#d3dae2" strokeWidth="1" />

      {/* Blue accent notch on top-right */}
      <polygon points="410,170 366,170 320,138 355,138" fill="url(#blueAcc)" />
      {/* Orange + blue angular trims on front-bottom-left */}
      <polygon points="210,268 246,268 210,300" fill="#f7941d" />
      <polygon points="210,300 262,300 262,345 210,345" fill="url(#blueAcc)" />
      <polygon points="366,300 410,300 410,345 386,345" fill="#f7941d" opacity="0.9" />

      {/* Left-face sensor probes with glowing ports */}
      <g>
        <line x1="184" y1="205" x2="120" y2="190" stroke="#8a949f" strokeWidth="3" strokeLinecap="round" />
        <line x1="184" y1="245" x2="124" y2="256" stroke="#8a949f" strokeWidth="3" strokeLinecap="round" />
        <circle cx="119" cy="189" r="3.5" fill="#c2cbd4" />
        <circle cx="123" cy="257" r="3.5" fill="#c2cbd4" />
        <rect x="176" y="198" width="14" height="14" rx="3" fill="#0d1f4d" />
        <rect x="178" y="200" width="10" height="10" rx="2" fill="#4aa3ff" />
        <rect x="176" y="238" width="14" height="14" rx="3" fill="#0d1f4d" />
        <rect x="178" y="240" width="10" height="10" rx="2" fill="#f7941d" />
        <circle cx="200" cy="220" r="4" fill="#4aa3ff" opacity="0.9" />
      </g>

      {/* Dark sensor window on front-lower-left */}
      <rect x="224" y="288" width="30" height="30" rx="5" fill="#12203f" />
      <rect x="228" y="292" width="22" height="22" rx="3" fill="#1c3566" opacity="0.7" />

      {/* agripilot.ai logo + caption on the front face (centered block) */}
      <rect x="276" y="236" width="120" height="27" rx="6" fill="#ffffff" />
      <image href="/agripilot-logo.svg" x="284" y="241" width="104" height="17" />
      <text x="336" y="287" textAnchor="middle" fontFamily="Segoe UI, Arial, sans-serif" fontWeight="700" fontSize="10.5" fill="#1e4fa3" letterSpacing="0.5">
        AI-BASED
      </text>
      <text x="336" y="301" textAnchor="middle" fontFamily="Segoe UI, Arial, sans-serif" fontWeight="700" fontSize="10.5" fill="#1e4fa3" letterSpacing="0.5">
        SOIL TESTING MACHINE
      </text>

      {/* Tilted touchscreen mounted on the top-front */}
      <g transform="rotate(-6 300 118)">
        <rect x="206" y="74" width="196" height="90" rx="10" fill="#12245c" />
        <rect x="216" y="82" width="176" height="74" rx="6" fill="url(#scr)" />
        <text x="226" y="98" fontFamily="Segoe UI, Arial, sans-serif" fontWeight="700" fontSize="9" fill="#8fe0ff" letterSpacing="1">
          SOIL PROFILE
        </text>
        <circle cx="380" cy="96" r="7" fill="none" stroke="#9fb6e8" strokeWidth="1.5" />
        <line x1="380" y1="90" x2="380" y2="96" stroke="#9fb6e8" strokeWidth="1.5" strokeLinecap="round" />
        {/* rainbow ring gauge */}
        <g>
          <path d="M262 104 A20 20 0 0 1 262 144" fill="none" stroke="#3fae4f" strokeWidth="6" strokeLinecap="round" />
          <path d="M262 144 A20 20 0 0 1 242 124" fill="none" stroke="#f4c430" strokeWidth="6" strokeLinecap="round" />
          <path d="M242 124 A20 20 0 0 1 262 104" fill="none" stroke="#f7941d" strokeWidth="6" strokeLinecap="round" />
          <path d="M262 104 A20 20 0 0 1 282 124" fill="none" stroke="#e0559b" strokeWidth="6" strokeLinecap="round" />
          <text x="262" y="129" textAnchor="middle" fontFamily="Segoe UI, Arial, sans-serif" fontWeight="700" fontSize="16" fill="#ffffff">6.8</text>
        </g>
        <text x="300" y="116" fontFamily="Segoe UI, Arial, sans-serif" fontSize="8" fill="#c7d6f5">Nitrogen</text>
        <rect x="300" y="120" width="72" height="5" rx="2.5" fill="#22376e" />
        <rect x="300" y="120" width="50" height="5" rx="2.5" fill="#3fae4f" />
        <text x="300" y="138" fontFamily="Segoe UI, Arial, sans-serif" fontSize="8" fill="#c7d6f5">pH balance</text>
        <rect x="300" y="142" width="72" height="5" rx="2.5" fill="#22376e" />
        <rect x="300" y="142" width="40" height="5" rx="2.5" fill="#f4c430" />
        <rect x="226" y="150" width="150" height="4" rx="2" fill="url(#rainbow)" opacity="0.85" />
      </g>

      {/* Foreground vegetable plants at the sides */}
      <Bush x={42} y={342} s={1.15} o={1} />
      <Bush x={100} y={366} s={0.95} o={1} />

      {/* Sample vials standing in the field */}
      <g>
        <rect x="436" y="286" width="17" height="56" rx="8" fill="#eef6fb" opacity="0.9" stroke="#c2cdd8" />
        <rect x="436" y="314" width="17" height="28" rx="8" fill="#6f5231" />
        <rect x="434" y="280" width="21" height="10" rx="3" fill="#4aa3ff" />
        <rect x="460" y="292" width="17" height="50" rx="8" fill="#eef6fb" opacity="0.9" stroke="#c2cdd8" />
        <rect x="460" y="318" width="17" height="24" rx="8" fill="#7c5c33" />
        <rect x="458" y="286" width="21" height="10" rx="3" fill="#4aa3ff" />
      </g>
    </svg>
  );
}
