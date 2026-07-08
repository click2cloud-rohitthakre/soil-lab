// Partner logos strip: AgriPilot.ai · Click2Cloud · Microsoft.
// Click2Cloud & Microsoft marks are lightweight inline recreations.

export function MicrosoftLogo() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg width="17" height="17" viewBox="0 0 22 22" aria-hidden>
        <rect x="0" y="0" width="10" height="10" fill="#F25022" />
        <rect x="12" y="0" width="10" height="10" fill="#7FBA00" />
        <rect x="0" y="12" width="10" height="10" fill="#00A4EF" />
        <rect x="12" y="12" width="10" height="10" fill="#FFB900" />
      </svg>
      <span className="text-[15px] font-semibold text-[#5E5E5E]">Microsoft</span>
    </span>
  );
}

export function Click2CloudLogo() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg width="24" height="17" viewBox="0 0 32 22" aria-hidden>
        <g fill="#2AA9E0">
          <circle cx="10" cy="13" r="6" />
          <circle cx="18" cy="9" r="7" />
          <circle cx="25" cy="14" r="5" />
          <rect x="8" y="13" width="18" height="7" rx="3" />
        </g>
        <path d="M13 9 l3 3 6 -6" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[14px] font-bold leading-none">
        <span className="text-[#0072BC]">Click2</span><span className="text-[#5B9B41]">Cloud</span>
      </span>
    </span>
  );
}

export default function Partners({ className = "" }) {
  return (
    <div className={className}>
      <p className="text-center text-[10px] tracking-[0.2em] text-white/60 font-semibold mb-2">SUPPORTED BY</p>
      <div className="flex items-center justify-center gap-4 bg-white/95 rounded-xl px-5 py-2.5 shadow-lg flex-wrap">
        <Click2CloudLogo />
        <span className="w-px h-5 bg-gray-200" />
        <MicrosoftLogo />
      </div>
      <p className="text-center text-white/55 text-[11px] mt-2">
        In collaboration with <span className="text-white/80 font-medium">Microsoft Research</span> · Powered by AI &amp; IoT
      </p>
    </div>
  );
}
