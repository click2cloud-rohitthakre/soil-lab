// Hand-drawn SVG illustrations for each soil-sampling step.
// Self-contained (no external images) so they always render and scale crisply.

const wrap = (children) => (
  <svg viewBox="0 0 130 120" className="w-full h-full" role="img">
    <defs>
      <linearGradient id="gSoilT" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#8a6a3f" /><stop offset="100%" stopColor="#6f5231" />
      </linearGradient>
      <linearGradient id="gSoilM" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6f5231" /><stop offset="100%" stopColor="#553f24" />
      </linearGradient>
      <linearGradient id="gSoilD" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4a3417" /><stop offset="100%" stopColor="#3a2911" />
      </linearGradient>
      <linearGradient id="gField" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#bfe3ab" /><stop offset="100%" stopColor="#8fca6f" />
      </linearGradient>
    </defs>
    {children}
  </svg>
);

// 1 — Plan & divide field
const FieldMap = wrap(
  <g>
    <rect x="18" y="26" width="94" height="68" rx="7" fill="url(#gField)" stroke="#2f7d40" strokeWidth="2" />
    <line x1="50" y1="26" x2="50" y2="94" stroke="#2f7d40" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
    <line x1="80" y1="26" x2="80" y2="94" stroke="#2f7d40" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
    <line x1="18" y1="60" x2="112" y2="60" stroke="#2f7d40" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.6" />
    <line x1="34" y1="20" x2="34" y2="44" stroke="#4a3417" strokeWidth="2" />
    <path d="M34 20 L48 25 L34 30 Z" fill="#f7941d" />
    <circle cx="65" cy="44" r="3" fill="#2f7d40" /><circle cx="95" cy="76" r="3" fill="#2f7d40" /><circle cx="35" cy="78" r="3" fill="#2f7d40" />
  </g>
);

// 2 — Zig-zag sampling spots
const ZigZag = wrap(
  <g>
    <rect x="16" y="24" width="98" height="72" rx="7" fill="url(#gField)" stroke="#2f7d40" strokeWidth="2" />
    <polyline points="30,40 55,72 78,44 100,80" fill="none" stroke="#4a3417" strokeWidth="2.5" strokeDasharray="5 4" strokeLinecap="round" />
    {[[30,40],[55,72],[78,44],[100,80]].map(([x,y],i)=>(
      <g key={i}><circle cx={x} cy={y} r="5.5" fill="#6f5231" /><circle cx={x} cy={y} r="2.2" fill="#fff" /></g>
    ))}
  </g>
);

// 3 — Clean the surface (broom)
const Clean = wrap(
  <g>
    <rect x="14" y="86" width="102" height="16" rx="3" fill="url(#gSoilT)" />
    {[[28,80],[46,84],[64,80]].map(([x,y],i)=>(<path key={i} d={`M${x} ${y} q4 -6 8 0 q-4 3 -8 0`} fill="#3d9a50" />))}
    <circle cx="86" cy="83" r="2.5" fill="#9a8a6f" /><circle cx="98" cy="85" r="2" fill="#9a8a6f" />
    <line x1="92" y1="20" x2="70" y2="66" stroke="#8a5a2b" strokeWidth="4" strokeLinecap="round" />
    <path d="M64 62 L82 72 L74 84 L54 76 Z" fill="#f4c430" stroke="#d98a2b" strokeWidth="1.5" />
    <path d="M55 77 l-3 8 M61 79 l-3 8 M67 82 l-3 8 M73 84 l-3 8" stroke="#d98a2b" strokeWidth="1.5" />
  </g>
);

// 4 — Dig to correct depth (V-cut + spade)
const Dig = wrap(
  <g>
    <rect x="12" y="34" width="106" height="20" fill="url(#gSoilT)" />
    <rect x="12" y="54" width="106" height="20" fill="url(#gSoilM)" />
    <rect x="12" y="74" width="106" height="22" fill="url(#gSoilD)" />
    {/* V cut */}
    <path d="M46 34 L70 88 L94 34 Z" fill="#eef3ea" stroke="#c8d3c0" strokeWidth="1.5" />
    {/* spade */}
    <line x1="86" y1="12" x2="70" y2="60" stroke="#8a5a2b" strokeWidth="4" strokeLinecap="round" />
    <rect x="80" y="6" width="14" height="8" rx="3" fill="#8a5a2b" />
    <path d="M64 56 L80 62 L74 82 L58 76 Z" fill="#c9d1da" stroke="#9aa4b0" strokeWidth="1.5" />
    {/* depth bracket */}
    <line x1="20" y1="34" x2="20" y2="54" stroke="#2f7d40" strokeWidth="2" />
    <line x1="17" y1="34" x2="23" y2="34" stroke="#2f7d40" strokeWidth="2" />
    <line x1="17" y1="54" x2="23" y2="54" stroke="#2f7d40" strokeWidth="2" />
    <text x="26" y="47" fontSize="9" fontWeight="700" fill="#2f7d40">0–15cm</text>
  </g>
);

