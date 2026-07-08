"use client";

import { useEffect, useRef, useState } from "react";

const TONE_HEX = {
  good: "#2f7d40",
  warn: "#d98a2b",
  bad: "#d1342b",
};

// Counts up to `value` on mount for a lively dashboard feel.
export function AnimatedNumber({ value, className = "" }) {
  const [n, setN] = useState(0);
  const raf = useRef();
  useEffect(() => {
    const target = Number(value) || 0;
    if (target === 0) { setN(0); return; }
    const start = performance.now();
    const dur = 800;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(target * eased));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [value]);
  return <span className={className}>{n}</span>;
}

// Circular soil-health score gauge (0-100) with colour by band.
export function ScoreGauge({ score, label, tone = "good", size = 132 }) {
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const [dash, setDash] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setDash((score / 100) * c));
    return () => cancelAnimationFrame(id);
  }, [score, c]);
  const color = TONE_HEX[tone] || TONE_HEX.good;
  return (
    <div className="inline-flex flex-col items-center">
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eceef0" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          style={{ transition: "stroke-dasharray 0.9s ease" }}
        />
        <text
          x="50%" y="50%"
          textAnchor="middle" dominantBaseline="central"
          style={{ transform: "rotate(90deg)", transformOrigin: "center" }}
          fontSize="30" fontWeight="800" fill={color}
        >
          {score}
        </text>
      </svg>
      {label && <span className="text-sm font-semibold mt-1" style={{ color }}>{label}</span>}
    </div>
  );
}

// Donut chart from [{label, value, color}].
export function DonutChart({ data, size = 150, thickness = 22 }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-4">
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eceef0" strokeWidth={thickness} />
        {data.map((d, i) => {
          const frac = d.value / total;
          const seg = (
            <circle
              key={i}
              cx={size / 2} cy={size / 2} r={r}
              fill="none" stroke={d.color} strokeWidth={thickness}
              strokeDasharray={`${frac * c} ${c}`}
              strokeDashoffset={-offset * c}
            />
          );
          offset += frac;
          return seg;
        })}
      </svg>
      <div className="space-y-1">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-sm" style={{ background: d.color }} />
            <span className="text-gray-600">{d.label}</span>
            <span className="font-semibold text-gray-800 ml-auto">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Horizontal bar chart from [{label, value, color?}].
export function BarChart({ data, unit = "", accent = "#2f7d40" }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-2.5">
      {data.map((d, i) => (
        <div key={i} className="flex items-center gap-3 text-sm">
          <span className="w-40 shrink-0 text-gray-600 truncate">{d.label}</span>
          <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${(d.value / max) * 100}%`, background: d.color || accent }}
            />
          </div>
          <span className="w-10 text-right font-semibold text-gray-800">{d.value}{unit}</span>
        </div>
      ))}
    </div>
  );
}

// Value-driven "heat" gradient per severity band.
function heat(ratio) {
  if (ratio >= 0.8) return { c1: "#f0616a", c2: "#b3161b" };
  if (ratio >= 0.6) return { c1: "#f47a5f", c2: "#d1342b" };
  if (ratio >= 0.4) return { c1: "#f7a24a", c2: "#e8621f" };
  if (ratio >= 0.2) return { c1: "#f7bd3a", c2: "#f7941d" };
  return { c1: "#f7d84a", c2: "#eab308" };
}

// Deficiency chart: bars coloured by how severe the value is (heat scale),
// with rank badges, severity tags, % of samples, glow and an animated worst-marker.
export function DeficiencyChart({ data, total = 0 }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const [go, setGo] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setGo(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="space-y-3">
      {data.map((d, i) => {
        const ratio = d.value / max;
        const { c1, c2 } = heat(ratio);
        const sev = ratio >= 0.66 ? "Critical" : ratio >= 0.33 ? "High" : "Moderate";
        const pct = total ? Math.round((d.value / total) * 100) : null;
        return (
          <div key={i} className="flex items-center gap-3">
            <span
              className="w-6 h-6 shrink-0 rounded-full text-white text-xs font-bold flex items-center justify-center shadow"
              style={{ background: c2 }}
            >
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="flex items-center gap-2 min-w-0">
                  <span className="text-gray-700 truncate">{d.label}</span>
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0"
                    style={{ color: c2, background: c1 + "22" }}
                  >
                    {sev}
                  </span>
                </span>
                <span className="shrink-0 font-bold text-gray-800">
                  {d.value}
                  {pct !== null && <span className="text-gray-400 font-normal text-xs"> · {pct}%</span>}
                </span>
              </div>
              <div className="h-3.5 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full relative"
                  style={{
                    width: go ? `${Math.max(ratio * 100, 4)}%` : "0%",
                    background: `linear-gradient(90deg, ${c1}, ${c2})`,
                    boxShadow: `0 0 8px ${c2}66`,
                    transition: "width 0.9s cubic-bezier(.22,1,.36,1)",
                  }}
                >
                  {i === 0 && (
                    <span className="absolute right-1 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white animate-ping" />
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Multi-series line chart. labels = x-axis labels; series = [{name,color,values:[]}].
// Values align to labels by index; null values are skipped.
export function LineChart({ labels = [], series = [], height = 190, yMax, unit = "" }) {
  const W = 520;
  const H = height;
  const padL = 38, padR = 12, padT = 14, padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const all = series.flatMap((s) => s.values).filter((v) => v != null && !Number.isNaN(v));
  const max = yMax || Math.max(1, ...all) * 1.1;
  const n = labels.length;
  const x = (i) => padL + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW);
  const y = (v) => padT + plotH - (v / max) * plotH;

  const ticks = 4;
  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 320 }}>
        {/* grid + y labels */}
        {Array.from({ length: ticks + 1 }).map((_, t) => {
          const val = (max / ticks) * t;
          const yy = y(val);
          return (
            <g key={t}>
              <line x1={padL} y1={yy} x2={W - padR} y2={yy} stroke="#eef1f0" strokeWidth="1" />
              <text x={padL - 6} y={yy + 3} textAnchor="end" fontSize="9" fill="#9ca3af">{Math.round(val)}</text>
            </g>
          );
        })}
        {/* x labels */}
        {labels.map((l, i) => (
          <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="9" fill="#6b7280">{l}</text>
        ))}
        {/* series */}
        {series.map((s, si) => {
          const pts = s.values.map((v, i) => (v == null ? null : [x(i), y(v)])).filter(Boolean);
          const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
          return (
            <g key={si}>
              <path d={d} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="#fff" stroke={s.color} strokeWidth="2" />)}
            </g>
          );
        })}
      </svg>
      {/* legend */}
      <div className="flex flex-wrap gap-3 mt-1 pl-2">
        {series.map((s, i) => (
          <span key={i} className="inline-flex items-center gap-1.5 text-xs text-gray-600">
            <span className="w-3 h-1.5 rounded-full" style={{ background: s.color }} />
            {s.name}{unit ? ` (${unit})` : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

// Sparkline column chart for monthly trend from [{label, value}].
export function MiniColumns({ data, accent = "#3f7de0" }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex items-end gap-2 h-28">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
          <span className="text-xs font-semibold text-gray-700 mb-1">{d.value || ""}</span>
          <div
            className="w-full rounded-t-md transition-all duration-700"
            style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 4 : 0, background: accent }}
          />
          <span className="text-[11px] text-gray-500 mt-1">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
