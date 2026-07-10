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

// Downscale an image file to a max dimension and return a JPEG data URL (keeps upload small).
function downscale(file, max = 1024) {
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
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function LeafScanPage() {
  const [lang, setLang] = useState("en");
  const [crop, setCrop] = useState("");
  const [image, setImage] = useState("");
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
      setImage(await downscale(file));
    } catch {
      setImage("");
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
        body: JSON.stringify({ mode: "leaf", image, crop, lang: "en" }),
      });
      const d = await r.json();
      if (!r.ok) setAnswer("⚠ " + (d.error || "Something went wrong."));
      else {
        setOffline(!!d.fallback);
        answerEn.current = d.answer;
        await showInLang(lang, d.answer);
        logScan("leaf").then(() => setLogKey((k) => k + 1));
      }
    } catch {
      setAnswer("⚠ Network error.");
    }
    setLoading(false);
  }

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div
        className="rounded-2xl p-6 text-white shadow-lg"
        style={{ background: "linear-gradient(120deg,#256432,#3b6248)" }}
      >
        <h1 className="text-2xl font-extrabold flex items-center gap-2">🍃 Crop Disease Scan</h1>
        <p className="text-white/85 text-sm mt-1">
          Snap a leaf, know the disease — AI identifies the likely disease/deficiency and its treatment. 🌿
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
          <input
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            placeholder="Crop (optional, e.g. Cotton)"
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm max-w-[220px] focus:outline-none focus:ring-2 focus:ring-leaf-500"
          />
        </div>

        <label className="block border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-leaf-500 hover:bg-leaf-50/40 transition-colors">
          {image ? (
            <img src={image} alt="leaf" className="max-h-64 mx-auto rounded-lg" />
          ) : (
            <div className="text-gray-500">
              <div className="text-4xl mb-2">📷</div>
              <div className="font-medium">Tap to take / upload a leaf photo</div>
              <div className="text-xs mt-1">Close-up of the affected leaf works best</div>
            </div>
          )}
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
        </label>

        <button
          onClick={analyze}
          disabled={!image || loading}
          className="w-full bg-leaf-600 hover:bg-leaf-700 text-white font-semibold py-2.5 rounded-lg disabled:opacity-50"
        >
          {loading ? "Analysing…" : "🔍 Analyse leaf"}
        </button>

        {answer && (
          <div className="rounded-xl bg-white border border-leaf-100 p-3 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-leaf-800">🍃 Diagnosis {translating && <span className="text-gray-400 font-normal">· translating…</span>}</span>
              <SpeakButton text={stripMarkdown(answer)} lang={lang} label="Listen" />
            </div>
            <RichText text={answer} />
            {offline && (
              <p className="text-xs text-amber-600 mt-2">
                ℹ Offline guide. Add an AI key in Settings → AI to analyse the actual photo.
              </p>
            )}
            <FeedbackBar context="leaf" />
          </div>
        )}
        <p className="text-xs text-gray-400">
          AI guidance only. Need expert help? Contact the <b>AgriPilot.ai Agronomy team</b> — contact@agripilot.ai · +91 7263975000
        </p>
      </div>

      <ScanActivity refresh={logKey} />
    </div>
  );
}