// 5 — Collect sub-samples in a bucket
const Bucket = wrap(
  <g>
    <path d="M30 96 L26 60 L104 60 L100 96 Z" fill="#dfe9f2" stroke="#8aa0b4" strokeWidth="2" />
    <path d="M26 60 q39 -14 78 0" fill="none" stroke="#8aa0b4" strokeWidth="2" />
    <path d="M28 58 q37 22 74 0" fill="none" stroke="#6f8296" strokeWidth="2" />
    <path d="M40 60 q25 12 50 0 q-6 -16 -25 -16 q-19 0 -25 16 Z" fill="url(#gSoilT)" />
    <ellipse cx="20" cy="86" rx="9" ry="4" fill="url(#gSoilM)" /><ellipse cx="112" cy="88" rx="8" ry="3.5" fill="url(#gSoilM)" />
    <path d="M30 62 q35 -22 70 0" fill="none" stroke="#9aa4b0" strokeWidth="2.5" />
  </g>
);

// 6 — Mix & quarter
const Quarter = wrap(
  <g>
    <circle cx="65" cy="60" r="40" fill="url(#gSoilT)" />
    <line x1="65" y1="20" x2="65" y2="100" stroke="#f3efe6" strokeWidth="3" />
    <line x1="25" y1="60" x2="105" y2="60" stroke="#f3efe6" strokeWidth="3" />
    <path d="M65 60 L65 20 A40 40 0 0 1 105 60 Z" fill="#6f5231" opacity="0.55" />
    <path d="M65 60 L25 60 A40 40 0 0 1 65 20 Z" fill="#6f5231" opacity="0.55" />
    <text x="88" y="40" fontSize="14" fill="#2f7d40" fontWeight="800">✓</text>
    <text x="38" y="40" fontSize="14" fill="#2f7d40" fontWeight="800">✓</text>
    <text x="88" y="88" fontSize="13" fill="#d1342b" fontWeight="800">✕</text>
    <text x="38" y="88" fontSize="13" fill="#d1342b" fontWeight="800">✕</text>
  </g>
);

// 7 — Air-dry in shade
const Dry = wrap(
  <g>
    <circle cx="98" cy="30" r="14" fill="#f4d97e" />
    {[0,45,90,135,180,225,270,315].map((a,i)=>{const r=a*Math.PI/180;return <line key={i} x1={98+Math.cos(r)*17} y1={30+Math.sin(r)*17} x2={98+Math.cos(r)*22} y2={30+Math.sin(r)*22} stroke="#f4c430" strokeWidth="2" strokeLinecap="round"/>})}
    <path d="M40 40 q-12 0 -12 11 q-10 1 -10 9 q0 8 10 8 h44 q10 0 10 -9 q0 -9 -10 -10 q-2 -13 -16 -13 q-10 0 -16 3 Z" fill="#eef2f5" stroke="#c7d2dd" strokeWidth="1.5" />
    <rect x="26" y="80" width="78" height="16" rx="3" fill="#f3efe6" stroke="#d8cdbb" transform="skewX(-8)" />
    {[[40,88],[52,86],[64,89],[76,87],[88,89]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r="2.5" fill="url(#gSoilT)" />))}
  </g>
);

// 8 — Label & pack
const Label = wrap(
  <g>
    <path d="M40 34 h50 v58 a6 6 0 0 1 -6 6 h-38 a6 6 0 0 1 -6 -6 Z" fill="#e7f0f7" stroke="#9ab2c6" strokeWidth="2" />
    <path d="M40 34 q25 -10 50 0" fill="none" stroke="#9ab2c6" strokeWidth="2" />
    <path d="M42 66 h46 v32 h-46 Z" fill="url(#gSoilT)" opacity="0.8" />
    {/* label tag */}
    <g transform="rotate(-8 70 34)">
      <path d="M70 20 h34 v22 h-34 l-8 -11 Z" fill="#fff" stroke="#2f7d40" strokeWidth="1.6" />
      <circle cx="66" cy="31" r="2" fill="#2f7d40" />
      <line x1="78" y1="27" x2="100" y2="27" stroke="#8a949f" strokeWidth="2" />
      <line x1="78" y1="33" x2="96" y2="33" stroke="#8a949f" strokeWidth="2" />
    </g>
  </g>
);

// 9 — Store & submit
const Store = wrap(
  <g>
    {/* box */}
    <path d="M24 52 L65 40 L106 52 L106 92 L65 104 L24 92 Z" fill="#d8b483" stroke="#a5824f" strokeWidth="2" />
    <path d="M24 52 L65 64 L106 52" fill="none" stroke="#a5824f" strokeWidth="2" />
    <path d="M65 64 L65 104" stroke="#a5824f" strokeWidth="2" />
    <path d="M65 40 L65 64" stroke="#a5824f" strokeWidth="1.5" opacity="0.5" />
    {/* bag inside */}
    <path d="M52 34 h26 v20 a4 4 0 0 1 -4 4 h-18 a4 4 0 0 1 -4 -4 Z" fill="#eef2f5" stroke="#9ab2c6" strokeWidth="1.5" />
    <path d="M52 44 h26 v10 h-26 Z" fill="url(#gSoilT)" opacity="0.8" />
    {/* clock: send soon */}
    <circle cx="98" cy="28" r="12" fill="#fff" stroke="#3f7de0" strokeWidth="2" />
    <line x1="98" y1="28" x2="98" y2="21" stroke="#3f7de0" strokeWidth="2" strokeLinecap="round" />
    <line x1="98" y1="28" x2="103" y2="30" stroke="#3f7de0" strokeWidth="2" strokeLinecap="round" />
  </g>
);

const ART = [FieldMap, ZigZag, Clean, Dig, Bucket, Quarter, Dry, Label, Store];

export function StepArt({ index }) {
  return ART[index] || null;
}
