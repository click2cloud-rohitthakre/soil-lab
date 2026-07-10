"use client";

import { useRef, useState } from "react";
import SpeakButton from "@/components/SpeakButton";
import RichText, { stripMarkdown } from "@/components/RichText";
import ScanActivity from "@/components/ScanActivity";
import FeedbackBar from "@/components/FeedbackBar";
import { logScan } from "@/lib/scanLog";

const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "mr", label: "मराठी" },
];

// Downscale to a data URL AND compute the average colour of the central region
// (the dominant soil colour) — used for the offline soil classification.
function processImage(file, max = 1024) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > max || height > max) {
          const s = max / Math.max(width, height);
          width = Math.round(width * s);
          height = Math.round(height * s);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        // Sample the central 50% region. Skin/highlights are brighter than soil,
        // so keep only the DARKER ~55% of sampled pixels (the actual soil clump)
        // and average those — this avoids the hand/palm pulling the colour red.
        const x0 = Math.floor(width * 0.25), y0 = Math.floor(height * 0.25);
        const w = Math.floor(width * 0.5), h = Math.floor(height * 0.5);
        let color = null;
        try {
          const d = ctx.getImageData(x0, y0, w, h).data;
          const px = [];
          for (let i = 0; i < d.length; i += 20) {
            const R = d[i], G = d[i + 1], B = d[i + 2];
            // skip skin-like pixels: bright + strongly R>G>B (palm/fingers)
            const lum = 0.299 * R + 0.587 * G + 0.114 * B;
            const skin = lum > 150 && R > G && G > B && R - B > 30 && R - B < 110;
            if (!skin) px.push([R, G, B, lum]);
          }
          if (px.length) {
            px.sort((a, b2) => a[3] - b2[3]);
            const keep = px.slice(0, Math.max(1, Math.floor(px.length * 0.55)));
            let r = 0, g = 0, b = 0;
            for (const p of keep) { r += p[0]; g += p[1]; b += p[2]; }
            const n = keep.length;
            color = { r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n) };
          }
        } catch { /* CORS-safe canvas from our own file, should not throw */ }
        resolve({ dataUrl: canvas.toDataURL("image/jpeg", 0.82), color });
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function SoilScanPage() {
  const [lang, setLang] = useState("en");
  const [image, setImage] = useState("");
  const [color, setColor] = useState(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [logKey, setLogKey] = useState(0);
  const answerEn = useRef("");
  const transCache = useRef({});

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnswer("");
    try {
      const { dataUrl, color } = await processImage(file);
      setImage(dataUrl);
      setColor(color);
    } catch {
      setImage(""); setColor(null);
    }
  }

  async function showInLang(target, english) {
    const src = english ?? answerEn.current;
    if (!src) return;
    if (target === "en") { setAnswer(src); return; }
    if (transCache.current[target]) { setAnswer(transCache.current[target]); return; }
    setTranslating(true);
    try {
      const r = await fetch("/api/ai", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "translate", text: src, lang: target }),
      });
      const d = await r.json();
      const t = r.ok ? d.answer : src;
      transCache.current[target] = t;
      setAnswer(t);
    } catch { setAnswer(src); }
    setTranslating(false);
  }

  function switchLang(code) {
    setLang(code);
    if (answerEn.current) showInLang(code);
  }

  async function analyze() {
    if (!image) return;
    setLoading(true);
    setAnswer("");
    setOffline(false);
    answerEn.current = ""; transCache.current = {};
    try {
      const r = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "soil", image, soilColor: color, lang: "en" }),
      });
      const d = await r.json();
      if (!r.ok) setAnswer("⚠ " + (d.error || "Something went wrong."));
      else {
        setOffline(!!d.fallback);
        answerEn.current = d.answer;
        await showInLang(lang, d.answer);
        logScan("soil").then(() => setLogKey((k) => k + 1));
      }
    } catch {
      setAnswer("⚠ Network error.");
    }
    setLoading(false);
  }

  const swatch = color ? `rgb(${color.r},${color.g},${color.b})` : null;

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="rounded-2xl p-6 text-white shadow-lg" style={{ background: "linear-gradient(120deg,#5a3b25,#8a5a34)" }}>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">🟤 Soil Scan</h1>
        <p className="text-white/85 text-sm mt-1">
          Take a photo of the soil and let AI estimate its colour, texture, likely type and give suggestions. 🌱
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
            {LANGS.map((l) => (
              <button key={l.code} onClick={() => switchLang(l.code)}
                className={`px-3 py-1 rounded-md text-sm font-semibold ${lang === l.code ? "bg-white shadow text-leaf-700" : "text-gray-500"}`}>
                {l.label}
              </button>
            ))}
          </div>
          {swatch && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              Detected colour
              <span className="w-6 h-6 rounded-md border border-gray-300 shadow-inner" style={{ background: swatch }} />
            </div>
          )}
        </div>

        <label className="block border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-amber-500 hover:bg-amber-50/40 transition-colors">
          {image ? (
            <img src={image} alt="soil" className="max-h-64 mx-auto rounded-lg" />
          ) : (
            <div className="text-gray-500">
              <div className="text-4xl mb-2">📷</div>
              <div className="font-medium">Tap to take / upload a soil photo</div>
              <div className="text-xs mt-1">Bare soil close-up in daylight works best</div>
            </div>
          )}
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
        </label>

        <button onClick={analyze} disabled={!image || loading}
          className="w-full bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2.5 rounded-lg disabled:opacity-50">
          {loading ? "Analysing…" : "🔍 Analyse soil"}
        </button>

        {answer && (
          <div className="rounded-xl bg-white border border-amber-100 p-3 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-amber-800">🟤 Soil analysis {translating && <span className="text-gray-400 font-normal">· translating…</span>}</span>
              <SpeakButton text={stripMarkdown(answer)} lang={lang} label="Listen" />
            </div>
            <RichText text={answer} />
            {offline && (
              <p className="text-xs text-amber-600 mt-2">
                ℹ Offline colour estimate. Add an AI key in Settings → AI for a detailed photo analysis.
              </p>
            )}
            <FeedbackBar context="soil" />
          </div>
        )}
        <p className="text-xs text-gray-400">
          Visual guidance only — for exact texture, pH and N-P-K, register a sample for a full lab soil test.
          Need help? Contact the <b>AgriPilot.ai Agronomy team</b> — contact@agripilot.ai · +91 7263975000
        </p>
      </div>

      <ScanActivity refresh={logKey} />
    </div>
  );
}
